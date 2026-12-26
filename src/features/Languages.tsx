import { lazy, Suspense, type ComponentProps } from "react";
const View = lazy(() =>
  import("./LanguagesView").then((module) => ({ default: module.Languages })),
);
export function Languages(props: ComponentProps<typeof View>) {
  return (
    <Suspense
      fallback={
        <div
          className="panel chartpanel"
          role="status"
          style={{ minHeight: 220 }}
        >
          Loading chart…
        </div>
      }
    >
      <View {...props} />
    </Suspense>
  );
}
