/**
 * The speech adapter: the only code that touches `speechSynthesis`. Everything it knows is about
 * sequencing against a browser API whose quirks differ by platform, so it decides nothing about
 * which words light up. It reports positions as word indices of the Phrase, located through the
 * text core.
 */

import { type Lang, type Phrase, wordsAt } from "../core/text.ts";

export interface Voice {
  readonly name: string;
  readonly lang: string;
  /** On-device rather than online. */
  readonly local: boolean;
  /** The platform's own default for this language. */
  readonly isDefault: boolean;
}

export interface SpeakOptions {
  readonly lang: Lang;
  /** A voice name from `voicesFor`. Missing or unknown falls back to the platform's choice. */
  readonly voice?: string;
  readonly rate: number;
}

/** How a call to `speak` finished. */
export type Outcome = "ended" | "stopped" | "failed";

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

const synth: SpeechSynthesis | undefined = globalThis.speechSynthesis;

const held: SpeechSynthesisUtterance[] = [];
let run = 0;
let cancelledAt = -Infinity;
let settle: ((outcome: Outcome) => void) | undefined;

function speaks(voice: SpeechSynthesisVoice, lang: Lang): boolean {
  return voice.lang.toLowerCase().replace("_", "-").split("-")[0] === lang;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function voicesFor(lang: Lang): readonly Voice[] {
  if (synth === undefined) return [];

  return synth.getVoices().filter((voice) => speaks(voice, lang)).map((voice) => ({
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
  if (synth === undefined) return "failed";

  stop();
  const mine = run;

  const wait = cancelledAt + AFTER_CANCEL_MS - performance.now();
  if (wait > 0) await delay(wait);
  if (mine !== run) return "stopped";

  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(phrase.text);
    const voice = synth.getVoices().find((v) =>
      v.name === options.voice && speaks(v, options.lang)
    );

    if (voice === undefined) {
      utterance.lang = LOCALES[options.lang];
    } else {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    utterance.rate = options.rate;

    held.push(utterance);
    if (held.length > HELD) held.shift();

    const finish = (outcome: Outcome) => {
      if (settle === finish) settle = undefined;
      resolve(outcome);
    };
    settle = finish;

    utterance.onboundary = (event) => {
      if (mine !== run || event.name === "sentence") return;
      onWord(wordsAt(phrase, event.charIndex, event.charLength || 0));
    };
    utterance.onend = () => {
      if (mine === run) finish("ended");
    };
    utterance.onerror = () => {
      if (mine === run) finish("failed");
    };

    synth.speak(utterance);
  });
}
