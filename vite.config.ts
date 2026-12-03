import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { fileURLToPath } from "node:url";
import { bootstrap } from "./src/preferences/model";
import { createEngine } from "./src/data/github/provider";
import { EngineError } from "./src/data/github/client";
import { normalizeUsername } from "./src/lib/username";
import type { IncomingMessage, ServerResponse } from "node:http";
function browserPreview(): Plugin {
  const engine = createEngine();
  async function route(
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) {
    const url = new URL(req.url ?? "/", "http://localhost");
    const repository = url.pathname.startsWith("/api/repository/");
    if (!repository && !url.pathname.startsWith("/api/developer/"))
      return next();
    const name = url.pathname.slice("/api/developer/".length),
      section = url.searchParams.get("section");
    res.setHeader("content-type", "application/json");
    try {
      const ac = new AbortController();
      res.on("close", () => ac.abort());
      if (repository && req.method === "GET") {
        res.end(
          JSON.stringify(
            await engine.repository(
              url.pathname.slice("/api/repository/".length),
              ac.signal,
            ),
          ),
        );
        return;
      }
      if (
        req.method !== "GET" ||
        normalizeUsername(name) !== name ||
        !["details", "profile"].includes(section ?? "")
      )
        throw new EngineError("invalid", 400);
      res.end(
        JSON.stringify(
          section === "details"
            ? await engine.details(name, ac.signal)
            : await engine.profile({ user: name, signal: ac.signal }),
        ),
      );
    } catch (e) {
      const err =
        e instanceof EngineError ? e : new EngineError("network", 502);
      res.statusCode = err.status;
      res.end(JSON.stringify({ code: err.code, retry: err.retry }));
    }
  }
  return {
    name: "loopback-preview",
    configureServer: (s) => {
      s.middlewares.use(route);
    },
    configurePreviewServer: (s) => {
      s.middlewares.use(route);
    },
    transformIndexHtml: (html) =>
      html.replace("<!--preferences-->", "<script>" + bootstrap + "</script>"),
  };
}
export default defineConfig({
  plugins: [react(), browserPreview()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { target: "es2022" },
  server: { host: "127.0.0.1", strictPort: true },
});
