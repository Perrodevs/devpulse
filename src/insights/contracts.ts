import { z } from "zod";

export const kinds = [
  "builtin",
  "ollama",
  "lmstudio",
  "local",
  "openai",
  "cloud",
] as const;
export type Kind = (typeof kinds)[number];
export const providers = {
  builtin: { label: "Built-in", base: "", mode: "built-in" },
  ollama: { label: "Ollama", base: "http://127.0.0.1:11434", mode: "local" },
  lmstudio: {
    label: "LM Studio",
    base: "http://127.0.0.1:1234/v1",
    mode: "local",
  },
  local: {
    label: "Custom local",
    base: "http://127.0.0.1:8080/v1",
    mode: "local",
  },
  openai: { label: "OpenAI", base: "https://api.openai.com/v1", mode: "cloud" },
  cloud: { label: "Custom cloud", base: "", mode: "cloud" },
} as const;
export const configuration = z
  .object({
    kind: z.enum(kinds),
    base: z.string().max(300),
    model: z.string().max(128),
    timeout: z.number().int().min(2).max(180),
    limit: z.number().int().min(32).max(2048),
  })
  .strict();
export type Config = z.infer<typeof configuration>;
export function defaults(kind: Kind): Config {
  return {
    kind,
    base: providers[kind].base,
    model: "",
    timeout: 60,
    limit: 256,
  };
}
export const categories = [
  "Developer",
  "Repository",
  "Technology",
  "Comparison",
] as const;
export const finding = z
  .object({
    id: z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,39}$/),
    title: z.string().max(120),
    description: z.string().max(700),
    category: z.enum(categories),
    evidence: z.string().max(900),
    source: z.string().max(350),
    period: z.string().max(100),
    limitation: z.string().max(350),
    available: z.boolean(),
    audience: z.enum(["Visitor", "Owner"]),
  })
  .strict();
export type Finding = z.infer<typeof finding>;
export const usage = z.object({
  input: z.number().int().nonnegative().nullable(),
  output: z.number().int().nonnegative().nullable(),
});
export const report = z
  .object({
    id: z.string(),
    date: z.iso.datetime(),
    subject: z.string().max(300),
    kind: z.enum(kinds),
    model: z.string().max(128),
    findings: z.array(finding).min(1).max(32),
    usage: usage.optional(),
  })
  .strict();
export type Report = z.infer<typeof report>;
export const selection = z
  .object({ highlights: z.array(z.string()).min(1).max(8) })
  .strict();
export function applySelection(raw: unknown, context: Finding[]) {
  const { highlights } = selection.parse(raw);
  if (new Set(highlights).size !== highlights.length)
    throw Error("Duplicate evidence references.");
  return highlights.map((id) => {
    const f = context.find((item) => item.id === id);
    if (!f) throw Error("Unsupported evidence reference.");
    return f;
  });
}
export type Operation = "discover" | "generate";
export interface ProviderAdapter {
  discover(
    config: Config,
    signal: AbortSignal,
    authorized: boolean,
  ): Promise<string[]>;
  generate(
    config: Config,
    context: Finding[],
    signal: AbortSignal,
    authorized: boolean,
  ): Promise<{ findings: Finding[]; usage: z.infer<typeof usage> }>;
}
