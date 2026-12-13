import { assert, assertEquals } from "@std/assert";
import { describePosition, repeatLabel, REPEATS, repeatsAfter } from "./repeat.ts";

Deno.test("the repeat control offers the Rosary's counts and infinity", () => {
  assertEquals(REPEATS.map(repeatLabel), ["×1", "×3", "×10", "∞"]);
});

Deno.test("the position line names the Prayer when idle", () => {
  assertEquals(describePosition("Hail Mary"), "Hail Mary");
  assertEquals(describePosition("Hail Mary", undefined, 10), "Hail Mary");
});

Deno.test("the position line counts repetitions during playback", () => {
  assertEquals(describePosition("Hail Mary", 3, 10), "Hail Mary 3 of 10");
  assertEquals(describePosition("Glory Be", 1, 3), "Glory Be 1 of 3");
});

Deno.test("an open-ended repeat counts without a total", () => {
  assertEquals(describePosition("Hail Mary", 42, "forever"), "Hail Mary 42");
});

Deno.test("a single repetition shows only the Prayer's name", () => {
  assertEquals(describePosition("Our Father", 1, 1), "Our Father");
});

Deno.test("playback stops after the last repetition", () => {
  assert(repeatsAfter(9, 10));
  assert(!repeatsAfter(10, 10));
  assert(!repeatsAfter(1, 1));
});

Deno.test("an open-ended repeat never runs out", () => {
  assert(repeatsAfter(1_000_000, "forever"));
});
