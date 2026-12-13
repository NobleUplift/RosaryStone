/**
 * The text core: parsing word markup, and resolving which words highlight. Everything here is
 * pure, which is what makes it the app's one test seam. Nothing in this module may reach for the
 * DOM, speech or the clock.
 */

export type Lang = "en" | "es" | "ja" | "la";

export const LANGS: readonly Lang[] = ["en", "es", "ja", "la"];

export const LANG_NAMES: Readonly<Record<Lang, string>> = {
  en: "English",
  es: "Español",
  ja: "日本語",
  la: "Latina",
};

/**
 * Whether a voice's BCP 47 tag, as the platform reports it, speaks `lang`. Only the primary subtag
 * counts, so a regional voice such as `la-VA` or `es-MX` matches, and some platforms separate the
 * subtags with an underscore.
 */
export function voiceSpeaks(tag: string, lang: Lang): boolean {
  return tag.toLowerCase().split(/[-_]/)[0] === lang;
}

/** Whether a Prayer's words are annotated with Concepts, and so whether it can be played. */
export type PrayerStatus = "aligned" | "text-only";

/** Where one language's text of a Prayer was taken from, so it can be checked. */
export interface Citation {
  readonly title: string;
  readonly publisher: string;
  readonly url: string;
  /** Where in the source the Prayer sits, or how the text departs from it. */
  readonly note?: string;
}

/**
 * A Prayer as it is written: one entry per Stanza, each holding every language's Phrases as
 * markup. Stanza-major because Concept ids are scoped to a Stanza, so annotating one means
 * reading all four languages of it at once.
 */
export interface PrayerSource {
  readonly id: string;
  readonly name: Readonly<Record<Lang, string>>;
  /**
   * Declared rather than inferred from the markup, so that annotating one Stanza of an unaligned
   * Prayer cannot silently make it look ready.
   */
  readonly status: PrayerStatus;
  readonly sources: Readonly<Record<Lang, Citation>>;
  readonly stanzas: readonly Readonly<Record<Lang, readonly string[]>>[];
}

export interface Word {
  readonly text: string;
  readonly concepts: readonly number[];
  /** Character offsets into the Phrase's text, which is how a word with no spaces is located. */
  readonly start: number;
  readonly end: number;
}

export interface Phrase {
  /** The Phrase as read, with the markup removed. */
  readonly text: string;
  readonly words: readonly Word[];
  readonly stanza: number;
  /** Position within the Stanza. */
  readonly index: number;
}

export interface PrayerText {
  readonly id: string;
  readonly name: Readonly<Record<Lang, string>>;
  readonly status: PrayerStatus;
  readonly sources: Readonly<Record<Lang, Citation>>;
  readonly stanzaCount: number;
  readonly phrases: Readonly<Record<Lang, readonly Phrase[]>>;
}

/** Where a word sits: its Phrase's position in one language, and its own within that Phrase. */
export interface WordRef {
  readonly phrase: number;
  readonly word: number;
}

export interface Highlight {
  /** The words in the language the position came from. */
  readonly source: readonly WordRef[];
  /** The words aligned with them in the other language. Empty when nothing corresponds. */
  readonly aligned: readonly WordRef[];
}

const MARKUP = /\{([^|}]+)\|([^}]*)\}/g;

function parseConcepts(source: string): readonly number[] {
  const concepts: number[] = [];

  for (const part of source.split(",")) {
    const id = Number(part.trim());
    // An empty or malformed id is dropped rather than becoming concept 0, which would align the
    // word with every other mistake in the Stanza.
    if (part.trim() !== "" && Number.isInteger(id)) concepts.push(id);
  }

  return concepts;
}

/** Parses one Phrase of `{word|concepts}` markup into its text and the words located within it. */
export function parsePhrase(source: string, stanza: number, index: number): Phrase {
  const words: Word[] = [];
  let text = "";
  let last = 0;

  for (const match of source.matchAll(MARKUP)) {
    text += source.slice(last, match.index);

    const word = match[1];
    words.push({
      text: word,
      concepts: parseConcepts(match[2]),
      start: text.length,
      end: text.length + word.length,
    });

    text += word;
    last = match.index + match[0].length;
  }

  return { text: text + source.slice(last), words, stanza, index };
}

export function parsePrayer(source: PrayerSource): PrayerText {
  const phrases = {} as Record<Lang, readonly Phrase[]>;

  for (const lang of LANGS) {
    phrases[lang] = source.stanzas.flatMap((stanza, s) =>
      stanza[lang].map((phrase, i) => parsePhrase(phrase, s, i))
    );
  }

  return {
    id: source.id,
    name: source.name,
    status: source.status,
    sources: source.sources,
    stanzaCount: source.stanzas.length,
    phrases,
  };
}

export interface PrayerReport {
  /** Mistakes in the data that would make the Prayer render or align wrongly. */
  readonly errors: readonly string[];
  /** Things that are probably mistakes but could be genuine, such as a one-sided Concept. */
  readonly warnings: readonly string[];
}

const STRAY_MARKUP = /[{}|]/;

/** Checks a Prayer's data for the mistakes that hand annotation makes easy. */
export function validatePrayer(source: PrayerSource): PrayerReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (source.stanzas.length === 0) errors.push(`${source.id} has no Stanzas`);

  for (const lang of LANGS) {
    const cited = source.sources?.[lang];
    if (cited === undefined || cited.title.trim() === "" || !cited.url.startsWith("https://")) {
      errors.push(`${source.id} has no ${lang} source with a title and an https link`);
    }
  }

  source.stanzas.forEach((stanza, s) => {
    const where = `${source.id} Stanza ${s + 1}`;
    const langsOf = new Map<number, Set<Lang>>();

    for (const lang of LANGS) {
      const phrases = stanza[lang] ?? [];

      // The data is Stanza-major, so a language missing a Stanza shows up as an empty one.
      if (phrases.length === 0) errors.push(`${where} has no ${lang} Phrases`);

      phrases.forEach((markup, p) => {
        const at = `${where}, ${lang} Phrase ${p + 1}`;
        const matches = [...markup.matchAll(MARKUP)];

        if (source.status === "aligned" && matches.length === 0) {
          errors.push(`${at} is aligned but carries no word markup`);
        }
        if (source.status === "text-only" && matches.length > 0) {
          errors.push(`${at} is text-only but carries word markup`);
        }
        if (STRAY_MARKUP.test(markup.replaceAll(MARKUP, ""))) {
          errors.push(`${at} has unbalanced markup`);
        }

        for (const match of matches) {
          for (const part of match[2].split(",")) {
            if (part.trim() === "") continue;

            const id = Number(part.trim());
            if (!Number.isInteger(id) || id < 1) {
              errors.push(`${at} gives "${match[1]}" the malformed Concept "${part}"`);
              continue;
            }

            if (!langsOf.has(id)) langsOf.set(id, new Set());
            langsOf.get(id)?.add(lang);
          }
        }
      });
    }

    // Ids restart at 1 in every Stanza, so a gap usually means numbering carried over from another
    // Stanza, and the Concept would then stand for something different here.
    const ids = [...langsOf.keys()].sort((a, b) => a - b);
    const missing = ids.length === 0 ? [] : Array.from({ length: ids.at(-1) ?? 0 }, (_, i) => i + 1)
      .filter((id) => !langsOf.has(id));

    if (missing.length > 0) {
      errors.push(`${where} skips Concepts ${missing.join(", ")}; ids restart at 1 in each Stanza`);
    }

    for (const id of ids) {
      const langs = [...langsOf.get(id) ?? []];
      if (langs.length === 1) {
        warnings.push(`${where}: Concept ${id} appears only in ${langs[0]}, so it aligns nothing`);
      }
    }
  });

  return { errors, warnings };
}

/** The positions of one Stanza's Phrases in a language, in order. */
export function phrasesOfStanza(
  text: PrayerText,
  lang: Lang,
  stanza: number,
): readonly number[] {
  const positions: number[] = [];

  text.phrases[lang].forEach((phrase, i) => {
    if (phrase.stanza === stanza) positions.push(i);
  });

  return positions;
}

/**
 * The words of a Phrase covered by a character range. Speech reports where it is by character
 * offset, and Japanese has no spaces to split on, so the range is the only thing that locates a
 * word in either case.
 */
export function wordsAt(
  phrase: Phrase,
  charIndex: number,
  charLength = 0,
): readonly number[] {
  const covered: number[] = [];

  if (charLength > 0) {
    phrase.words.forEach((word, i) => {
      if (word.start < charIndex + charLength && word.end > charIndex) covered.push(i);
    });
  }

  if (covered.length > 0) return covered;

  // A zero-length position, or one that lands on a space or punctuation, falls to the word it sits
  // inside and then to the next one along.
  const inside = phrase.words.findIndex((word) => word.start <= charIndex && charIndex < word.end);
  if (inside >= 0) return [inside];

  const next = phrase.words.findIndex((word) => word.start >= charIndex);

  return next >= 0 ? [next] : [];
}

/** Rough characters per second at rate 1. Japanese packs a syllable or more into each character. */
const CHARS_PER_SECOND: Readonly<Record<Lang, number>> = {
  en: 14,
  es: 15,
  ja: 7,
  la: 14,
};

const PAUSE = /[,.;:!?、。，！？]/;

/** How many extra characters' worth of time a voice spends breathing at punctuation. */
const PAUSE_WEIGHT = 4;

/**
 * Where a voice speaking `phrase` is likely to be after `elapsedMs`, for devices that never report
 * it. Returns the character index a word event would have carried: the start of the last word
 * reached, so a word stays lit through the pause after it rather than the next one lighting early.
 */
export function estimatedCharIndex(
  phrase: Phrase,
  lang: Lang,
  rate: number,
  elapsedMs: number,
): number {
  const reached = (elapsedMs / 1000) * CHARS_PER_SECOND[lang] * rate;
  let at = phrase.words[0]?.start ?? 0;
  let spent = 0;
  let char = 0;

  for (const word of phrase.words) {
    for (; char < word.start; char++) {
      spent += PAUSE.test(phrase.text[char]) ? 1 + PAUSE_WEIGHT : 1;
    }

    if (spent > reached) break;
    at = word.start;
  }

  return at;
}

/**
 * The words to light when the given words of `from` are being said or tapped: those words, and
 * every word of `to` in the same Stanza that shares a Concept with them. Concepts are scoped to a
 * Stanza, so alignment reaches across the Phrases of one Stanza and no further.
 */
export function highlightFor(
  text: PrayerText,
  from: Lang,
  to: Lang,
  phrase: number,
  words: readonly number[],
): Highlight {
  const source = text.phrases[from][phrase];
  if (source === undefined) return { source: [], aligned: [] };

  const concepts = new Set<number>();
  const sourceRefs: WordRef[] = [];

  for (const word of words) {
    if (source.words[word] === undefined) continue;
    sourceRefs.push({ phrase, word });
    for (const concept of source.words[word].concepts) concepts.add(concept);
  }

  const aligned: WordRef[] = [];

  if (concepts.size > 0) {
    text.phrases[to].forEach((candidate, p) => {
      if (candidate.stanza !== source.stanza) return;

      candidate.words.forEach((word, w) => {
        if (word.concepts.some((concept) => concepts.has(concept))) {
          aligned.push({ phrase: p, word: w });
        }
      });
    });
  }

  return { source: sourceRefs, aligned };
}
