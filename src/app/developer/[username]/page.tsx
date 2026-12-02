import { notFound } from "next/navigation";
import { normalizeUsername } from "@/lib/username";
import { LiveWorkspace } from "@/features/LiveWorkspace";
export default async function Page({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const user = normalizeUsername(username);
  if (!user || user !== username.toLowerCase()) notFound();
  return <LiveWorkspace key={user} user={user} />;
}
