import { assertEquals } from "@std/assert";
import { LIVE_HOST, reports, visitHit } from "./analytics.ts";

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
