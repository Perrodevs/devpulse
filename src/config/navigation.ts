import {
  LayoutDashboard,
  UsersRound,
  BookMarked,
  FolderSearch,
  ChartNoAxesCombined,
  Sparkles,
  GitCompareArrows,
  Settings,
  CircleHelp,
} from "lucide-react";
export const nav = [
  { label: "Overview", slug: "", icon: LayoutDashboard },
  { label: "Developers", slug: "developers", icon: UsersRound },
  { label: "Repositories", slug: "repositories", icon: BookMarked },
  { label: "Repository Explorer", slug: "explorer", icon: FolderSearch },
  { label: "Analytics", slug: "analytics", icon: ChartNoAxesCombined },
  { label: "AI Insights", slug: "ai-insights", icon: Sparkles },
  { label: "Compare", slug: "compare", icon: GitCompareArrows },
  { label: "Settings", slug: "settings", icon: Settings },
  { label: "Help & Documentation", slug: "help", icon: CircleHelp },
];
