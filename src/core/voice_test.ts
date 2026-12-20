import { assert, assertEquals, assertStringIncludes } from "@std/assert";
import {
  defaultVoice,
  failureNotice,
  faultOf,
  installSteps,
  noVoiceNotice,
  platformOf,
  standIn,
  standInNotice,
  type VoiceChoice,
  voicesReading,
} from "./voice.ts";

const ANDROID_FIREFOX = "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
const WINDOWS_EDGE =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
const LINUX = "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0";
const CHROMEBOOK =
  "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

Deno.test("each operating system is recognised from its browser", () => {
  assertEquals(platformOf(ANDROID_FIREFOX), "android");
  assertEquals(platformOf(IPHONE), "ios");
  assertEquals(platformOf(MAC), "macos");
  assertEquals(platformOf(WINDOWS_EDGE), "windows");
  assertEquals(platformOf(LINUX), "linux");
  assertEquals(platformOf(CHROMEBOOK), "other");
});

Deno.test("an iPad, which reports itself as a Mac, gets iPhone and iPad instructions", () => {
  assertEquals(platformOf(MAC, 5), "ios");
});

Deno.test("an Android Firefox voice that fails without a reason is treated as not downloaded", () => {
  assertEquals(faultOf(""), "missing");
  assertEquals(faultOf("voice-unavailable"), "missing");
  assertEquals(faultOf("language-unavailable"), "missing");
});

Deno.test("a voice that fails for a reason of its own can be replaced", () => {
  assertEquals(faultOf("synthesis-failed"), "broken");
  assertEquals(faultOf("network"), "broken");
});

Deno.test("an audio failure is not blamed on the voice", () => {
  assertEquals(faultOf("audio-busy"), "device");
  assertEquals(faultOf("not-allowed"), "device");
});

const voices: VoiceChoice[] = [
  { name: "Google español", local: false, isDefault: false },
  { name: "Mónica", local: true, isDefault: false },
  { name: "Paulina", local: true, isDefault: true },
];

Deno.test("a failed voice is replaced by the device's default for the language", () => {
  assertEquals(standIn(voices, new Set(["Mónica"])), "Paulina");
});

Deno.test("with the default broken too, an on-device voice is preferred to an online one", () => {
  assertEquals(standIn(voices, new Set(["Paulina"])), "Mónica");
});

Deno.test("an online voice stands in when nothing on the device works", () => {
  assertEquals(standIn(voices, new Set(["Paulina", "Mónica"])), "Google español");
});

Deno.test("once every voice has failed there is nothing to fall back to", () => {
  assertEquals(standIn(voices, new Set(voices.map((v) => v.name))), undefined);
});

Deno.test("install instructions name the language as the device's settings list it", () => {
  assertStringIncludes(installSteps("android", "es"), "Install voice data and download Spanish");
  assertStringIncludes(installSteps("ios", "ja"), "Spoken Content › Voices, choose Japanese");
  assertStringIncludes(installSteps("windows", "es"), "add Spanish");
});

Deno.test("every platform gets instructions of its own", () => {
  const platforms = ["android", "ios", "macos", "windows", "linux", "other"] as const;
  const steps = new Set(platforms.map((platform) => installSteps(platform, "en")));
  assertEquals(steps.size, platforms.length);
});

Deno.test("a language with no voice is explained before play, with how to install one", () => {
  const notice = noVoiceNotice("android", "es", true);
  assertStringIncludes(notice, "no Spanish voice");
  assertStringIncludes(notice, installSteps("android", "es"));
});

Deno.test("Latin's install steps are for an Italian voice, which can read it", () => {
  assertStringIncludes(installSteps("windows", "la"), "add Italian");
  const notice = noVoiceNotice("ios", "la", true);
  assertStringIncludes(notice, "no Latin or Italian voice");
  assertStringIncludes(notice, installSteps("ios", "la"));
  assertStringIncludes(failureNotice("Alice", "", "ios", "la"), "no other Latin or Italian voice");
});

const device = [
  { name: "Samantha", lang: "en-US", isDefault: true },
  { name: "Alice", lang: "it-IT", isDefault: false },
  { name: "Federica", lang: "it_IT", isDefault: true },
  { name: "Ecclesia", lang: "la", isDefault: false },
];

Deno.test("Latin lists a Latin voice first, then Italian voices, and no others", () => {
  assertEquals(voicesReading(device, "la").map((v) => v.name), ["Ecclesia", "Alice", "Federica"]);
  assertEquals(voicesReading(device, "en").map((v) => v.name), ["Samantha"]);
});

Deno.test("a Latin voice is the default for Latin, even over a default Italian voice", () => {
  assertEquals(defaultVoice(device, "la")?.name, "Ecclesia");
});

Deno.test("with no Latin voice, Latin defaults to the Italian voices' own default", () => {
  assertEquals(defaultVoice(device.slice(0, 3), "la")?.name, "Federica");
  assertEquals(defaultVoice(device.slice(0, 2), "la")?.name, "Alice");
  assertEquals(defaultVoice(device.slice(0, 1), "la"), undefined);
});

Deno.test("a browser without speech says so rather than suggesting an install", () => {
  assertEquals(noVoiceNotice("windows", "en", false), "This browser cannot read aloud.");
});

Deno.test("a replaced voice is named along with the one now speaking", () => {
  const notice = standInNotice("Mónica", "Paulina", "", "android", "es");
  assertStringIncludes(notice, "Mónica could not speak, so the voice is now Paulina.");
  assertStringIncludes(notice, installSteps("android", "es"));
});

Deno.test("a replaced voice that is not missing data gets no install instructions", () => {
  assertEquals(
    standInNotice("Mónica", "Paulina", "synthesis-failed", "android", "es"),
    "Mónica could not speak, so the voice is now Paulina.",
  );
});

Deno.test("with every voice broken, the person is told how to install one", () => {
  const notice = failureNotice("Mónica", "", "ios", "es");
  assertStringIncludes(notice, "no other Spanish voice on this device works");
  assertStringIncludes(notice, installSteps("ios", "es"));
});

Deno.test("an audio failure reports the browser's reason and no install steps", () => {
  const notice = failureNotice("Mónica", "audio-busy", "android", "es");
  assertEquals(notice, "The device could not play speech (audio-busy).");
  assert(!notice.includes("install"));
});
