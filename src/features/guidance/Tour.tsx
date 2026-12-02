"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
const stops = [
  [
    ".profile-search",
    "GitHub profile search",
    "Enter a username or paste a public GitHub profile URL.",
  ],
  [
    ".profile.panel",
    "Developer overview",
    "Find the identity and profile details for this workspace.",
  ],
  [
    ".heat",
    "Contribution heatmap",
    "Inspect a date or use the arrow keys to explore public activity.",
  ],
  [
    ".langcontent",
    "Language footprint",
    "Compare the share of measured code bytes across languages.",
  ],
  [
    ".repogrid > article:first-child",
    "Repository directory",
    "Explore repository metadata, topics, stars and forks.",
  ],
  [
    '[aria-label="Appearance settings"]',
    "Appearance settings",
    "Open the six palettes from this control in the top bar.",
  ],
] as const;
export function Tour({ onExit }: { onExit: () => void }) {
  const [index, setIndex] = useState(0),
    [box, setBox] = useState<DOMRect | null>(null);
  const d = useRef<HTMLDialogElement>(null),
    title = useRef<HTMLHeadingElement>(null),
    exit = useRef(onExit);
  useEffect(() => {
    exit.current = onExit;
  }, [onExit]);
  useEffect(() => {
    const dialog = d.current!,
      trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    let node: HTMLElement | null = null;
    const started = Date.now();
    function locate() {
      const target = document.querySelector<HTMLElement>(stops[index][0]);
      if (!target || !target.getClientRects().length) {
        setBox(null);
        if (Date.now() - started > 1500) {
          if (index + 1 < stops.length) setIndex(index + 1);
          else exit.current();
        }
        return;
      }
      if (target !== node) {
        node = target;
        target.scrollIntoView({ block: "center", behavior: "instant" });
        title.current?.focus({ preventScroll: true });
      }
      const r = target.getBoundingClientRect();
      setBox((prev) =>
        prev &&
        prev.x === r.x &&
        prev.y === r.y &&
        prev.width === r.width &&
        prev.height === r.height
          ? prev
          : r,
      );
    }
    locate();
    const timer = setInterval(locate, 200);
    window.addEventListener("resize", locate);
    window.addEventListener("scroll", locate, true);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", locate);
      window.removeEventListener("scroll", locate, true);
    };
  }, [index]);
  const [cardHeight, setCardHeight] = useState(175);
  useEffect(() => {
    const card = d.current?.querySelector("article");
    if (!card) return;
    const observer = new ResizeObserver(() => setCardHeight(card.clientHeight));
    observer.observe(card);
    return () => observer.disconnect();
  }, []);
  const top = box
    ? Math.min(
        window.innerHeight - cardHeight - 12,
        Math.max(
          12,
          box.bottom + cardHeight + 18 < window.innerHeight
            ? box.bottom + 10
            : box.top - cardHeight - 10,
        ),
      )
    : 12;
  return (
    <dialog
      className="tour-layer"
      ref={d}
      aria-labelledby="tour-title"
      onCancel={(e) => {
        e.preventDefault();
        onExit();
      }}
    >
      {box && (
        <div
          aria-hidden
          className="spotlight"
          style={{
            left: box.left - 3,
            top: box.top - 3,
            width: box.width + 6,
            height: box.height + 6,
          }}
        />
      )}
      <article
        style={{
          top,
          left: box
            ? Math.max(12, Math.min(box.left, window.innerWidth - 340))
            : 12,
        }}
      >
        <div className="stepcount">
          GUIDED TOUR · {index + 1} / {stops.length}
        </div>
        <h2 id="tour-title" ref={title} tabIndex={-1}>
          {stops[index][1]}
        </h2>
        <p>{stops[index][2]}</p>
        <footer>
          <button className="button" onClick={onExit}>
            End tour
          </button>
          <button
            className="primary"
            onClick={() =>
              index === stops.length - 1 ? onExit() : setIndex(index + 1)
            }
          >
            {index === stops.length - 1 ? "Finish" : "Next"}
          </button>
        </footer>
      </article>
    </dialog>
  );
}
