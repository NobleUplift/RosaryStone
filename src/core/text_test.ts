import { assert, assertEquals } from "@std/assert";
import { hailMary } from "../prayers/hail_mary.ts";
import {
  estimatedCharIndex,
  highlightFor,
  type Lang,
  parsePhrase,
  parsePrayer,
  type Phrase,
  type PrayerSource,
  type Respeller,
  RESPELLERS,
  spokenPhrase,
  validatePrayer,
  voiceReads,
  voiceSpeaks,
  type Word,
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

/** The one word of a Phrase holding nothing but `markup`. */
function word(markup: string): Word {
  return parsePhrase(`{${markup}|1}`, 0, 0).words[0];
}

/** Each run of a word as `base` or `base[reading]`, so placement reads as the markup does. */
function runs(markup: string): string[] {
  return word(markup).runs.map((run) =>
    run.reading === undefined ? run.base : `${run.base}[${run.reading}]`
  );
}

Deno.test("a reading sits over the Han characters just before its bracket", () => {
  assertEquals(runs("恵[めぐ]み"), ["恵[めぐ]", "み"]);
});

Deno.test("a kana prefix stays outside the reading", () => {
  assertEquals(runs("ご胎内[たいない]"), ["ご", "胎内[たいない]"]);
  assertEquals(runs("お祈[いの]り"), ["お", "祈[いの]", "り"]);
});

Deno.test("after a non-Han character the run goes back to the word start or previous bracket", () => {
  assertEquals(runs("gratia[x]"), ["gratia[x]"]);
  assertEquals(runs("いのり[x]"), ["いのり[x]"]);
  assertEquals(runs("祝[しゅく]され[x]"), ["祝[しゅく]", "され[x]"]);
});

Deno.test("a run marker says where the run starts, and is neither shown nor spoken", () => {
  assertEquals(runs("ご｜胎内[たいない]"), ["ご", "胎内[たいない]"]);
  assertEquals(runs("お｜祈り[いのり]"), ["お", "祈り[いのり]"]);
  assertEquals(word("お｜祈り[いのり]").text, "お祈り");
});

Deno.test("one word can hold several annotated runs", () => {
  assertEquals(runs("祝[しゅく]福[ふく]されて"), ["祝[しゅく]", "福[ふく]", "されて"]);
});

Deno.test("a group reading spans every character of its run", () => {
  assertEquals(runs("御子[みこ]"), ["御子[みこ]"]);
});

Deno.test("a reading is shown and not spoken", () => {
  const phrase = parsePhrase("{恵[めぐ]み|1}{に|2}", 0, 0);

  assertEquals(phrase.text, "恵みに");
  assertEquals(phrase.words[0].text, "恵み");
  assertEquals(spokenPhrase(phrase, "ja", "ja-JP").text, "恵みに");
});

Deno.test("a pronunciation is spoken and not shown", () => {
  const phrase = parsePhrase("{Ave|1} {gratia<grazia>|2}.", 0, 0);

  assertEquals(phrase.text, "Ave gratia.");
  assertEquals(spokenPhrase(phrase, "la", "la").text, "Ave grazia.");
});

Deno.test("one run can carry both a reading and a pronunciation", () => {
  const phrase = parsePhrase("{今日[きょう]<こんにち>|1}", 0, 0);
  const [run] = phrase.words[0].runs;

  assertEquals(run.reading, "きょう");
  assertEquals(phrase.text, "今日");
  assertEquals(spokenPhrase(phrase, "ja", "ja-JP").text, "こんにち");
});

Deno.test("plain words parse as before, each one run", () => {
  const phrase = parsePhrase("{Hail|1} {Mary|2},", 0, 0);

  assertEquals(phrase.text, "Hail Mary,");
  assertEquals(phrase.words.map((w) => [w.text, w.start, w.end]), [["Hail", 0, 4], ["Mary", 5, 9]]);
  assertEquals(phrase.words[1].runs, [{ base: "Mary", pronunciations: [] }]);
  assertEquals(spokenPhrase(phrase, "en", "en-US"), {
    text: phrase.text,
    words: phrase.words.map(({ start, end }) => ({ start, end })),
  });
});

Deno.test("word offsets are in the shown text, with the markup removed", () => {
  const phrase = parsePhrase("{恵[めぐ]み|4}{に|4}{満[み]ちた|3}{方[かた]|2}", 0, 0);

  assertEquals(phrase.text, "恵みに満ちた方");
  assertEquals(phrase.words.map((w) => [w.start, w.end]), [[0, 2], [2, 3], [3, 6], [6, 7]]);
});

/** A word in the middle whose spoken form is longer or shorter than the one shown. */
function lengthened(pronunciation: string): Phrase {
  return parsePhrase(`{Ave|1} {gratia<${pronunciation}>|2} {plena|3}.`, 0, 0);
}

Deno.test("spoken offsets past a longer pronunciation still find the right word", () => {
  const phrase = lengthened("gratsiaaaaaaa");
  const spoken = spokenPhrase(phrase, "la", "la");
  const plena = spoken.text.indexOf("plena");

  assertEquals(wordsAt(spoken, plena, 5), [2]);
  assertEquals(wordsAt(spoken, plena - 3), [1]);
  // In the shown text the same offset lands past the end of the Phrase.
  assertEquals(wordsAt(phrase, plena, 5), []);
});

Deno.test("spoken offsets past a shorter pronunciation still find the right word", () => {
  const spoken = spokenPhrase(lengthened("g"), "la", "la");

  assertEquals(spoken.text, "Ave g plena.");
  assertEquals(wordsAt(spoken, spoken.text.indexOf("plena")), [2]);
  assertEquals(wordsAt(spoken, 4, 1), [1]);
});

Deno.test("the estimate paces the spoken text, not the shown one", () => {
  // Long enough that "plena" is reached later than its shown offset would suggest.
  const spoken = spokenPhrase(lengthened("g".repeat(40)), "la", "la");
  const at = estimatedCharIndex(spoken, "la", 1, 2000);

  assertEquals(wordsAt(spoken, at), [1]);
  assertEquals(wordsAt(spoken, estimatedCharIndex(spoken, "la", 1, 5000)), [2]);
});

const UPPER: Respeller = (base) => base.toUpperCase();

/** Pronunciations for every voice, for Italian voices, and a Latin respeller for Italian voices. */
const sample = parsePhrase("{coeli<it:celi><cheli>|1} {gratia<it:grazia>|2} {Ave|3}", 0, 0);
const respellers = { la: { it: UPPER } };

Deno.test("a pronunciation for the voice's language is spoken first", () => {
  assertEquals(spokenPhrase(sample, "la", "it-IT", respellers).text, "celi grazia AVE");
});

Deno.test("a pronunciation for every voice comes before respelling", () => {
  assertEquals(spokenPhrase(sample, "la", "la", respellers).text, "cheli gratia Ave");
});

Deno.test("a tagged pronunciation applies only to voices of its language", () => {
  assertEquals(spokenPhrase(sample, "la", "es-ES", respellers).text, "cheli gratia Ave");
  assertEquals(spokenPhrase(sample, "la", "IT_it", respellers).text, "celi grazia AVE");
});

Deno.test("a registered respeller rewrites the base text for its voice language only", () => {
  const plain = parsePhrase("{Ave|1} {Maria|2}", 0, 0);

  assertEquals(spokenPhrase(plain, "la", "it-IT", respellers).text, "AVE MARIA");
  assertEquals(spokenPhrase(plain, "es", "it-IT", respellers).text, "Ave Maria");
  assertEquals(spokenPhrase(plain, "la", "la", respellers).text, "Ave Maria");
});

Deno.test("nothing is respelled when no respeller is registered", () => {
  assertEquals(spokenPhrase(sample, "la", "it-IT", {}).text, "celi grazia Ave");
});

Deno.test("Latin is respelled for Italian voices only", () => {
  assertEquals(Object.keys(RESPELLERS), ["la"]);
  assertEquals(Object.keys(RESPELLERS.la ?? {}), ["it"]);
});

Deno.test("an Italian voice can read Latin, though it does not speak it", () => {
  assert(voiceReads("it-IT", "la"));
  assert(!voiceSpeaks("it-IT", "la"));
  assert(voiceReads("la", "la"));
  assert(!voiceReads("it-IT", "es"));
});

const CITED = { title: "Fixture", publisher: "Fixture", url: "https://example.com/" };

/** The errors in a one-Stanza aligned Prayer whose English is `en`. */
function errorsOf(en: string): readonly string[] {
  const prayer: PrayerSource = {
    id: "fixture",
    name: { en: "Fixture", es: "Fixture", ja: "Fixture", la: "Fixture" },
    status: "aligned",
    sources: { en: CITED, es: CITED, ja: CITED, la: CITED },
    stanzas: [{ en: [en], es: ["{Amén|1}."], ja: ["{アーメン|1}。"], la: ["{Amen|1}."] }],
  };

  return validatePrayer(prayer).errors;
}

Deno.test("well-formed readings, pronunciations and markers pass validation", () => {
  for (
    const markup of [
      "{恵[めぐ]み|1}",
      "{ご｜胎内[たいない]|1}",
      "{gratia<grazia><it:grazia>|1}",
      "{今日[きょう]<こんにち>|1}",
    ]
  ) {
    assertEquals(errorsOf(markup), [], markup);
  }
});

Deno.test("malformed readings and pronunciations fail validation", () => {
  for (
    const markup of [
      "{恵[]み|1}",
      "{gratia<>|1}",
      "{gratia<it:>|1}",
      "{恵[めぐみ|1}",
      "{gratia<grazia|1}",
      "{恵めぐ]み|1}",
      "{gratia>|1}",
      "{[めぐ]み|1}",
      "{<grazia>|1}",
      "{恵[めぐ]｜[x]|1}",
      "{gratia<IT:grazia>|1}",
      "{gratia<i-t:grazia>|1}",
      "{お｜祈り|1}",
      "{お｜祈｜り[x]|1}",
      "{Amen|1} [x].",
      "{Amen|1} <x>.",
      "{Amen|1}｜.",
      "{恵[め][ぐ]み|1}",
    ]
  ) {
    assert(errorsOf(markup).length > 0, markup);
  }
});
