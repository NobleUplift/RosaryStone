import { assert, assertEquals } from "@std/assert";
import { hailMary } from "../prayers/hail_mary.ts";
import {
  highlightFor,
  type Lang,
  parsePrayer,
  type PrayerSource,
  type WordRef,
  wordsAt,
} from "./text.ts";

const text = parsePrayer(hailMary);

/** The first word of a language reading `word`, so the tests can name words rather than indices. */
function find(lang: Lang, word: string): WordRef {
  for (const [phrase, candidate] of text.phrases[lang].entries()) {
    const found = candidate.words.findIndex((w) => w.text === word);
    if (found >= 0) return { phrase, word: found };
  }

  throw new Error(`the ${lang} Hail Mary has no word "${word}"`);
}

function wordsOf(lang: Lang, refs: readonly WordRef[]): string[] {
  return refs.map((ref) => text.phrases[lang][ref.phrase].words[ref.word].text);
}

/** What lights up in `to` when the first `word` of `from` is spoken or tapped. */
function lights(from: Lang, to: Lang, word: string) {
  const ref = find(from, word);
  const highlight = highlightFor(text, from, to, ref.phrase, [ref.word]);

  return {
    ref,
    highlight,
    aligned: wordsOf(to, highlight.aligned),
    stanzas: highlight.aligned.map((r) => text.phrases[to][r.phrase].stanza),
  };
}

Deno.test("speaking 'grace' in English highlights 恵み in the Japanese column", () => {
  assert(lights("en", "ja", "grace").aligned.includes("恵み"));
});

Deno.test("one spoken word can highlight several words in the follow language", () => {
  assertEquals(lights("en", "ja", "grace").aligned, ["恵み", "に"]);
});

Deno.test("a spoken word highlights aligned words on a different Phrase of the same Stanza", () => {
  const { ref, highlight } = lights("en", "ja", "Mary");
  const elsewhere = highlight.aligned.filter((r) => r.phrase !== ref.phrase);

  assert(elsewhere.length > 0, "nothing lit on another Phrase of the Stanza");
  assertEquals(wordsOf("ja", elsewhere), ["方"]);
});

Deno.test("a Concept does not reach outside its Stanza", () => {
  // Mary is Concept 2 of the first Stanza and again of the third, so a Concept that leaked would
  // light マリア twice over.
  const { aligned, stanzas } = lights("en", "ja", "Mary");

  assertEquals(aligned, ["マリア", "方"]);
  assertEquals(stanzas, [0, 0]);
});

Deno.test("a word with no Concepts highlights nothing in the follow column", () => {
  const fixture: PrayerSource = {
    id: "fixture",
    name: { en: "Fixture", es: "Fixture", ja: "Fixture", la: "Fixture" },
    stanzas: [{
      en: ["{Hail|1} {O|} {Mary|2}"],
      es: ["{Dios|1} {te|1} {salve|1} {María|2}"],
      ja: ["{アヴェ|1}{マリア|2}"],
      la: ["{Ave|1} {Maria|2}"],
    }],
  };

  const bare = parsePrayer(fixture);
  const unaligned = bare.phrases.en[0].words.findIndex((word) => word.text === "O");
  const highlight = highlightFor(bare, "en", "es", 0, [unaligned]);

  assertEquals(highlight.source, [{ phrase: 0, word: unaligned }]);
  assertEquals(highlight.aligned, []);
});

Deno.test("Japanese words are located by character range rather than by spaces", () => {
  const phrase = text.phrases.ja[1];

  assertEquals(phrase.text, "恵みに満ちた方");
  // A space-splitting parser would see this whole Phrase as one word.
  assertEquals(phrase.words.map((word) => word.text), ["恵み", "に", "満ちた", "方"]);

  const inside = phrase.text.indexOf("満ちた") + 1;
  assertEquals(wordsAt(phrase, inside).map((i) => phrase.words[i].text), ["満ちた"]);
  assertEquals(wordsAt(phrase, 0, 3).map((i) => phrase.words[i].text), ["恵み", "に"]);
});

Deno.test("Latin can be followed from English", () => {
  assertEquals(lights("en", "la", "Lord").aligned, ["Dominus"]);
});

Deno.test("choosing the same language in both columns still lights the aligned words", () => {
  assertEquals(lights("en", "en", "grace").aligned, ["of", "grace"]);
});
