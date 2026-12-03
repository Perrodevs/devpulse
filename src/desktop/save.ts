import { invoke, isTauri } from "@tauri-apps/api/core";
export async function saveReport(
  name: string,
  content: string,
  mime = "text/plain;charset=utf-8",
) {
  if (isTauri())
    return (await invoke<boolean>("export_report", { name, content }))
      ? "Report saved."
      : "Save cancelled.";
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    return "Report downloaded.";
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
