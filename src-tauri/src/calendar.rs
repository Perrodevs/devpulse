use serde_json::{json, Value};
const UNVERIFIED: &str = "Public contribution data could not be verified.";
// Only reconstruct fields used by the public-day normalizer. Discard restricted records at IPC.
fn connection(group: &Value, source: bool, commits: bool) -> Result<Value, String> {
    let next = group
        .pointer("/pageInfo/hasNextPage")
        .and_then(Value::as_bool)
        .ok_or(UNVERIFIED)?;
    let mut rows = Vec::new();
    for row in group["nodes"].as_array().ok_or(UNVERIFIED)? {
        if row["isRestricted"].as_bool().ok_or(UNVERIFIED)? {
            continue;
        }
        let repo = if source {
            &row["source"]["repository"]
        } else {
            &row["repository"]
        };
        match repo["visibility"].as_str() {
            Some("PRIVATE" | "INTERNAL") => continue,
            Some("PUBLIC") => {}
            _ => return Err(UNVERIFIED.into()),
        }
        let mut public = json!({"isRestricted":false,"occurredAt":row["occurredAt"].as_str().ok_or(UNVERIFIED)?,"repository":{"visibility":"PUBLIC"}});
        if commits {
            public["commitCount"] = json!(row["commitCount"].as_u64().ok_or(UNVERIFIED)?)
        }
        rows.push(public)
    }
    Ok(json!({"pageInfo":{"hasNextPage":next},"nodes":rows}))
}
pub fn filter(raw: &Value) -> Result<Value, String> {
    if raw
        .get("errors")
        .is_some_and(|e| e.as_array().is_none_or(|a| !a.is_empty()))
    {
        return Err(UNVERIFIED.into());
    }
    let c = raw
        .pointer("/data/user/contributionsCollection")
        .ok_or(UNVERIFIED)?;
    let groups = c["commits"].as_array().ok_or(UNVERIFIED)?;
    let truncated = c["totalRepositoriesWithContributedCommits"]
        .as_u64()
        .ok_or(UNVERIFIED)?
        != groups.len() as u64;
    let mut public = Vec::new();
    for group in groups {
        let rows = connection(&group["contributions"], false, true)?;
        if rows["pageInfo"]["hasNextPage"] == true
            || rows["nodes"].as_array().is_some_and(|a| !a.is_empty())
        {
            public.push(json!({"contributions":rows}))
        }
    }
    let mut output = json!({"totalRepositoriesWithContributedCommits":public.len()+usize::from(truncated),"commits":public});
    for name in ["issues", "pulls", "reviews", "repos"] {
        output[name] = connection(&c[name], matches!(name, "issues" | "pulls"), false)?
    }
    Ok(json!({"data":{"user":{"contributionsCollection":output}}}))
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn excludes_private_internal_and_restricted() {
        let nodes=["PRIVATE","INTERNAL","PUBLIC","PUBLIC"].iter().enumerate().map(|(i,v)|json!({"repository":{"visibility":v},"occurredAt":"2026-01-02T00:00:00Z","commitCount":2,"isRestricted":i==3,"extra":"omit"})).collect::<Vec<_>>();
        let group = json!({"nodes":nodes,"pageInfo":{"hasNextPage":false}});
        let result = connection(&group, false, true).unwrap();
        assert_eq!(result["nodes"].as_array().unwrap().len(), 1);
        assert!(result["nodes"][0].get("extra").is_none());
        assert!(connection(
            &json!({"nodes":[{}],"pageInfo":{"hasNextPage":false}}),
            false,
            true
        )
        .is_err());
    }
}
