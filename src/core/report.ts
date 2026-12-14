/**
 * What the diagnostics panel records and how its report reads. Pure, like the rest of the core:
 * the speech adapter emits traces, and this turns them into log lines and a plain-text report that
 * can be pasted anywhere.
 */

/** A voice exactly as the device reports it, whatever its language. */
export interface ReportedVoice {
  readonly name: string;
  readonly lang: string;
  /** On-device rather than online. */
  readonly local: boolean;
  /** The platform's own default voice. */
  readonly isDefault: boolean;
}

/**
 * One thing the speech adapter saw. A `boundary` is a word position the device reported itself;
 * `estimating` marks the moment an utterance switched to estimated timing because none arrived.
 */
export type Trace =
  | {
    readonly kind: "queued";
    readonly text: string;
    readonly lang: string;
    readonly voice: string | undefined;
    readonly rate: number;
  }
  | { readonly kind: "start" }
  | {
    readonly kind: "boundary";
    readonly name: string;
    readonly charIndex: number;
    readonly charLength: number | undefined;
    /**
     * Time since the utterance started, exactly as the device reports it: seconds by the spec, but
     * milliseconds in Chrome, so it is logged without a unit.
     */
    readonly elapsed: number;
  }
  | { readonly kind: "estimating"; readonly afterMs: number }
  | { readonly kind: "end" }
  | { readonly kind: "error"; readonly error: string }
  | { readonly kind: "cancel" }
  | { readonly kind: "note"; readonly message: string };

/** One recorded trace and when it happened, in milliseconds since the page loaded. */
export interface LogEntry {
  readonly at: number;
  readonly trace: Trace;
}

/** Running counts, so a report says at a glance which kind of timing the device used. */
export interface Tally {
  readonly utterances: number;
  readonly wordEvents: number;
  readonly sentenceEvents: number;
  readonly estimated: number;
  readonly errors: number;
}

export const EMPTY_TALLY: Tally = {
  utterances: 0,
  wordEvents: 0,
  sentenceEvents: 0,
  estimated: 0,
  errors: 0,
};

export interface ReportInput {
  readonly userAgent: string;
  readonly speechSupported: boolean;
  readonly settings: object;
  readonly voices: readonly ReportedVoice[];
  readonly tally: Tally;
  readonly log: readonly LogEntry[];
  /** How many of the oldest entries were dropped to keep the log bounded. */
  readonly dropped: number;
}

const PHRASE_CHARS = 40;

/** What browsers report for an utterance cut short by Stop or by the next Phrase: not a fault. */
const CANCELLED: ReadonlySet<string> = new Set(["interrupted", "canceled"]);

function clip(text: string): string {
  return text.length > PHRASE_CHARS ? `${text.slice(0, PHRASE_CHARS - 1)}…` : text;
}

export function voiceKind(voice: ReportedVoice): string {
  return voice.local ? "on device" : "online";
}

export function tallyWith(tally: Tally, trace: Trace): Tally {
  switch (trace.kind) {
    case "queued":
      return { ...tally, utterances: tally.utterances + 1 };
    case "boundary":
      return trace.name === "sentence"
        ? { ...tally, sentenceEvents: tally.sentenceEvents + 1 }
        : { ...tally, wordEvents: tally.wordEvents + 1 };
    case "estimating":
      return { ...tally, estimated: tally.estimated + 1 };
    case "error":
      return CANCELLED.has(trace.error) ? tally : { ...tally, errors: tally.errors + 1 };
    default:
      return tally;
  }
}

/** One line of the event log. */
export function logLine({ at, trace }: LogEntry): string {
  const time = `${(at / 1000).toFixed(2).padStart(8)}s`;

  switch (trace.kind) {
    case "queued":
      return `${time}  queued "${clip(trace.text)}" lang=${trace.lang} voice=${
        trace.voice ?? "(platform default)"
      } rate=${trace.rate}`;
    case "start":
      return `${time}  ▶ start`;
    case "boundary":
      return `${time}    boundary ${trace.name || "(no name)"} char=${trace.charIndex} len=${
        trace.charLength ?? "(none)"
      } elapsed=${trace.elapsed.toFixed(2)}`;
    case "estimating":
      return `${time}    no word events after ${trace.afterMs} ms: estimating`;
    case "end":
      return `${time}  ■ end`;
    case "error":
      return `${time}  ✖ error: ${trace.error || "(no reason given)"}`;
    case "cancel":
      return `${time}  cancelled`;
    case "note":
      return `${time}  · ${trace.message}`;
  }
}

/**
 * The highlighting this device has actually used: what a tester needs to know first, and what the
 * raw counts make easy to misread.
 */
export function timingSummary(tally: Tally): string {
  if (tally.utterances === 0) return "nothing spoken yet";
  if (tally.wordEvents > 0 && tally.estimated === 0) return "device-reported";
  if (tally.wordEvents === 0 && tally.estimated > 0) return "estimated";
  if (tally.wordEvents === 0) return "none yet";
  return "mixed";
}

/** The whole report as plain text, for pasting into a message from a device without a debugger. */
export function reportText(input: ReportInput): string {
  const { tally } = input;
  const voices = input.voices.length === 0
    ? ["  (none reported)"]
    : input.voices.map((v) =>
      `  ${v.name} | ${v.lang} | ${voiceKind(v)}${v.isDefault ? " | default" : ""}`
    );
  const lines = input.log.map(logLine);
  if (input.dropped > 0) lines.unshift(`  (${input.dropped} earlier entries dropped)`);

  return [
    "Rosary Stone diagnostics",
    `UA: ${input.userAgent}`,
    `Speech synthesis: ${input.speechSupported ? "available" : "not available"}`,
    `Settings: ${JSON.stringify(input.settings)}`,
    "",
    `Timing: ${timingSummary(tally)}`,
    `Utterances ${tally.utterances}, word events ${tally.wordEvents}, sentence events ${tally.sentenceEvents}, estimated ${tally.estimated}, errors ${tally.errors}`,
    "",
    `Voices (${input.voices.length}):`,
    ...voices,
    "",
    "Log:",
    ...(lines.length === 0 ? ["  (empty)"] : lines),
    "",
  ].join("\n");
}
