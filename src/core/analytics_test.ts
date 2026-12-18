import { assertEquals } from "@std/assert";
import { isRecitation, LIVE_HOST, recitationHit, reports, visitHit } from "./analytics.ts";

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
