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
