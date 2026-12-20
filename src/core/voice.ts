/**
 * What to do when a voice cannot speak, and what to tell the person praying. Pure, like the rest
 * of the core: the speech adapter reports the browser's error string, and this decides whether
 * another voice may stand in and how to explain the problem on their own device.
 */

import { type Lang, primarySubtag, respellingVoices, voiceReads, voiceSpeaks } from "./text.ts";

/** The operating system, as far as install instructions differ between them. */
export type Platform = "android" | "ios" | "macos" | "windows" | "linux" | "other";

/**
 * Why an utterance failed. A voice that is `missing` is listed but has no data on the device, so
 * it needs installing; one that is `broken` failed for some other reason of its own. Either way
 * another voice can stand in. A `device` failure is the audio or the browser itself, which no other
 * voice would get past.
 */
export type Fault = "missing" | "broken" | "device";

/** A voice as far as choosing a stand-in needs it. */
export interface VoiceChoice {
  readonly name: string;
  readonly local: boolean;
  readonly isDefault: boolean;
}

/** Language names as the operating system's own settings list them, which is in English here. */
const SETTINGS_NAMES: Readonly<Record<Lang, string>> = {
  en: "English",
  es: "Spanish",
  ja: "Japanese",
  la: "Latin",
};

const ENGLISH_NAMES = new Intl.DisplayNames(["en"], { type: "language" });

/** A voice language's name in English, such as Italian for `it-IT`. */
export function languageName(tag: string): string {
  const primary = primarySubtag(tag);
  return ENGLISH_NAMES.of(primary) ?? primary;
}

/**
 * The voices that can read `lang`, those speaking it first and then those reading it through a
 * respeller, so a device that gains a voice for the language offers it ahead of the rest.
 */
export function voicesReading<T extends { readonly lang: string }>(
  voices: readonly T[],
  lang: Lang,
): readonly T[] {
  const rank = (voice: T) =>
    voiceSpeaks(voice.lang, lang) ? -1 : respellingVoices(lang).indexOf(primarySubtag(voice.lang));

  return voices.filter((voice) => voiceReads(voice.lang, lang))
    .map((voice, i) => ({ voice, i, rank: rank(voice) }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .map(({ voice }) => voice);
}

/**
 * The voice to use when none is chosen: the platform's default, else the first, among the voices
 * that speak `lang`, or among those reading it through a respeller if none speaks it.
 */
export function defaultVoice<T extends { readonly lang: string; readonly isDefault: boolean }>(
  voices: readonly T[],
  lang: Lang,
): T | undefined {
  const speaking = voices.filter((voice) => voiceSpeaks(voice.lang, lang));
  const pool = speaking.length > 0 ? speaking : voicesReading(voices, lang);
  return pool.find((voice) => voice.isDefault) ?? pool[0];
}

/**
 * The language a device should install a voice for, to read `lang`: the language itself, or the
 * one that reads it through a respeller, since those voices are the ones devices actually offer.
 */
function installName(lang: Lang): string {
  const respelling = respellingVoices(lang)[0];
  return respelling === undefined ? SETTINGS_NAMES[lang] : languageName(respelling);
}

/** Every language whose voices can read `lang`, as in "Latin or Italian". */
function readersName(lang: Lang): string {
  return [SETTINGS_NAMES[lang], ...respellingVoices(lang).map(languageName)].join(" or ");
}

/**
 * iPadOS reports itself as a Mac, so only its touch screen tells the two apart. ChromeOS mentions
 * Linux but installs voices its own way, so it gets the general instructions.
 */
export function platformOf(userAgent: string, maxTouchPoints = 0): Platform {
  if (/Android/i.test(userAgent)) return "android";
  if (/iPhone|iPad|iPod/.test(userAgent)) return "ios";
  if (/Macintosh/.test(userAgent)) return maxTouchPoints > 1 ? "ios" : "macos";
  if (/Windows/.test(userAgent)) return "windows";
  if (/CrOS/.test(userAgent)) return "other";
  if (/Linux|X11/.test(userAgent)) return "linux";
  return "other";
}

/**
 * Classifies the `error` of a `SpeechSynthesisErrorEvent`. Android Firefox lists voices whose data
 * is not downloaded and fails them with no reason at all, so an empty reason counts as missing.
 */
export function faultOf(error: string): Fault {
  switch (error) {
    case "":
    case "voice-unavailable":
    case "language-unavailable":
    case "synthesis-unavailable":
      return "missing";
    case "synthesis-failed":
    case "network":
      return "broken";
    default:
      return "device";
  }
}

/**
 * The voice to try in place of a failed one: the platform's default if it still works, then one on
 * the device, since an online voice is the likelier to fail again, then any.
 */
export function standIn(
  voices: readonly VoiceChoice[],
  broken: ReadonlySet<string>,
): string | undefined {
  const working = voices.filter((voice) => !broken.has(voice.name));
  return (working.find((voice) => voice.isDefault) ?? working.find((voice) => voice.local) ??
    working[0])?.name;
}

/** How to install a voice for `lang` on `platform`, in a sentence or two. */
export function installSteps(platform: Platform, lang: Lang): string {
  const name = installName(lang);

  switch (platform) {
    case "android":
      return `To install one, open Settings, search for "Text-to-speech output", tap the gear ` +
        `beside the preferred engine, choose Install voice data and download ${name}. Then ` +
        `reload this page.`;
    case "ios":
      return `To install one, open Settings › Accessibility › Spoken Content › Voices, choose ` +
        `${name} and download a voice. Then reload this page.`;
    case "macos":
      return `To install one, open System Settings › Accessibility › Spoken Content, choose ` +
        `System Voice › Manage Voices and download a ${name} voice. Then reload this page.`;
    case "windows":
      return `To install one, open Settings › Time & language › Speech, choose Add voices and ` +
        `add ${name}. Then restart the browser.`;
    case "linux":
      return `To install one, install a speech engine with a ${name} voice, such as espeak-ng ` +
        `with speech-dispatcher. Then restart the browser.`;
    case "other":
      return `To install one, add a ${name} voice in the device's text-to-speech settings. Then ` +
        `reload this page.`;
  }
}

/** Said before Play when the spoken language cannot be spoken at all. */
export function noVoiceNotice(platform: Platform, lang: Lang, speechSupported: boolean): string {
  if (!speechSupported) return "This browser cannot read aloud.";
  return `This device has no ${readersName(lang)} voice, so it cannot read this aloud. ` +
    installSteps(platform, lang);
}

/** What lies behind a failure and how to fix it, where there is anything useful to say. */
function why(error: string, platform: Platform, lang: Lang): string {
  if (error === "network") return "Online voices need a working connection.";
  if (faultOf(error) !== "missing") return "";
  return `Its voice data is probably not downloaded. ${installSteps(platform, lang)}`;
}

function sentences(...parts: readonly string[]): string {
  return parts.filter((part) => part !== "").join(" ");
}

/** Said when a voice failed and another has taken its place. */
export function standInNotice(
  failed: string,
  replacement: string,
  error: string,
  platform: Platform,
  lang: Lang,
): string {
  return sentences(
    `${failed} could not speak, so the voice is now ${replacement}.`,
    why(error, platform, lang),
  );
}

/** Said when a voice failed and nothing could take its place. */
export function failureNotice(
  failed: string | undefined,
  error: string,
  platform: Platform,
  lang: Lang,
): string {
  if (faultOf(error) === "device") {
    return `The device could not play speech${error === "" ? "" : ` (${error})`}.`;
  }

  return sentences(
    `${failed ?? "The voice"} could not speak, and no other ${readersName(lang)} voice on ` +
      `this device works.`,
    why(error, platform, lang),
  );
}
