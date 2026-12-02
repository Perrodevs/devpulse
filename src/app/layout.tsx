import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Shell } from "@/components/Shell";
import { bootstrap } from "@/preferences/model";
import "./globals.css";
export const metadata: Metadata = {
  title: "DevPulse · Developer intelligence",
  description: "Explore public developer activity with a local demo workspace.",
};
import { demoProvider } from "@/data/demo";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await demoProvider.load("ready");
  return (
    <html
      lang="en"
      data-theme="ember"
      suppressHydrationWarning
      className={GeistSans.variable + " " + GeistMono.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
      </head>
      <body>
        <Shell names={data?.repositories.map((r) => r.name) ?? []}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
