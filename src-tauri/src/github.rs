use crate::{calendar, vault};
use reqwest::Client;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    collections::HashMap,
    sync::Mutex,
    time::{Duration, Instant},
};
use tauri::State;
use time::{Date, OffsetDateTime};
use tokio::sync::{oneshot, Mutex as AsyncMutex};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum RepositoryResource {
    Metadata,
    Release,
    Community,
    Activity,
}
pub const QUERY: &str = include_str!("public.graphql");
#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum Operation {
    Profile {
        user: String,
    },
    Repositories {
        user: String,
        page: u8,
    },
    Events {
        user: String,
    },
    Languages {
        user: String,
        repo: String,
    },
    Repository {
        user: String,
        repo: String,
        resource: RepositoryResource,
    },
    Calendar {
        user: String,
        from: Date,
        to: Date,
    },
}
fn valid_user(s: &str) -> bool {
    let c = s.as_bytes();
    !c.is_empty()
        && c.len() <= 39
        && c[0].is_ascii_alphanumeric()
        && c[c.len() - 1].is_ascii_alphanumeric()
        && c.iter()
            .all(|v| v.is_ascii_alphanumeric() || matches!(v, b'-' | b'_'))
}
fn valid_repo(name: &str) -> bool {
    !name.is_empty()
        && name.len() <= 100
        && !matches!(name, "." | "..")
        && name
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, b'_' | b'-' | b'.'))
}
impl Operation {
    fn endpoint(&self) -> Result<(String, Option<Value>), String> {
        let user = match self {
            Self::Profile { user }
            | Self::Repositories { user, .. }
            | Self::Events { user }
            | Self::Repository { user, .. }
            | Self::Languages { user, .. }
            | Self::Calendar { user, .. } => user,
        };
        if !valid_user(user) {
            return Err("Invalid GitHub username.".into());
        }
        let mut body = None;
        let path = match self {
            Self::Profile { .. } => format!("/users/{user}"),
            Self::Events { .. } => format!("/users/{user}/events/public?per_page=30"),
            Self::Repositories { page, .. } if (1..=2).contains(page) => {
                format!("/users/{user}/repos?type=owner&sort=full_name&direction=asc&per_page=100&page={page}")
            }
            Self::Repository { repo, resource, .. } if valid_repo(repo) => {
                let suffix = match resource {
                    RepositoryResource::Metadata => "",
                    RepositoryResource::Release => "/releases/latest",
                    RepositoryResource::Community => "/community/profile",
                    RepositoryResource::Activity => "/events?per_page=5",
                };
                format!("/repos/{user}/{repo}{suffix}")
            }
            Self::Languages { repo, .. } if valid_repo(repo) => {
                format!("/repos/{user}/{repo}/languages")
            }
            Self::Calendar { from, to, .. }
                if from <= to
                    && (*to - *from).whole_days() <= 366
                    && *to <= OffsetDateTime::now_utc().date() =>
            {
                body = Some(json!({
                    "query": QUERY,
                    "variables": {
                        "login": user,
                        "from": format!("{from}T00:00:00Z"),
                        "to": format!("{to}T23:59:59Z"),
                    }
                }));
                "/graphql".into()
            }
            _ => return Err("Invalid GitHub operation.".into()),
        };
        Ok((format!("https://api.github.com{path}"), body))
    }
}
#[derive(Default, Clone, Serialize)]
pub struct Quota {
    remaining: Option<u64>,
    reset: Option<i64>,
    blocked_until: i64,
}
struct Budget {
    since: Instant,
    count: u32,
}
pub struct Engine {
    http: Client,
    pending: Mutex<HashMap<u32, Option<oneshot::Sender<()>>>>,
    quotas: Mutex<HashMap<String, Quota>>,
    budget: Mutex<Budget>,
    credentials: AsyncMutex<()>,
}
impl Engine {
    pub fn new() -> Self {
        Self {
            http: Client::builder()
                .redirect(reqwest::redirect::Policy::none())
                .connect_timeout(Duration::from_secs(5))
                .timeout(Duration::from_secs(9))
                .user_agent(concat!("DevPulseDesktop/", env!("CARGO_PKG_VERSION")))
                .build()
                .expect("HTTP initialization"),
            pending: Mutex::default(),
            quotas: Mutex::default(),
            budget: Mutex::new(Budget {
                since: Instant::now(),
                count: 0,
            }),
            credentials: AsyncMutex::new(()),
        }
    }
    fn cancel(&self, id: u32) {
        if let Some(tx) = self
            .pending
            .lock()
            .unwrap()
            .get_mut(&id)
            .and_then(Option::take)
        {
            let _ = tx.send(());
        }
    }

    async fn fetch(
        &self,
        url: String,
        body: Option<Value>,
        token: Option<&str>,
    ) -> Result<Reply, String> {
        let kind = if body.is_some() { "graphql" } else { "rest" };
        let now = OffsetDateTime::now_utc().unix_timestamp();
        if self
            .quotas
            .lock()
            .unwrap()
            .get(kind)
            .is_some_and(|q| q.blocked_until > now)
        {
            let q = self.quotas.lock().unwrap()[kind].clone();
            return Ok(Reply::limited(q.blocked_until - now));
        }
        {
            let mut budget = self.budget.lock().unwrap();
            if budget.since.elapsed() >= Duration::from_secs(60) {
                budget.since = Instant::now();
                budget.count = 0
            }
            if budget.count >= 50 {
                return Ok(Reply::limited(60));
            }
            budget.count += 1
        }
        let mut req = if let Some(b) = body {
            self.http
                .post(url)
                .json(&b)
                .bearer_auth(token.ok_or("Configure a public-read GitHub token.")?)
        } else {
            self.http.get(url)
        };
        req = req
            .header("Accept", "application/vnd.github+json")
            .header("X-GitHub-Api-Version", "2022-11-28");
        let mut res = req
            .send()
            .await
            .map_err(|_| "GitHub network request failed.")?;
        let status = res.status().as_u16();
        let mut headers = HashMap::new();
        for k in ["retry-after", "x-ratelimit-remaining", "x-ratelimit-reset"] {
            if let Some(n) = res
                .headers()
                .get(k)
                .and_then(|h| h.to_str().ok())
                .and_then(|s| s.parse::<u64>().ok())
            {
                headers.insert(k.to_string(), n.to_string());
            }
        }
        let mut bytes = Vec::new();
        while let Some(chunk) = res
            .chunk()
            .await
            .map_err(|_| "Incomplete GitHub response.")?
        {
            if bytes.len() + chunk.len() > 5_000_000 {
                return Err("GitHub response too large.".into());
            }
            bytes.extend_from_slice(&chunk)
        }
        let data: Value = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
        let graph_limit = data["errors"]
            .as_array()
            .is_some_and(|es| es.iter().any(|e| e["type"] == "RATE_LIMITED"));
        let remaining = headers
            .get("x-ratelimit-remaining")
            .and_then(|s| s.parse().ok());
        let reset = headers
            .get("x-ratelimit-reset")
            .and_then(|s| s.parse().ok());
        let throttled = status == 429
            || graph_limit
            || (status == 403
                && (remaining == Some(0)
                    || headers.contains_key("retry-after")
                    || data["message"]
                        .as_str()
                        .unwrap_or("")
                        .to_lowercase()
                        .contains("rate limit")));
        let until = if throttled || remaining == Some(0) {
            headers
                .get("retry-after")
                .and_then(|s| s.parse::<i64>().ok())
                .map(|s| now + s)
                .unwrap_or(if remaining == Some(0) {
                    reset.unwrap_or(now + 60)
                } else {
                    now + 60
                })
        } else {
            0
        };
        self.quotas.lock().unwrap().insert(
            kind.into(),
            Quota {
                remaining,
                reset,
                blocked_until: until,
            },
        );
        if throttled {
            return Ok(Reply::limited((until - now).max(1)));
        }
        let content = if !(200..300).contains(&status) {
            Value::Null
        } else if kind == "graphql" {
            calendar::filter(&data)?
        } else {
            data
        };
        Ok(Reply {
            status,
            headers,
            body: content,
        })
    }
}
#[derive(Serialize)]
pub struct Reply {
    status: u16,
    headers: HashMap<String, String>,
    body: Value,
}
impl Reply {
    fn limited(seconds: i64) -> Self {
        Self {
            status: 429,
            headers: HashMap::from([("retry-after".into(), seconds.to_string())]),
            body: Value::Null,
        }
    }
}
#[tauri::command]
pub async fn github_request(
    state: State<'_, Engine>,
    id: u32,
    operation: Operation,
) -> Result<Reply, String> {
    let (url, body) = operation.endpoint()?;
    let (tx, rx) = oneshot::channel();
    {
        let mut pending = state.pending.lock().unwrap();
        if pending.len() >= 12 || pending.contains_key(&id) {
            return Ok(Reply::limited(2));
        }
        pending.insert(id, Some(tx));
    }
    let work = async {
        let token = if body.is_some() { vault::read()? } else { None };
        state
            .fetch(url, body, token.as_ref().map(|v| v.as_str()))
            .await
    };
    let result = tokio::select! {result=work=>result,_=rx=>Err("Request cancelled.".into())};
    state.pending.lock().unwrap().remove(&id);
    result
}
#[tauri::command]
pub fn cancel_request(state: State<'_, Engine>, id: u32) {
    state.cancel(id);
}
#[derive(Serialize)]
pub struct Status {
    connected: bool,
    quota: HashMap<String, Quota>,
}
#[tauri::command]
pub fn connection_status(state: State<'_, Engine>) -> Result<Status, String> {
    Ok(Status {
        connected: vault::read()?.is_some(),
        quota: state.quotas.lock().unwrap().clone(),
    })
}
async fn validate(engine: &Engine, token: Option<&str>) -> Result<(), String> {
    let today = OffsetDateTime::now_utc().date();
    let reply = if token.is_some() {
        let (url, body) = Operation::Calendar {
            user: "torvalds".into(),
            from: today,
            to: today,
        }
        .endpoint()?;
        engine.fetch(url, body, token).await?
    } else {
        engine
            .fetch("https://api.github.com/rate_limit".into(), None, None)
            .await?
    };
    match reply.status {
        200 => Ok(()),
        429 => Err("GitHub request limit reached.".into()),
        401 | 403 => Err("GitHub rejected the credential or its permissions.".into()),
        _ => Err("GitHub could not validate this connection.".into()),
    }
}
#[tauri::command]
pub async fn save_token(state: State<'_, Engine>) -> Result<(), String> {
    let _guard = state.credentials.lock().await;
    let secret =
        tauri::async_runtime::spawn_blocking(|| vault::secure_input("GitHub public contributions"))
            .await
            .map_err(|_| "Credential dialog unavailable.")??;
    if !secret.starts_with("github_pat_")
        || secret.len() > 256
        || !secret
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || c == b'_')
    {
        return Err("Enter a fine-grained personal access token.".into());
    }
    validate(&state, Some(secret.as_str())).await?;
    vault::store(&secret)
}
#[tauri::command]
pub async fn validate_connection(state: State<'_, Engine>) -> Result<(), String> {
    let _guard = state.credentials.lock().await;
    let secret = vault::read()?;
    validate(&state, secret.as_ref().map(|s| s.as_str())).await
}
#[tauri::command]
pub async fn disconnect(state: State<'_, Engine>) -> Result<(), String> {
    let _guard = state.credentials.lock().await;
    vault::remove()?;
    for tx in state
        .pending
        .lock()
        .unwrap()
        .values_mut()
        .filter_map(Option::take)
    {
        let _ = tx.send(());
    }
    Ok(())
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn cancelled_id_stays_reserved_until_the_original_request_finishes() {
        let engine = Engine::new();
        let (tx, mut rx) = oneshot::channel();
        engine.pending.lock().unwrap().insert(7, Some(tx));
        engine.cancel(7);
        engine.cancel(7);
        assert_eq!(rx.try_recv(), Ok(()));
        assert!(matches!(engine.pending.lock().unwrap().get(&7), Some(None)));
    }

    #[test]
    fn calendar_ipc_parses_dates_and_bounds_the_range() {
        let parse = |from: &str, to: &str| {
            serde_json::from_value::<Operation>(
                json!({"kind":"calendar","user":"octocat","from":from,"to":to}),
            )
        };
        let (url, body) = parse("2025-01-01", "2025-01-02")
            .unwrap()
            .endpoint()
            .unwrap();
        assert_eq!(url, "https://api.github.com/graphql");
        assert_eq!(body.unwrap()["variables"]["from"], "2025-01-01T00:00:00Z");
        assert!(parse("2025-02-31", "2025-03-01").is_err());
        for (from, to) in [
            ("2025-01-02", "2025-01-01"),
            ("2020-01-01", "2024-01-01"),
            ("2099-01-01", "2099-02-01"),
        ] {
            assert!(parse(from, to).unwrap().endpoint().is_err());
        }
    }

    // Explicit network QA with an already-authorized CLI. No credential is read from gh.
    #[test]
    #[ignore = "requires an authenticated GitHub CLI and network"]
    fn live_public_query_through_cli() {
        let (url, body) = serde_json::from_value::<Operation>(json!({
            "kind":"calendar", "user":"torvalds", "from":"2025-10-01", "to":"2025-10-07"
        }))
        .unwrap()
        .endpoint()
        .unwrap();
        assert_eq!(url, "https://api.github.com/graphql");
        let mut child = std::process::Command::new("gh")
            .args(["api", "--hostname", "github.com", "graphql", "--input", "-"])
            .stdin(std::process::Stdio::piped())
            .stdout(std::process::Stdio::piped())
            .spawn()
            .unwrap();
        use std::io::Write;
        child
            .stdin
            .take()
            .unwrap()
            .write_all(&serde_json::to_vec(&body.unwrap()).unwrap())
            .unwrap();
        let response = child.wait_with_output().unwrap();
        assert!(response.status.success());
        let raw: Value = serde_json::from_slice(&response.stdout).unwrap();
        let public = calendar::filter(&raw).unwrap();
        let c = &public["data"]["user"]["contributionsCollection"];
        let mut commits = 0;
        for group in c["commits"].as_array().unwrap() {
            assert_eq!(group["contributions"]["pageInfo"]["hasNextPage"], false);
            for row in group["contributions"]["nodes"].as_array().unwrap() {
                assert_eq!(row["repository"]["visibility"], "PUBLIC");
                assert_eq!(row["isRestricted"], false);
                commits += row["commitCount"].as_u64().unwrap();
            }
        }
        assert!(commits > 0);
        println!("torvalds, 2025-10-01 through 2025-10-07: {commits} public commits in verified records.");
    }

    #[tokio::test]
    #[ignore = "requires a fine-grained token saved through DevPulse Settings"]
    async fn live_connection_from_desktop_vault() {
        let secret = vault::read()
            .unwrap()
            .expect("Configure a token in DevPulse Settings first");
        validate(&Engine::new(), Some(secret.as_str()))
            .await
            .unwrap();
    }
    #[test]
    fn fixed_endpoints() {
        for (repo, resource, ok) in [
            ("Hello-World", "metadata", true),
            ("..", "release", false),
            ("hello", "other", false),
        ] {
            let op = serde_json::from_value::<Operation>(
                json!({"kind":"repository","user":"octocat","repo":repo,"resource":resource}),
            );
            assert_eq!(op.ok().and_then(|op| op.endpoint().ok()).is_some(), ok);
        }
        for name in ["", "../private", "https://evil.test", "x/y", "-a"] {
            assert!(Operation::Profile { user: name.into() }.endpoint().is_err())
        }
        assert!(Operation::Languages {
            user: "octocat".into(),
            repo: "..".into()
        }
        .endpoint()
        .is_err());
        assert!(Operation::Repositories {
            user: "octocat".into(),
            page: 3
        }
        .endpoint()
        .is_err());
        assert_eq!(
            Operation::Profile {
                user: "octocat".into()
            }
            .endpoint()
            .unwrap()
            .0,
            "https://api.github.com/users/octocat"
        );
    }
}
