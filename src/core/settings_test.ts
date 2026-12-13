import { assertEquals } from "@std/assert";
import { DEFAULTS, readSettings, type Settings, writeSettings } from "./settings.ts";

const prayers = ["hail-mary", "our-father"];

const saved: Settings = {
  spoken: "la",
  follow: "ja",
  voice: "Google italiano",
  rate: 0.8,
  prayer: "our-father",
  repeat: 10,
};

Deno.test("settings survive a round trip", () => {
  assertEquals(readSettings(writeSettings(saved), prayers), saved);
});

Deno.test("an open-ended repeat survives a round trip", () => {
  const forever = { ...saved, repeat: "forever" } as const;
  assertEquals(readSettings(writeSettings(forever), prayers), forever);
});

Deno.test("a first visit starts from the defaults", () => {
  assertEquals(readSettings(null, prayers), DEFAULTS);
});

Deno.test("unreadable settings fall back to the defaults", () => {
  assertEquals(readSettings("{not json", prayers), DEFAULTS);
  assertEquals(readSettings("42", prayers), DEFAULTS);
  assertEquals(readSettings("null", prayers), DEFAULTS);
});

Deno.test("each value that is no longer valid falls back on its own", () => {
  const stale = JSON.stringify({
    spoken: "fr",
    follow: "es",
    voice: 7,
    rate: 9,
    prayer: "retired-prayer",
    repeat: 5,
  });

  assertEquals(readSettings(stale, prayers), {
    ...DEFAULTS,
    follow: "es",
  });
});

Deno.test("no saved voice means the platform's default", () => {
  const { voice: _, ...rest } = saved;
  assertEquals(readSettings(JSON.stringify(rest), prayers).voice, undefined);
});

Deno.test("a speed is snapped to the slider's steps", () => {
  const raw = JSON.stringify({ ...saved, rate: 1.2000000000000002 });
  assertEquals(readSettings(raw, prayers).rate, 1.2);
});
