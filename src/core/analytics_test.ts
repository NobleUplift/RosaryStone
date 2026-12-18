import { assertEquals } from "@std/assert";
import {
  APP_PATH,
  counterLine,
  type CounterPart,
  counterUrl,
  isRecitation,
  LIVE_HOST,
  RECITATION_EVENT,
  recitationHit,
  reports,
  showsCounter,
  visitHit,
} from "./analytics.ts";

Deno.test("the live host reports when Global Privacy Control is off or absent", () => {
  assertEquals(reports(LIVE_HOST, false), true);
  assertEquals(reports(LIVE_HOST, undefined), true);
});

Deno.test("the live host does not report when Global Privacy Control is on", () => {
  assertEquals(reports(LIVE_HOST, true), false);
});

Deno.test("local and other hosts never report", () => {
  for (
    const host of [
      "localhost",
      "127.0.0.1",
      "[::1]",
      "",
      "example.com",
      "nobleuplift.github.io.example.com",
      "other.github.io",
      "NOBLEUPLIFT.GITHUB.IO.",
    ]
  ) {
    assertEquals(reports(host, false), false, host);
  }
});

Deno.test("a Visit hit names the page path and skips session deduplication", () => {
  const url = new URL(visitHit("/RosaryStone/", "abc12"));

  assertEquals(url.origin, "https://nobleuplift.goatcounter.com");
  assertEquals(url.pathname, "/count");
  assertEquals(url.searchParams.get("p"), "/RosaryStone/");
  assertEquals(url.searchParams.get("ns"), "true");
  assertEquals(url.searchParams.get("rnd"), "abc12");
  assertEquals(url.searchParams.has("e"), false);
});

Deno.test("a path with reserved characters survives the query string", () => {
  const url = new URL(visitHit("/a b&c=d?/", "x"));
  assertEquals(url.searchParams.get("p"), "/a b&c=d?/");
});

Deno.test("a Recitation hit is a recitation event that skips session deduplication", () => {
  const url = new URL(recitationHit("abc12"));

  assertEquals(url.origin, "https://nobleuplift.goatcounter.com");
  assertEquals(url.pathname, "/count");
  assertEquals(url.searchParams.get("p"), "recitation");
  assertEquals(url.searchParams.get("e"), "true");
  assertEquals(url.searchParams.get("ns"), "true");
  assertEquals(url.searchParams.get("rnd"), "abc12");
});

const every = (count: number) => Array.from({ length: count }, (_, i) => i);

Deno.test("a Play lap spoken through every Phrase is a Recitation", () => {
  assertEquals(isRecitation("play", every(7), 7, true), true);
});

Deno.test("each finished lap of a repeated Play counts once, and a stopped lap adds nothing", () => {
  const counted = (laps: boolean[]) =>
    laps.filter((through) => isRecitation("play", every(5), 5, through)).length;

  assertEquals(counted([true, true, true]), 3);
  assertEquals(counted([true, true, false]), 2);
});

Deno.test("a lap stopped or failed partway is no Recitation", () => {
  assertEquals(isRecitation("play", every(7), 7, false), false);
});

Deno.test("a tapped Phrase is never a Recitation, not even the last one", () => {
  assertEquals(isRecitation("tap", [6], 7, true), false);
  assertEquals(isRecitation("tap", [0], 7, true), false);
});

Deno.test("a tapped Phrase is no Recitation even when it is the Prayer's only Phrase", () => {
  assertEquals(isRecitation("tap", [0], 1, true), false);
});

Deno.test("a Play that leaves out, repeats or reorders Phrases is no Recitation", () => {
  assertEquals(isRecitation("play", [0, 1, 2], 4, true), false);
  assertEquals(isRecitation("play", [1, 2, 3], 4, true), false);
  assertEquals(isRecitation("play", [0, 1, 1, 2, 3], 4, true), false);
  assertEquals(isRecitation("play", [0, 2, 1, 3], 4, true), false);
  assertEquals(isRecitation("play", [], 0, true), false);
});

const text = (parts: readonly CounterPart[] | undefined) =>
  parts?.map((part) => `${part.count} ${part.words}`).join(" · ");

Deno.test("the counter reads the Recitation event and the app's page path, never TOTAL", () => {
  assertEquals(
    counterUrl(RECITATION_EVENT),
    "https://nobleuplift.goatcounter.com/counter/recitation.json",
  );
  assertEquals(
    counterUrl(APP_PATH),
    "https://nobleuplift.goatcounter.com/counter/%2FRosaryStone%2F.json",
  );
});

Deno.test("the counter is shown unless the browser sends Global Privacy Control", () => {
  assertEquals(showsCounter(false), true);
  assertEquals(showsCounter(undefined), true);
  assertEquals(showsCounter(true), false);
});

Deno.test("the counter line gives prayers, then Visits, with thousands separators", () => {
  assertEquals(
    text(counterLine("1,234", "56,789")),
    "1,234 prayers prayed with Rosary Stone · 56,789 visits",
  );
});

Deno.test("a count of one is singular", () => {
  assertEquals(text(counterLine("1", "1")), "1 prayer prayed with Rosary Stone · 1 visit");
});

Deno.test("plain digits gain separators", () => {
  assertEquals(
    text(counterLine("1234567", undefined)),
    "1,234,567 prayers prayed with Rosary Stone",
  );
});

Deno.test("other separators GoatCounter may be set to are read", () => {
  for (const raw of ["1.234", "1 234", "1\u202f234", "1\u00a0234", "1'234"]) {
    assertEquals(text(counterLine(raw, undefined)), "1,234 prayers prayed with Rosary Stone", raw);
  }
});

Deno.test("either count alone still makes a line", () => {
  assertEquals(text(counterLine("12", undefined)), "12 prayers prayed with Rosary Stone");
  assertEquals(text(counterLine(undefined, "40")), "40 visits");
  assertEquals(text(counterLine("0", "40")), "40 visits");
});

Deno.test("zero, missing, malformed and oddly separated counts show nothing", () => {
  for (
    const raw of [
      undefined,
      "0",
      "",
      "  ",
      "abc",
      "NaN",
      "-5",
      "1.5",
      "12,34",
      "1,2345",
      ",123",
      "123,",
      "1,234.567",
      "1,,234",
      "1e3",
      "99999999999999999999",
    ]
  ) {
    assertEquals(counterLine(raw, raw), undefined, String(raw));
  }
});
