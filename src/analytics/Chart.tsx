import { lazy, Suspense, type ComponentProps } from "react";
const View = lazy(() =>
  import("./ChartView").then((module) => ({ default: module.Chart })),
);
export function Chart(props: ComponentProps<typeof View>) {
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
