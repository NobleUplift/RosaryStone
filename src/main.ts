import {
  APP_PATH,
  counterLine,
  isRecitation,
  RECITATION_EVENT,
  reports,
  showsCounter,
  type Start,
} from "./core/analytics.ts";
import { opensDiagnostics, readLink, writeLink } from "./core/link.ts";
import { describePosition, type Repeat, repeatsAfter } from "./core/repeat.ts";
import { type Settings, settingsFrom } from "./core/settings.ts";
import { highlightFor, type Lang, parsePrayer, type Phrase } from "./core/text.ts";
import {
  defaultVoice,
  failureNotice,
  faultOf,
  noVoiceNotice,
  platformOf,
  standIn,
  standInNotice,
} from "./core/voice.ts";
import {
  globalPrivacyControl,
  readCount,
  recordRecitation,
  recordVisit,
} from "./device/goatcounter.ts";
import { loadSettings, saveSettings } from "./device/storage.ts";
import { keepAwake } from "./device/wake_lock.ts";
import { PRAYERS } from "./prayers/all.ts";
import {
  allVoices,
  onTrace,
  onVoicesChanged,
  type Outcome,
  speak,
  speechSupported,
  stop,
  voicesFor,
  voicesListed,
} from "./speech/speech.ts";
import { type Diagnostics, renderDiagnostics } from "./view/diagnostics.ts";
import { renderLanguagePickers, renderPrayerPills } from "./view/controls.ts";
import {
  applyHighlight,
  clearHighlight,
  litWords,
  renderColumns,
  revealPhrase,
  spokenPhraseFrom,
  wordTargetFrom,
} from "./view/interlinear.ts";
import { renderCounter } from "./view/counter.ts";
import { renderPlaybackControls } from "./view/playback.ts";

const texts = PRAYERS.map(parsePrayer);

/** Whether this page sends Visits and Recitations to GoatCounter. */
const reporting = reports(location.hostname, globalPrivacyControl());

/** What a voice says the moment it is chosen: the closing Amen of the Sign of the Cross. */
const probe = texts.find((t) => t.id === "signum-crucis");

/**
 * How long to wait for a platform that never announces its voices before concluding it has none,
 * rather than warning on every page load before the list arrives.
 */
const VOICES_SETTLE_MS = 2000;

/** The breath between one Phrase and the next at 1.0×, scaled by the speed like the voice is. */
const PAUSE_MS = 500;

/**
 * The silence between one repetition and the next at 1.0×, long enough that each feels like a
 * separate prayer. Scaled like the breath, so the two stay distinct at a slow speed.
 */
const REPEAT_PAUSE_MS = 1200;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** What the rest of the page needs from the running app. */
interface App {
  /** Every setting as it stands. */
  current(): Settings;
  /** Opens or closes the diagnostics panel, as a Back entry in the URL. */
  setDiagnosticsOpen(open: boolean): void;
}

function start(
  pills: HTMLElement,
  controls: HTMLElement,
  playbackRoot: HTMLElement,
  position: HTMLElement,
  notice: HTMLElement,
  columns: HTMLElement,
  diagnostics: Diagnostics,
): App {
  const ids = texts.map((t) => t.id);
  // A shared link beats what this browser saved, field by field.
  const saved = settingsFrom(ids, loadSettings(ids), readLink(location.hash, ids));
  let diagnosticsOpen = opensDiagnostics(location.hash);

  let text = texts.find((t) => t.id === saved.prayer) ?? texts[0];
  let spoken: Lang = saved.spoken;
  let follow: Lang = saved.follow;
  /** The voice in use, which may be a stand-in for a chosen one that failed. */
  let voice: string | undefined;
  /** The voice last chosen in the picker, kept even while the platform has yet to list it. */
  let chosenVoice = saved.voice;
  let rate = saved.rate;
  let repeat: Repeat = saved.repeat;
  let session = 0;

  const platform = platformOf(navigator.userAgent, navigator.maxTouchPoints);
  /** Voices that failed on this page, so falling back never returns to one. */
  const broken = new Set<string>();
  let voicesSettled = false;
  let warnedNoVoice = false;

  const notify = (message: string | undefined) => {
    if (message !== undefined) diagnostics.record({ kind: "note", message });
    notice.textContent = message ?? "";
    notice.hidden = message === undefined;
    warnedNoVoice = false;
  };

  /** Every setting as it stands, in the form it is saved and shared in. */
  const current = (): Settings => {
    const settings: Settings = { spoken, follow, rate, prayer: text.id, repeat };
    return chosenVoice === undefined ? settings : { ...settings, voice: chosenVoice };
  };

  const save = () => saveSettings(current());

  /**
   * Writes the settings into the fragment without a reload: as a new Back entry for a choice the
   * user made, or in place of the current entry for a URL read in that needs normalizing.
   */
  const share = (how: "push" | "replace") => {
    const hash = writeLink(current(), diagnosticsOpen);
    if (how === "push" && hash === location.hash) return;
    if (how === "push") history.pushState(null, "", hash);
    else history.replaceState(null, "", hash);
  };

  /** Keeps a choice the user made, both here and in the URL. */
  const commit = () => {
    save();
    share("push");
  };

  const playback = renderPlaybackControls(playbackRoot, rate, repeat, {
    onPlay: () => play("play", text.phrases[spoken].map((_, i) => i), repeat),
    onStop: () => halt(),
    onVoice: (name) => {
      diagnostics.record({ kind: "note", message: `voice chosen: ${name}` });
      voice = name;
      chosenVoice = name;
      broken.delete(name);
      notify(undefined);
      save();
      sayAmen();
    },
    onRate: (value) => {
      rate = value;
      save();
    },
    onRateChosen: (value) => {
      rate = value;
      commit();
    },
    onRepeat: (value) => {
      repeat = value;
      commit();
    },
  });

  /** Play and Stop follow playback, and the screen stays on for as long as it lasts. */
  const setPlaying = (playing: boolean) => {
    playback.setPlaying(playing);
    keepAwake(playing);
  };

  const showVoices = () => {
    const voices = voicesFor(spoken);
    const preferred = chosenVoice !== undefined && !broken.has(chosenVoice)
      ? chosenVoice
      : voice ?? defaultVoice(voices, spoken)?.name;
    voice = playback.showVoices(voices, preferred);

    if (voice !== undefined) {
      if (warnedNoVoice) notify(undefined);
      return;
    }

    halt();
    if (voicesListed() || voicesSettled) {
      notify(noVoiceNotice(platform, spoken, speechSupported()));
      warnedNoVoice = true;
    }
  };

  /** The Prayer's name, or with a repetition given, which one is playing. */
  const showPosition = (repetition?: number, times?: Repeat) => {
    position.textContent = describePosition(text.name.en, repetition, times);
  };

  /** Ends playback and clears the highlight. */
  function halt(): void {
    session++;
    stop();
    clearHighlight(columns);
    setPlaying(false);
    showPosition();
  }

  /**
   * Speaks a Phrase in the chosen voice, and if that voice fails, in each other working voice of
   * the spoken language in turn until one speaks or none is left. Every change of voice is shown in
   * the picker and explained in the notice.
   */
  async function speakAnyVoice(
    phrase: Phrase,
    mine: number,
    onWord: (words: readonly number[]) => void,
  ): Promise<Outcome> {
    for (;;) {
      const outcome = await speak(phrase, { lang: spoken, voice, rate }, onWord);
      if (mine !== session || typeof outcome === "string") return outcome;

      const failed = voice;
      const next = failed !== undefined && faultOf(outcome.failed) !== "device"
        ? standIn(voicesFor(spoken), broken.add(failed))
        : undefined;

      if (failed === undefined || next === undefined) {
        notify(failureNotice(failed, outcome.failed, platform, spoken));
        return outcome;
      }

      diagnostics.record({ kind: "note", message: `standing in: ${next} for ${failed}` });
      voice = playback.showVoices(voicesFor(spoken), next);
      notify(standInNotice(failed, next, outcome.failed, platform, spoken));
    }
  }

  /** Says Amen in the voice just chosen, so the choice is heard and known to work. */
  async function sayAmen(): Promise<void> {
    const amen = probe?.phrases[spoken].at(-1);
    if (amen === undefined) return;

    halt();
    await speakAnyVoice(amen, session, () => {});
  }

  /** Speaks the given Phrases once, in order. Whether every one of them was spoken through. */
  async function speakPhrases(phrases: readonly number[], mine: number): Promise<boolean> {
    for (const [n, at] of phrases.entries()) {
      if (n > 0) await delay(PAUSE_MS / rate);
      if (mine !== session) return false;

      revealPhrase(columns, at);

      const outcome = await speakAnyVoice(
        text.phrases[spoken][at],
        mine,
        (words) => {
          if (mine !== session) return;
          applyHighlight(
            columns,
            litWords("spoken", highlightFor(text, spoken, follow, at, words)),
          );
        },
      );

      if (mine !== session) return false;
      clearHighlight(columns);
      if (outcome !== "ended") return false;
    }

    return true;
  }

  /**
   * Speaks the given Phrases of the spoken language in order, one utterance each, as many times as
   * `times` asks. Stops at the end of the last repetition rather than moving on to anything else.
   * Each lap that is a Recitation is reported the moment it ends.
   */
  async function play(start: Start, phrases: readonly number[], times: Repeat): Promise<void> {
    halt();
    if (text.status !== "aligned") return;

    const mine = session;
    setPlaying(true);

    for (let repetition = 1;; repetition++) {
      if (repetition > 1) await delay(REPEAT_PAUSE_MS / rate);
      if (mine !== session) return;

      showPosition(repetition, times);
      const through = await speakPhrases(phrases, mine);
      const count = text.phrases[spoken].length;
      if (reporting && isRecitation(start, phrases, count, through)) recordRecitation();
      if (!through || !repeatsAfter(repetition, times)) break;
    }

    if (mine !== session) return;
    setPlaying(false);
    showPosition();
  }

  const prayerPills = texts.map((t) => ({
    id: t.id,
    label: t.name.en,
    badge: t.status === "text-only" ? "text only" : undefined,
  }));

  /** Everything that shows the Prayer and languages, redrawn for the ones now chosen. */
  function showPrayer(): void {
    playback.setPlayable(text.status === "aligned");
    showPosition();
    renderColumns(columns, text, spoken, follow);
  }

  /** A choice of spoken language forgets the voice chosen for the one before. */
  function setLanguages(next: Lang, nextFollow: Lang): void {
    if (next !== spoken) {
      voice = undefined;
      chosenVoice = undefined;
      notify(undefined);
    }
    spoken = next;
    follow = nextFollow;
  }

  function showControls(): void {
    renderPrayerPills(pills, prayerPills, text.id, (id) => {
      halt();
      text = texts.find((t) => t.id === id) ?? text;
      commit();
      showPrayer();
    });

    renderLanguagePickers(controls, { spoken, follow }, (choice) => {
      halt();
      setLanguages(choice.spoken, choice.follow);
      commit();
      showVoices();
      showPrayer();
    });
  }

  // Back and Forward, or a fragment edited by hand, restore the controls from the URL.
  globalThis.addEventListener("popstate", () => {
    const restored = settingsFrom(ids, current(), readLink(location.hash, ids));
    diagnosticsOpen = opensDiagnostics(location.hash);
    diagnostics.setOpen(diagnosticsOpen);

    // Opening or closing the panel alone leaves playback running.
    if (writeLink(restored) === writeLink(current())) {
      share("replace");
      return;
    }

    halt();
    text = texts.find((t) => t.id === restored.prayer) ?? text;
    setLanguages(restored.spoken, restored.follow);
    rate = restored.rate;
    repeat = restored.repeat;
    playback.setRate(rate);
    playback.setRepeat(repeat);

    save();
    share("replace");
    showControls();
    showVoices();
    showPrayer();
  });

  showControls();

  columns.addEventListener("click", (event) => {
    const phrase = spokenPhraseFrom(event.target);
    if (phrase !== undefined && voice !== undefined) play("tap", [phrase], 1);

    const tapped = wordTargetFrom(event.target);

    if (tapped === undefined) {
      if (phrase === undefined) clearHighlight(columns);
      return;
    }

    const from = tapped.column === "spoken" ? spoken : follow;
    const to = tapped.column === "spoken" ? follow : spoken;

    applyHighlight(
      columns,
      litWords(tapped.column, highlightFor(text, from, to, tapped.ref.phrase, [tapped.ref.word])),
    );
  });

  columns.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    const phrase = spokenPhraseFrom(event.target);
    if (phrase === undefined || voice === undefined) return;

    event.preventDefault();
    play("tap", [phrase], 1);
  });

  onVoicesChanged(showVoices);
  showVoices();
  setTimeout(() => {
    voicesSettled = true;
    showVoices();
  }, VOICES_SETTLE_MS);
  showPrayer();
  diagnostics.setOpen(diagnosticsOpen);
  share("replace");

  return {
    current,
    setDiagnosticsOpen(open) {
      if (open === diagnosticsOpen) return;
      diagnosticsOpen = open;
      diagnostics.setOpen(open);
      share("push");
    },
  };
}

if (reporting) recordVisit(APP_PATH);

/** Shows the prayer and Visit counts in the footer once they load. Nothing is shown on failure. */
async function showCounter(root: HTMLElement): Promise<void> {
  const [recitations, visits] = await Promise.all([
    readCount(RECITATION_EVENT),
    readCount(APP_PATH),
  ]);
  renderCounter(root, counterLine(recitations, visits));
}

const counter = document.querySelector("#counter");
if (counter instanceof HTMLElement && showsCounter(globalPrivacyControl())) showCounter(counter);

const pills = document.querySelector("#prayers");
const controls = document.querySelector("#controls");
const playback = document.querySelector("#playback");
const position = document.querySelector("#position");
const notice = document.querySelector("#notice");
const columns = document.querySelector("#columns");
const footer = document.querySelector("#diagnostics-root");

if (
  pills instanceof HTMLElement && controls instanceof HTMLElement &&
  playback instanceof HTMLElement && position instanceof HTMLElement &&
  notice instanceof HTMLElement && columns instanceof HTMLElement &&
  footer instanceof HTMLElement
) {
  let settings: () => object = () => ({});
  let openDiagnostics: (open: boolean) => void = () => {};

  // Set up before the app so that nothing it does at startup goes unlogged.
  const diagnostics = renderDiagnostics(footer, {
    voices: allVoices,
    settings: () => settings(),
    speechSupported: speechSupported(),
    onOpenChange: (open) => openDiagnostics(open),
  });
  onTrace(diagnostics.record);
  diagnostics.record({ kind: "note", message: `voices listed at load: ${allVoices().length}` });
  onVoicesChanged(() => {
    diagnostics.record({ kind: "note", message: `voices changed: ${allVoices().length}` });
    diagnostics.refreshVoices();
  });

  const app = start(pills, controls, playback, position, notice, columns, diagnostics);
  settings = app.current;
  openDiagnostics = app.setDiagnosticsOpen;
}
