import { assert, assertEquals } from "@std/assert";
import { hailMary } from "../prayers/hail_mary.ts";
import {
  highlightFor,
  type Lang,
  parsePrayer,
  voiceSpeaks,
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
  // Spanish greets with an idiom, "may God save thee", whose three words carry the greeting
  // together rather than any one of them carrying it.
  assertEquals(lights("en", "es", "Hail").aligned, ["Dios", "te", "salve"]);
});

Deno.test("a spoken word highlights aligned words on a different Phrase of the same Stanza", () => {
  // Japanese holds its verb to the end, so "pray" and 祈り sit two Phrases apart.
  const { ref, highlight } = lights("en", "ja", "pray");
  const elsewhere = highlight.aligned.filter((r) => r.phrase !== ref.phrase);

  assert(elsewhere.length > 0, "nothing lit on another Phrase of the Stanza");
  assertEquals(wordsOf("ja", elsewhere), ["祈り"]);
});

Deno.test("a Concept does not reach outside its Stanza", () => {
  // Mary is Concept 2 of the first Stanza and again of the third, so a Concept that leaked would
  // light the マリア of the third Stanza as well.
  const { aligned, stanzas } = lights("en", "ja", "Mary");

  assertEquals(aligned, ["マリア"]);
  assertEquals(stanzas, [0]);
});

Deno.test("a word with no Concepts highlights nothing in the follow column", () => {
  // 方 is an honorific noun rather than a name, and English, Spanish and Latin state no noun in
  // this Phrase at all, so it must light nothing rather than being tied to Mary.
  const honorific = find("ja", "方");
  const word = text.phrases.ja[honorific.phrase].words[honorific.word];
  const highlight = highlightFor(text, "ja", "en", honorific.phrase, [honorific.word]);

  assertEquals(word.concepts, []);
  assertEquals(highlight.source, [honorific]);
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

Deno.test("an honorific prefix carries its own meaning rather than the noun's", () => {
  // Japanese writes "thy womb" as one run of characters, but ご means the thy and 胎内 means only
  // the womb, so tapping "thy" must not light the noun.
  assertEquals(lights("ja", "en", "ご").aligned, ["thy"]);
  assertEquals(lights("ja", "en", "胎内").aligned, ["womb"]);
  assertEquals(lights("ja", "en", "の").aligned, ["of"]);
});

Deno.test("a word may carry two Concepts where the language genuinely fuses them", () => {
  // ventris is already genitive, so Latin cannot separate the "of" from the womb the way Japanese
  // separates its honorific.
  assertEquals(lights("la", "en", "ventris").aligned, ["of", "womb"]);
});

Deno.test("Latin can be followed from English", () => {
  assertEquals(lights("en", "la", "Lord").aligned, ["Dominus"]);
});

Deno.test("choosing the same language in both columns still lights the aligned words", () => {
  assertEquals(lights("es", "es", "Dios").aligned, ["Dios", "te", "salve"]);
});

Deno.test("a function word with no counterpart lights nothing", () => {
  // Japanese states no article and English marks no topic, so neither can be shown a partner.
  assertEquals(lights("en", "ja", "the").aligned, []);
  assertEquals(lights("ja", "en", "は").aligned, []);
});

Deno.test("a fused verb carries both the predicate and the copula", () => {
  assertEquals(lights("ja", "en", "祝福されています").aligned, ["blessed", "is"]);
});

Deno.test("a voice matches its language whatever region or separator the platform reports", () => {
  for (const tag of ["la", "la-VA", "LA_va", "la-Latn"]) assert(voiceSpeaks(tag, "la"), tag);
  for (const tag of ["en-US", "es_MX", "ja-JP"]) assert(voiceSpeaks(tag, tag.slice(0, 2) as Lang));
});

Deno.test("a voice does not match a language that only shares its first letters", () => {
  assert(!voiceSpeaks("lat", "la"));
  assert(!voiceSpeaks("lv-LV", "la"));
  assert(!voiceSpeaks("eng", "en"));
});
