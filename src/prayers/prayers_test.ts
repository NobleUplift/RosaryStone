import { assert, assertEquals } from "@std/assert";
import {
  highlightFor,
  type Lang,
  LANGS,
  parsePrayer,
  type PrayerSource,
  validatePrayer,
} from "../core/text.ts";
import { PRAYERS } from "./all.ts";
import { signOfTheCross } from "./sign_of_the_cross.ts";

for (const prayer of PRAYERS) {
  Deno.test(`the ${prayer.name.en} passes validation`, () => {
    const { errors, warnings } = validatePrayer(prayer);

    // A one-sided Concept can be a genuine gap, so it is surfaced without failing the run.
    for (const warning of warnings) console.warn(`warning: ${warning}`);
    assertEquals(errors, []);
  });
}

for (const prayer of PRAYERS.filter((p) => p.status === "text-only")) {
  Deno.test(`the text-only ${prayer.name.en} carries no word markup`, () => {
    // Plain strings, so no word boundary is guessed, least of all in Japanese.
    const text = parsePrayer(prayer);

    for (const lang of LANGS) {
      for (const phrase of text.phrases[lang]) assertEquals(phrase.words, []);
    }
  });
}

for (const prayer of PRAYERS.filter((p) => p.status === "aligned")) {
  Deno.test(`every kanji in the aligned ${prayer.name.en} has a reading`, () => {
    const bare = parsePrayer(prayer).phrases.ja.flatMap((phrase) =>
      phrase.words.flatMap((word) => word.runs)
    ).filter((run) => run.reading === undefined && /\p{Script=Han}/u.test(run.base));

    assertEquals(bare.map((run) => run.base), []);
  });
}

Deno.test("every Prayer ships aligned", () => {
  assertEquals(PRAYERS.filter((prayer) => prayer.status !== "aligned").map((p) => p.name.en), []);
});

/** No shipped Prayer is text-only any more, so the text-only path is covered by a fixture. */
function textOnlyFixture(): PrayerSource {
  return {
    ...fixture({ en: ["Amen."], es: ["Amén."], ja: ["アーメン。"], la: ["Amen."] }),
    status: "text-only",
  };
}

Deno.test("a parsed Prayer keeps its declared status", () => {
  assertEquals(parsePrayer(textOnlyFixture()).status, "text-only");
  assertEquals(parsePrayer(signOfTheCross).status, "aligned");
});

Deno.test("a text-only Prayer of plain Phrases passes validation and has no words", () => {
  const prayer = textOnlyFixture();

  assertEquals(validatePrayer(prayer).errors, []);
  for (const lang of LANGS) {
    for (const phrase of parsePrayer(prayer).phrases[lang]) assertEquals(phrase.words, []);
  }
});

Deno.test("every Prayer has a distinct id", () => {
  const ids = PRAYERS.map((prayer) => prayer.id);
  assertEquals(new Set(ids).size, ids.length);
});

for (const prayer of PRAYERS) {
  Deno.test(`the ${prayer.name.en}'s id is the Slug of its Latin name`, () => {
    const slug = prayer.name.la.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    assertEquals(prayer.id, slug);
  });
}

const CITED = { title: "Fixture", publisher: "Fixture", url: "https://example.com/" };

/** A one-Stanza aligned Prayer whose languages can be overridden one at a time. */
function fixture(overrides: Partial<Record<Lang, readonly string[]>>): PrayerSource {
  return {
    id: "fixture",
    name: { en: "Fixture", es: "Fixture", ja: "Fixture", la: "Fixture" },
    status: "aligned",
    sources: { en: CITED, es: CITED, ja: CITED, la: CITED },
    stanzas: [{
      en: ["{Amen|1}."],
      es: ["{Amén|1}."],
      ja: ["{アーメン|1}。"],
      la: ["{Amen|1}."],
      ...overrides,
    }],
  };
}

Deno.test("a language without a cited source fails validation", () => {
  const prayer = fixture({});
  const uncited = { ...prayer, sources: { ...prayer.sources, ja: { ...CITED, url: "" } } };

  assert(validatePrayer(uncited).errors.length > 0);
});

Deno.test("a language missing a Stanza fails validation", () => {
  assert(validatePrayer(fixture({ ja: [] })).errors.length > 0);
});

Deno.test("an aligned Prayer with an unmarked Phrase fails validation", () => {
  assert(validatePrayer(fixture({ la: ["Amen."] })).errors.length > 0);
});

Deno.test("a text-only Prayer carrying word markup fails validation", () => {
  assert(validatePrayer({ ...fixture({}), status: "text-only" }).errors.length > 0);
});

Deno.test("a gap left by a retired Concept passes validation", () => {
  // Removing a Concept must not force every later id in the Stanza to be renumbered.
  const report = validatePrayer(fixture({
    en: ["{Amen|1} {indeed|2} {truly|4}."],
    es: ["{Amén|1} {de verdad|2} {sí|4}."],
    ja: ["{アーメン|1}{本当に|2}{まことに|4}。"],
    la: ["{Amen|1} {vere|2} {sane|4}."],
  }));

  assertEquals(report.errors, []);
  assertEquals(report.warnings, []);
});

Deno.test("a malformed Concept or stray brace fails validation", () => {
  assert(validatePrayer(fixture({ en: ["{Amen|x}."] })).errors.length > 0);
  assert(validatePrayer(fixture({ en: ["{Amen|1}}."] })).errors.length > 0);
});

Deno.test("a Concept in only one language is a warning, not a failure", () => {
  const report = validatePrayer(fixture({ en: ["{Amen|1} {indeed|2}."] }));

  assertEquals(report.errors, []);
  assertEquals(report.warnings.length, 1);
});

Deno.test("Japanese の in the Sign of the Cross answers to all three English 'of's", () => {
  // Japanese lists the three Persons and attaches one の to the whole list.
  const text = parsePrayer(signOfTheCross);
  const phrase = text.phrases.ja[0];
  const no = phrase.words.findIndex((word) => word.text === "の");
  const lit = highlightFor(text, "ja", "en", 0, [no]).aligned
    .map((ref) => text.phrases.en[ref.phrase].words[ref.word].text);

  assertEquals(lit, ["of", "of", "of"]);
});
