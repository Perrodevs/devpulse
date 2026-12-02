import { expect, it } from "vitest";
import { runInNewContext } from "node:vm";
import {
  bootstrap,
  defaults,
  key,
  parsePreferences,
  readPreferences,
  themes,
} from "../../src/preferences/model";
it.each(themes)(
  "restores $name consistently before paint and after hydration",
  (t) => {
    const storage = new Map([
      [
        key,
        JSON.stringify({
          theme: t.id,
          reduceMotion: true,
          welcome: "completed",
        }),
      ],
    ]);
    const localStorage = {
      getItem: (k: string) => storage.get(k) ?? null,
      setItem: (k: string, v: string) => {
        storage.set(k, v);
      },
    };
    const document = { documentElement: { dataset: {} } };
    runInNewContext(bootstrap, { localStorage, document });
    expect(document.documentElement.dataset).toEqual({
      theme: t.id,
      motion: "reduce",
    });
    expect(readPreferences(localStorage)).toEqual({
      theme: t.id,
      reduceMotion: true,
      welcome: "completed",
    });
  },
);
it.each([
  "{",
  "null",
  "42",
  "[]",
  '{"theme":"bogus","welcome":42,"reduceMotion":"true"}',
])("recovers defaults for invalid values %s", (raw) =>
  expect(parsePreferences(raw, null)).toEqual(defaults),
);
it("migrates legacy light and dark preferences and preserves an explicit skip", () => {
  expect(parsePreferences(null, "light").theme).toBe("paper");
  expect(parsePreferences(null, "dark").theme).toBe("ember");
  expect(parsePreferences('{"welcome":"skipped"}', null).welcome).toBe(
    "skipped",
  );
});
