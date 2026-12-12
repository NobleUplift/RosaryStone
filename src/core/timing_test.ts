import { assertEquals } from "@std/assert";
import { hailMary } from "../prayers/hail_mary.ts";
import {
  estimatedCharIndex,
  type Lang,
  type Phrase,
  parsePhrase,
  parsePrayer,
  wordsAt,
} from "./text.ts";

const text = parsePrayer(hailMary);

/** The words lit `ms` into speaking `phrase` on a device that reports no word positions. */
function litAt(phrase: Phrase, lang: Lang, rate: number, ms: number): string[] {
  const at = estimatedCharIndex(phrase, lang, rate, ms);
  return wordsAt(phrase, at).map((i) => phrase.words[i].text);
}

const hailMaryEn = text.phrases.en[0];
const diosTeSalve = text.phrases.es[0];
const llenaDeGracia = text.phrases.ja[1];

Deno.test("the first word is lit as soon as a Phrase begins", () => {
  assertEquals(litAt(hailMaryEn, "en", 1, 0), ["Hail"]);
});

Deno.test("half a second into 'Hail Mary' at rate 1.0, 'Mary' is lit", () => {
  assertEquals(litAt(hailMaryEn, "en", 1, 200), ["Hail"]);
  assertEquals(litAt(hailMaryEn, "en", 1, 500), ["Mary"]);
});

Deno.test("the last word stays lit until the voice finishes", () => {
  assertEquals(litAt(hailMaryEn, "en", 1, 5000), ["Mary"]);
});

Deno.test("a slower rate holds each word longer, and a faster one moves on sooner", () => {
  assertEquals(litAt(hailMaryEn, "en", 0.5, 500), ["Hail"]);
  assertEquals(litAt(hailMaryEn, "en", 0.5, 800), ["Mary"]);
  assertEquals(litAt(hailMaryEn, "en", 1.5, 300), ["Mary"]);
});

Deno.test("a comma holds the word before it through the breath that follows", () => {
  // Without the comma, María would already be lit at this moment.
  const unpunctuated = parsePhrase("{Dios|1} {te|1} {salve|1} {María|2}", 0, 0);

  assertEquals(litAt(unpunctuated, "es", 1, 1150), ["María"]);
  assertEquals(litAt(diosTeSalve, "es", 1, 1150), ["salve"]);
  assertEquals(litAt(diosTeSalve, "es", 1, 1350), ["María"]);
});

Deno.test("Japanese is paced more slowly per character than English", () => {
  // Each Japanese character carries a syllable or more, so the same characters take longer to say.
  assertEquals(litAt(llenaDeGracia, "ja", 1, 400), ["に"]);
  assertEquals(litAt(llenaDeGracia, "en", 1, 400), ["満ちた"]);
  assertEquals(litAt(llenaDeGracia, "ja", 1, 1000), ["方"]);
});
