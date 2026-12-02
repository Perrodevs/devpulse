import Link from "@/desktop/navigation";
export function Status({ kind }: { kind: "loading" | "empty" | "error" }) {
  return (
    <section className="panel status" role="status">
      <h1>
        {
          {
            loading: "Loading workspace…",
            empty: "No developer data",
            error: "Workspace unavailable",
          }[kind]
        }
      </h1>
      {kind !== "loading" && (
        <Link className="button" href="/">
          Load demo workspace
        </Link>
      )}
    </section>
  );
}
