import { assertEquals } from "@std/assert";
import { type LinkSettings, opensDiagnostics, readLink, writeLink } from "./link.ts";
import { DEFAULTS, type Settings, settingsFrom } from "./settings.ts";

const prayers = ["ave-maria", "pater-noster"];

const shared: LinkSettings = {
  prayer: "ave-maria",
  spoken: "ja",
  follow: "en",
  rate: 1,
  repeat: 10,
};

Deno.test("a link is written in a fixed order with the slider's speed", () => {
  assertEquals(writeLink(shared), "#prayer=ave-maria&spoken=ja&follow=en&speed=1&repeat=10");
  assertEquals(
    writeLink({ ...shared, rate: 0.8 }),
    "#prayer=ave-maria&spoken=ja&follow=en&speed=0.8&repeat=10",
  );
});

Deno.test("settings survive a round trip through a link", () => {
  for (const repeat of [1, 3, 10, "forever"] as const) {
    for (const rate of [0.5, 0.8, 1, 1.5]) {
      const settings = { ...shared, rate, repeat };
      assertEquals(readLink(writeLink(settings), prayers), settings);
    }
  }
});

Deno.test("a fragment is read with or without its #", () => {
  assertEquals(readLink("prayer=pater-noster", prayers), { prayer: "pater-noster" });
  assertEquals(readLink("#prayer=pater-noster", prayers), { prayer: "pater-noster" });
});

Deno.test("an empty or missing fragment carries nothing", () => {
  assertEquals(readLink("", prayers), {});
  assertEquals(readLink("#", prayers), {});
});

Deno.test("each invalid value is dropped on its own", () => {
  const hash = "#prayer=retired&spoken=fr&follow=es&speed=9&repeat=5";
  assertEquals(readLink(hash, prayers), { follow: "es" });
});

Deno.test("blank and non-numeric numbers are dropped", () => {
  for (const hash of ["#speed=&repeat=", "#speed=fast&repeat=lots", "#speed= &repeat= "]) {
    assertEquals(readLink(hash, prayers), {});
  }
});

Deno.test("unknown keys and a voice are ignored", () => {
  assertEquals(readLink("#voice=Kyoko&colour=blue&spoken=es", prayers), { spoken: "es" });
});

Deno.test("a speed between the slider's steps is snapped to one", () => {
  assertEquals(readLink("#speed=0.84", prayers), { rate: 0.8 });
});

Deno.test("a link beats saved settings, and the defaults fill the rest", () => {
  const saved: Settings = { ...DEFAULTS, prayer: "pater-noster", voice: "Kyoko", rate: 1.2 };
  const link = readLink("#prayer=ave-maria&spoken=ja", prayers);

  assertEquals(settingsFrom(prayers, saved, link), {
    ...saved,
    prayer: "ave-maria",
    spoken: "ja",
  });
});

Deno.test("the diagnostics key goes last and bare", () => {
  assertEquals(
    writeLink(shared, true),
    "#prayer=ave-maria&spoken=ja&follow=en&speed=1&repeat=10&diagnostics",
  );
  assertEquals(writeLink(shared, false), writeLink(shared));
});

Deno.test("the diagnostics key opens the panel wherever it is and whatever its value", () => {
  for (
    const hash of [
      "#diagnostics",
      "diagnostics",
      "#diagnostics=",
      "#diagnostics=0",
      "#prayer=ave-maria&diagnostics&spoken=ja",
      writeLink(shared, true),
    ]
  ) {
    assertEquals(opensDiagnostics(hash), true, hash);
  }
});

Deno.test("without the diagnostics key the panel stays closed", () => {
  for (const hash of ["", "#", writeLink(shared), "#diagnostic", "#prayer=diagnostics"]) {
    assertEquals(opensDiagnostics(hash), false, hash);
  }
});

Deno.test("the diagnostics key carries no settings", () => {
  assertEquals(readLink("#diagnostics", prayers), {});
  assertEquals(readLink(writeLink(shared, true), prayers), shared);
});
