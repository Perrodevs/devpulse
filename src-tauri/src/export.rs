use std::io::Write;
#[tauri::command]
pub async fn export_report(name: String, content: String) -> Result<bool, String> {
    let ext = name.rsplit_once('.').map(|(_, ext)| ext).unwrap_or("");
    if !matches!(ext, "md" | "csv" | "json")
        || name.len() > 120
        || !name.starts_with("DevPulse-")
        || !name
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, b'_' | b'-' | b'.'))
        || content.len() > 8_000_000
    {
        return Err("Invalid report.".into());
    }
    let Some(file) = rfd::AsyncFileDialog::new()
        .add_filter("DevPulse report", &[ext])
        .set_file_name(&name)
        .save_file()
        .await
    else {
        return Ok(false);
    };
    let target = file.path();
    let parent = target.parent().ok_or("Invalid destination.")?;
    let mut temp =
        tempfile::NamedTempFile::new_in(parent).map_err(|_| "Could not create report.")?;
    temp.write_all(content.as_bytes())
        .map_err(|_| "Could not write report.")?;
    temp.persist(target).map_err(|_| "Could not save report.")?;
    Ok(true)
}
