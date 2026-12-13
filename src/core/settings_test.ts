import { assert, assertEquals } from "@std/assert";
import { PRAYERS } from "../prayers/all.ts";
import {
  DEFAULTS,
  readSettings,
  type Settings,
  settingsFrom,
  validSettings,
  writeSettings,
} from "./settings.ts";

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
  assertEquals(settingsFrom(prayers, readSettings(writeSettings(saved), prayers)), saved);
});

Deno.test("an open-ended repeat survives a round trip", () => {
  const forever = { ...saved, repeat: "forever" } as const;
  assertEquals(readSettings(writeSettings(forever), prayers), forever);
});

Deno.test("a first visit starts from the defaults", () => {
  assertEquals(readSettings(null, prayers), {});
  assertEquals(settingsFrom(prayers, readSettings(null, prayers)), DEFAULTS);
});

Deno.test("unreadable settings are ignored", () => {
  for (const raw of ["{not json", "42", "null", "[]"]) {
    assertEquals(readSettings(raw, prayers), {});
  }
});

Deno.test("each value that is no longer valid is dropped on its own", () => {
  const stale = { spoken: "fr", follow: "es", voice: 7, rate: 9, prayer: "retired", repeat: 5 };

  assertEquals(validSettings(stale, prayers), { follow: "es" });
  assertEquals(settingsFrom(prayers, validSettings(stale, prayers)), { ...DEFAULTS, follow: "es" });
});

Deno.test("no saved voice means the platform's default", () => {
  const { voice: _, ...rest } = saved;
  assertEquals(settingsFrom(prayers, validSettings(rest, prayers)).voice, undefined);
});

Deno.test("a speed is snapped to the slider's steps", () => {
  assertEquals(validSettings({ rate: 1.2000000000000002 }, prayers).rate, 1.2);
});

Deno.test("a later source beats an earlier one, field by field", () => {
  const link = validSettings({ prayer: "hail-mary", spoken: "es", voice: "" }, prayers);

  assertEquals(settingsFrom(prayers, saved, link), {
    ...saved,
    prayer: "hail-mary",
    spoken: "es",
  });
});

Deno.test("a default Prayer that no longer exists gives way to one that does", () => {
  assertEquals(settingsFrom(["pater-noster"]).prayer, "pater-noster");
});

// Renaming a Prayer's id would otherwise quietly reset every saved Prayer and the default with it.
Deno.test("the default Prayer is one that exists", () => {
  assert(PRAYERS.some((p) => p.id === DEFAULTS.prayer));
});
