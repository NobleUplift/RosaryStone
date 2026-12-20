/**
 * The interlinear view: two columns, Stanza-aligned, and the highlight. It renders the words it is
 * given and decides nothing, so every question about which words light up stays in the text core.
 */

import {
  type Citation,
  type Highlight,
  type Lang,
  LANG_NAMES,
  type Phrase,
  phrasesOfStanza,
  type PrayerText,
  type Run,
  type WordRef,
} from "../core/text.ts";

export type Column = "spoken" | "follow";

export interface WordTarget {
  readonly column: Column;
  readonly ref: WordRef;
}

const PREFIX: Readonly<Record<Column, string>> = { spoken: "s", follow: "f" };

function wordId(column: Column, ref: WordRef): string {
  return `${PREFIX[column]}${ref.phrase}-${ref.word}`;
}

/** A Run's base text, with its reading above it as ruby. Pronunciations are never shown. */
function renderRun(run: Run): Node {
  if (run.reading === undefined) return document.createTextNode(run.base);

  const ruby = document.createElement("ruby");
  const reading = document.createElement("rt");
  reading.textContent = run.reading;
  ruby.append(run.base, reading);

  return ruby;
}

/** The words of one Phrase, as highlightable spans with the plain text left between them. */
function renderPhrase(
  column: Column,
  phrase: Phrase,
  at: number,
  newStanza: boolean,
  playable: boolean,
): HTMLElement {
  const element = document.createElement("p");
  element.className = newStanza ? "phrase phrase-stanza" : "phrase";
  element.dataset.column = column;
  element.dataset.phrase = String(at);

  // A spoken Phrase is spoken alone when tapped, so it is reachable from the keyboard as well.
  if (column === "spoken" && playable) {
    element.tabIndex = 0;
    element.setAttribute("role", "button");
  }

  let cursor = 0;

  phrase.words.forEach((word, index) => {
    if (word.start > cursor) {
      element.append(phrase.text.slice(cursor, word.start));
    }

    const span = document.createElement("span");
    span.className = "word";
    span.id = wordId(column, { phrase: at, word: index });
    span.dataset.column = column;
    span.dataset.phrase = String(at);
    span.dataset.word = String(index);
    span.append(...word.runs.map(renderRun));
    element.append(span);

    cursor = word.end;
  });

  if (cursor < phrase.text.length) {
    element.append(phrase.text.slice(cursor));
  }

  return element;
}

/** An empty row, so the Stanza after it starts level with its counterpart in the other column. */
function renderPad(newStanza: boolean): HTMLElement {
  const element = document.createElement("p");
  element.className = newStanza ? "phrase phrase-pad phrase-stanza" : "phrase phrase-pad";
  element.setAttribute("aria-hidden", "true");

  return element;
}

function renderColumn(
  text: PrayerText,
  column: Column,
  lang: Lang,
  rowsPerStanza: readonly number[],
  totalRows: number,
): HTMLElement {
  const playable = text.status === "aligned";
  const element = document.createElement("div");
  element.className = playable ? `col col-${column}` : `col col-${column} col-text-only`;
  element.lang = lang;
  element.style.gridRow = `1 / span ${totalRows}`;

  const heading = document.createElement("h2");
  heading.className = "col-name";
  heading.textContent = LANG_NAMES[lang];
  element.append(heading);

  rowsPerStanza.forEach((rows, stanza) => {
    const positions = phrasesOfStanza(text, lang, stanza);

    for (let row = 0; row < rows; row++) {
      const newStanza = row === 0 && stanza > 0;
      const at = positions[row];

      element.append(
        at === undefined
          ? renderPad(newStanza)
          : renderPhrase(column, text.phrases[lang][at], at, newStanza, playable),
      );
    }
  });

  return element;
}

/** The source of one column's text, set beneath it. */
function renderCitation(column: Column, citation: Citation, row: number): HTMLElement {
  const element = document.createElement("p");
  element.className = `source source-${column}`;
  element.style.gridRow = String(row);

  element.append("Source: ", sourceLink(citation), `, ${citation.publisher}.`);
  if (citation.note !== undefined) element.append(` ${citation.note}`);

  const accents = citation.accents;
  if (accents !== undefined) {
    element.append(" Accents: ", sourceLink(accents), `, ${accents.publisher}.`);
  }

  return element;
}

function sourceLink(source: { readonly title: string; readonly url: string }): HTMLElement {
  const link = document.createElement("a");
  link.href = source.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = source.title;

  return link;
}

/**
 * Draws the Prayer in two columns. Each Stanza begins on the same row in both, which is what the
 * subgrid is for: the columns share the outer grid's rows rather than each counting its own.
 */
export function renderColumns(
  root: HTMLElement,
  text: PrayerText,
  spoken: Lang,
  follow: Lang,
): void {
  const rowsPerStanza: number[] = [];

  for (let stanza = 0; stanza < text.stanzaCount; stanza++) {
    rowsPerStanza.push(Math.max(
      phrasesOfStanza(text, spoken, stanza).length,
      phrasesOfStanza(text, follow, stanza).length,
    ));
  }

  // One row per Phrase, plus the row the language names sit on.
  const totalRows = rowsPerStanza.reduce((sum, rows) => sum + rows, 0) + 1;

  // The citations take one more row beneath the columns.
  root.style.gridTemplateRows = `repeat(${totalRows + 1}, auto)`;
  root.replaceChildren(
    renderColumn(text, "spoken", spoken, rowsPerStanza, totalRows),
    renderColumn(text, "follow", follow, rowsPerStanza, totalRows),
    renderCitation("spoken", text.sources[spoken], totalRows + 1),
    renderCitation("follow", text.sources[follow], totalRows + 1),
  );
}

export function clearHighlight(root: HTMLElement): void {
  for (const lit of root.querySelectorAll(".word.lit")) {
    lit.classList.remove("lit");
  }
}

/** Lights exactly the given words, and nothing else. */
export function applyHighlight(root: HTMLElement, lit: readonly WordTarget[]): void {
  clearHighlight(root);

  for (const { column, ref } of lit) {
    root.querySelector(`#${wordId(column, ref)}`)?.classList.add("lit");
  }
}

/** Pairs a Highlight with the columns its two halves belong to. */
export function litWords(tapped: Column, highlight: Highlight): WordTarget[] {
  const other: Column = tapped === "spoken" ? "follow" : "spoken";

  return [
    ...highlight.source.map((ref) => ({ column: tapped, ref })),
    ...highlight.aligned.map((ref) => ({ column: other, ref })),
  ];
}

/** The word a tap landed on, if it landed on one. */
export function wordTargetFrom(target: EventTarget | null): WordTarget | undefined {
  if (!(target instanceof Element)) return undefined;

  const word = target.closest<HTMLElement>(".word");
  if (word === null) return undefined;

  const { column, phrase, word: index } = word.dataset;
  if (column === undefined || phrase === undefined || index === undefined) return undefined;

  return {
    column: column === "follow" ? "follow" : "spoken",
    ref: { phrase: Number(phrase), word: Number(index) },
  };
}

/** The spoken Phrase a tap or key press landed in, if it landed in one. */
export function spokenPhraseFrom(target: EventTarget | null): number | undefined {
  if (!(target instanceof Element)) return undefined;

  const phrase = target.closest<HTMLElement>(".phrase[data-column='spoken']");
  if (phrase?.dataset.phrase === undefined) return undefined;

  return Number(phrase.dataset.phrase);
}

/** Scrolls a spoken Phrase into view if it is not already. */
export function revealPhrase(root: HTMLElement, phrase: number): void {
  root.querySelector(`.phrase[data-column='spoken'][data-phrase='${phrase}']`)
    ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
