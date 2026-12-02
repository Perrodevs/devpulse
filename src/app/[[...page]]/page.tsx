import { notFound } from "next/navigation";
import { nav } from "@/config/navigation";
import { demoProvider } from "@/data/demo";
import { Workspace } from "@/features/Workspace";
import { Status } from "@/components/Status";
import { Suspense } from "react";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ page?: string[] }>;
  searchParams: Promise<{ scenario?: string; q?: string }>;
}) {
  const slug = (await params).page?.join("/") ?? "";
  if (!nav.some((n) => n.slug === slug)) notFound();
  const { scenario, q } = await searchParams;
  return (
    <Suspense key={slug + scenario + q} fallback={<Status kind="loading" />}>
      <Content slug={slug} scenario={scenario} query={q} />
    </Suspense>
  );
}
async function Content({
  slug,
  scenario,
  query,
}: {
  slug: string;
  scenario?: string;
  query?: string;
}) {
  let data;
  try {
    data = await demoProvider.load(
      scenario === "error" || scenario === "loading" || scenario === "empty"
        ? scenario
        : "ready",
    );
  } catch {
    return <Status kind="error" />;
  }
  return data ? (
    <Workspace key={slug + query} slug={slug} data={data} query={query ?? ""} />
  ) : (
    <Status kind="empty" />
  );
}
