use keyring::{Entry, Error};
use zeroize::Zeroizing;
const SERVICE: &str = "dev.perrodevs.devpulse.github";
const ACCOUNT: &str = "public-read";
const FAILURE: &str = "Operating system credential store unavailable.";
fn entry() -> Result<Entry, String> {
    Entry::new(SERVICE, ACCOUNT).map_err(|_| FAILURE.into())
}
fn read_from(entry: &Entry) -> Result<Option<Zeroizing<String>>, String> {
    match entry.get_password() {
        Ok(value) => Ok(Some(Zeroizing::new(value))),
        Err(Error::NoEntry) => Ok(None),
        Err(_) => Err(FAILURE.into()),
    }
}
pub fn read() -> Result<Option<Zeroizing<String>>, String> {
    read_from(&entry()?)
}
pub fn store(value: &str) -> Result<(), String> {
    entry()?.set_password(value).map_err(|_| FAILURE.into())
}
fn erase(entry: &Entry) -> Result<(), String> {
    match entry.delete_credential() {
        Ok(()) | Err(Error::NoEntry) => Ok(()),
        Err(_) => Err(FAILURE.into()),
    }
}
pub fn remove() -> Result<(), String> {
    erase(&entry()?)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn isolated_os_credential_lifecycle() {
        let target = format!("dev.perrodevs.devpulse.qa.{}", std::process::id());
        let entry = Entry::new(&target, "test-only").unwrap();
        assert!(read_from(&entry).unwrap().is_none());
        entry.set_password("non-secret-test-marker").unwrap();
        assert!(read_from(&entry)
            .unwrap()
            .is_some_and(|v| v.as_str() == "non-secret-test-marker"));
        erase(&entry).unwrap();
        assert!(read_from(&entry).unwrap().is_none());
        erase(&entry).unwrap();
    }
}

fn ai_entry(base: &str) -> Result<Entry, String> {
    Entry::new("dev.perrodevs.devpulse.ai", base).map_err(|_| FAILURE.into())
}
pub fn ai_read(base: &str) -> Result<Option<Zeroizing<String>>, String> {
    read_from(&ai_entry(base)?)
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum KeyAction {
    Status,
    Save,
    Remove,
}
#[tauri::command]
pub async fn ai_credential(config: crate::ai::Config, action: KeyAction) -> Result<bool, String> {
    let url = config.endpoint()?;
    if !config.kind.cloud() {
        return Err("Credentials are for cloud endpoints.".into());
    }
    let base = url.as_str().trim_end_matches('/').to_owned();
    tauri::async_runtime::spawn_blocking(move || {
        let entry = ai_entry(&base)?;
        match action {
            KeyAction::Status => Ok(read_from(&entry)?.is_some()),
            KeyAction::Remove => {
                erase(&entry)?;
                Ok(false)
            }
            KeyAction::Save => {
                let value = secure_input(&base)?;
                entry.set_password(&value).map_err(|_| FAILURE.to_owned())?;
                Ok(true)
            }
        }
    })
    .await
    .map_err(|_| FAILURE.to_owned())?
}

pub fn secure_input(base: &str) -> Result<Zeroizing<String>, String> {
    #[cfg(target_os="macos")]
 let result=std::process::Command::new("/usr/bin/osascript").args(["-e","on run argv\nset promptText to \"Enter the credential for \" & item 1 of argv\nreturn text returned of (display dialog promptText with title \"DevPulse Credentials\" default answer \"\" with hidden answer)\nend run",base]).output();
    #[cfg(target_os = "windows")]
    let result = {
        use std::os::windows::process::CommandExt;
        std::process::Command::new(std::env::var_os("SystemRoot").map(std::path::PathBuf::from).filter(|root|root.is_absolute()).ok_or("System directory unavailable.")?.join(r"System32\WindowsPowerShell\v1.0\powershell.exe")).creation_flags(0x08000000).env("DEVPULSE_KEY_DESTINATION",base).args(["-NoProfile","-STA","-Command",r#"Add-Type -AssemblyName System.Windows.Forms
$f=New-Object Windows.Forms.Form
$f.Text='DevPulse Credentials'; $f.Width=500; $f.Height=180
$l=New-Object Windows.Forms.Label; $l.Text=('Credential for '+$env:DEVPULSE_KEY_DESTINATION); $l.SetBounds(12,12,460,32)
$t=New-Object Windows.Forms.TextBox; $t.UseSystemPasswordChar=$true; $t.SetBounds(12,48,450,24)
$b=New-Object Windows.Forms.Button; $b.Text='Save'; $b.SetBounds(380,83,80,26); $b.DialogResult='OK'
$f.Controls.AddRange(@($l,$t,$b)); $f.AcceptButton=$b; $f.ActiveControl=$t
if($f.ShowDialog() -eq 'OK'){[Console]::Write($t.Text)}else{exit 1}"#]).output()
    };
    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    let result: std::io::Result<std::process::Output> = {
        let _ = base;
        Err(std::io::Error::other("Unsupported"))
    };
    let output = result.map_err(|_| "Could not open the secure credential dialog.")?;
    let bytes = Zeroizing::new(output.stdout);
    if !output.status.success() {
        return Err("Credential entry cancelled.".into());
    }
    let value = std::str::from_utf8(&bytes)
        .map_err(|_| "Invalid credential.")?
        .trim();
    if value.is_empty() || value.len() > 4096 || !value.bytes().all(|c| c.is_ascii_graphic()) {
        return Err("Invalid credential.".into());
    }
    Ok(Zeroizing::new(value.to_owned()))
}

#[cfg(test)]
mod provider_keys {
    use super::*;
    #[test]
    fn endpoint_accounts_are_isolated() {
        let origin = format!("https://devpulse-qa-{}.invalid/v1", std::process::id());
        let other = format!("{origin}/different");
        let entry = ai_entry(&origin).unwrap();
        entry.set_password("test-only-marker").unwrap();
        assert_eq!(
            ai_read(&origin).unwrap().unwrap().as_str(),
            "test-only-marker"
        );
        assert!(ai_read(&other).unwrap().is_none());
        erase(&entry).unwrap();
        assert!(ai_read(&origin).unwrap().is_none());
    }
}
