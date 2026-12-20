/**
 * The speech adapter: the only code that touches `speechSynthesis`. Everything it knows is about
 * sequencing against a browser API whose quirks differ by platform, so it decides nothing about
 * which words light up. It reports positions as word indices of the Phrase, located through the
 * text core. On a device that never reports where the voice is, it estimates the position instead,
 * and reports it exactly the same way, so nothing that highlights can tell the two apart. Only the
 * diagnostics trace says which it was.
 */

import type { ReportedVoice, Trace } from "../core/report.ts";
import {
  estimatedCharIndex,
  type Lang,
  type Phrase,
  spokenPhrase,
  voiceReads,
  voiceSpeaks,
  wordsAt,
} from "../core/text.ts";
import { languageName, voicesReading } from "../core/voice.ts";

export interface Voice {
  readonly name: string;
  readonly lang: string;
  /** On-device rather than online. */
  readonly local: boolean;
  /** The platform's own default for this language. */
  readonly isDefault: boolean;
  /**
   * The voice's own language, in English, when it reads the text through a respeller rather than
   * speaking the text's language, such as Italian for Latin.
   */
  readonly respelledAs?: string;
}

export interface SpeakOptions {
  readonly lang: Lang;
  /** A voice name from `voicesFor`. Missing or unknown falls back to the platform's choice. */
  readonly voice?: string;
  readonly rate: number;
}

/**
 * How a call to `speak` finished. A failure carries the browser's own reason, which is empty when
 * it gives none.
 */
export type Outcome = "ended" | "stopped" | { readonly failed: string };

/** Used when no voice is chosen, so the platform still picks one in the right language. */
const LOCALES: Readonly<Record<Lang, string>> = {
  en: "en-US",
  es: "es-ES",
  ja: "ja-JP",
  la: "la",
};

/** Firefox fails an utterance spoken straight after `cancel()`, so speaking waits this long. */
const AFTER_CANCEL_MS = 150;

/** Chrome stops firing events for an utterance once it is collected, so recent ones are held. */
const HELD = 8;

/** How long a voice may speak without reporting a word before its position is estimated. */
const NO_WORDS_MS = 700;

const synth: SpeechSynthesis | undefined = globalThis.speechSynthesis;

const held: SpeechSynthesisUtterance[] = [];
let run = 0;
let cancelledAt = -Infinity;
let settle: ((outcome: Outcome) => void) | undefined;
let tracer: ((trace: Trace) => void) | undefined;

function trace(event: Trace): void {
  tracer?.(event);
}

/** Receives every speech event, for diagnostics. One listener; a later call replaces it. */
export function onTrace(listener: (trace: Trace) => void): void {
  tracer = listener;
}

function reads(voice: SpeechSynthesisVoice, lang: Lang): boolean {
  return voiceReads(voice.lang, lang);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Whether this browser can speak at all. */
export function speechSupported(): boolean {
  return synth !== undefined;
}

/** Whether the platform has listed its voices yet, for any language. */
export function voicesListed(): boolean {
  return synth !== undefined && synth.getVoices().length > 0;
}

export function voicesFor(lang: Lang): readonly Voice[] {
  if (synth === undefined) return [];

  return voicesReading(synth.getVoices(), lang).map((voice) => {
    const listed = {
      name: voice.name,
      lang: voice.lang,
      local: voice.localService,
      isDefault: voice.default,
    };

    return voiceSpeaks(voice.lang, lang)
      ? listed
      : { ...listed, respelledAs: languageName(voice.lang) };
  });
}

/** Every voice the device reports, in any language, as it reports it. */
export function allVoices(): readonly ReportedVoice[] {
  if (synth === undefined) return [];

  return synth.getVoices().map((voice) => ({
    name: voice.name,
    lang: voice.lang,
    local: voice.localService,
    isDefault: voice.default,
  }));
}

/** Voices arrive late on most platforms, and some never announce them at all. */
export function onVoicesChanged(listener: () => void): void {
  synth?.addEventListener("voiceschanged", listener);
}

/** Ends whatever is being spoken at once. A pending `speak` resolves as stopped. */
export function stop(): void {
  run++;

  if (synth !== undefined && (synth.speaking || synth.pending)) {
    synth.cancel();
    cancelledAt = performance.now();
    trace({ kind: "cancel" });
  }

  settle?.("stopped");
  settle = undefined;
}

/**
 * Speaks one Phrase as one utterance, interrupting anything already speaking, and calls `onWord`
 * with the words being said as the voice reaches them.
 */
export async function speak(
  phrase: Phrase,
  options: SpeakOptions,
  onWord: (words: readonly number[]) => void,
): Promise<Outcome> {
  if (synth === undefined) return { failed: "" };

  stop();
  const mine = run;

  const wait = cancelledAt + AFTER_CANCEL_MS - performance.now();
  if (wait > 0) await delay(wait);
  if (mine !== run) return "stopped";

  return new Promise((resolve) => {
    const voice = synth.getVoices().find((v) => v.name === options.voice && reads(v, options.lang));
    // Word positions arrive as offsets into this text, not the Phrase as shown.
    const spoken = spokenPhrase(phrase, options.lang, voice?.lang ?? LOCALES[options.lang]);
    const utterance = new SpeechSynthesisUtterance(spoken.text);

    if (voice === undefined) {
      utterance.lang = LOCALES[options.lang];
    } else {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    utterance.rate = options.rate;

    held.push(utterance);
    if (held.length > HELD) held.shift();

    let reported = false;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    let frame: number | undefined;

    const quiet = () => {
      clearTimeout(fallback);
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
    };

    const finish = (outcome: Outcome) => {
      quiet();
      if (settle === finish) settle = undefined;
      resolve(outcome);
    };
    settle = finish;

    const estimate = (startedAt: number) => {
      let last = "";

      const tick = () => {
        if (mine !== run) return quiet();

        const elapsed = performance.now() - startedAt;
        const at = estimatedCharIndex(spoken, options.lang, options.rate, elapsed);
        const words = wordsAt(spoken, at);
        const key = words.join();

        if (words.length > 0 && key !== last) {
          last = key;
          onWord(words);
        }

        frame = requestAnimationFrame(tick);
      };

      tick();
    };

    utterance.onstart = () => {
      if (mine !== run) return;
      const startedAt = performance.now();
      trace({ kind: "start" });
      fallback = setTimeout(() => {
        if (mine !== run || reported) return;
        trace({ kind: "estimating", afterMs: NO_WORDS_MS });
        estimate(startedAt);
      }, NO_WORDS_MS);
    };
    utterance.onboundary = (event) => {
      if (mine !== run) return;
      trace({
        kind: "boundary",
        name: event.name ?? "",
        charIndex: event.charIndex,
        charLength: event.charLength,
        elapsed: event.elapsedTime || 0,
      });
      if (event.name === "sentence") return;
      // A device that reports late still knows better than the estimate.
      reported = true;
      quiet();
      onWord(wordsAt(spoken, event.charIndex, event.charLength || 0));
    };
    utterance.onend = () => {
      if (mine === run) {
        trace({ kind: "end" });
        finish("ended");
      } else {
        quiet();
      }
    };
    utterance.onerror = (event) => {
      // An error on a superseded utterance is usually the cancel itself, but it is still logged.
      trace({ kind: "error", error: event.error ?? "" });
      if (mine === run) finish({ failed: event.error ?? "" });
      else quiet();
    };

    trace({
      kind: "queued",
      text: spoken.text,
      lang: utterance.lang,
      voice: voice?.name,
      rate: options.rate,
    });
    try {
      synth.speak(utterance);
    } catch (error) {
      // `String` keeps the error's name, so the reason is never empty or mistaken for an error code
      // and is classed as a device fault.
      const reason = String(error);
      trace({ kind: "error", error: reason });
      finish({ failed: reason });
    }
  });
}
