import { describePosition, type Repeat, repeatsAfter } from "./core/repeat.ts";
import { highlightFor, type Lang, parsePrayer } from "./core/text.ts";
import { PRAYERS } from "./prayers/all.ts";
import { onVoicesChanged, speak, stop, voicesFor } from "./speech/speech.ts";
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
import { renderPlaybackControls } from "./view/playback.ts";

const texts = PRAYERS.map(parsePrayer);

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

function start(
  pills: HTMLElement,
  controls: HTMLElement,
  playbackRoot: HTMLElement,
  position: HTMLElement,
  columns: HTMLElement,
): void {
  let text = texts.find((t) => t.id === "hail-mary") ?? texts[0];
  let spoken: Lang = "en";
  let follow: Lang = "la";
  let voice: string | undefined;
  let rate = 1;
  let repeat: Repeat = 1;
  let session = 0;

  const playback = renderPlaybackControls(playbackRoot, rate, repeat, {
    onPlay: () => play(text.phrases[spoken].map((_, i) => i), repeat),
    onStop: () => halt(),
    onVoice: (name) => voice = name,
    onRate: (value) => rate = value,
    onRepeat: (value) => repeat = value,
  });

  const showVoices = () => {
    voice = playback.showVoices(voicesFor(spoken), voice);
    if (voice === undefined) halt();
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
    playback.setPlaying(false);
    showPosition();
  }

  /** Speaks the given Phrases once, in order. Whether every one of them was spoken through. */
  async function speakPhrases(phrases: readonly number[], mine: number): Promise<boolean> {
    for (const [n, at] of phrases.entries()) {
      if (n > 0) await delay(PAUSE_MS / rate);
      if (mine !== session) return false;

      revealPhrase(columns, at);

      const outcome = await speak(
        text.phrases[spoken][at],
        { lang: spoken, voice, rate },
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
   */
  async function play(phrases: readonly number[], times: Repeat): Promise<void> {
    halt();
    if (text.status !== "aligned") return;

    const mine = session;
    playback.setPlaying(true);

    for (let repetition = 1;; repetition++) {
      if (repetition > 1) await delay(REPEAT_PAUSE_MS / rate);
      if (mine !== session) return;

      showPosition(repetition, times);
      if (!await speakPhrases(phrases, mine) || !repeatsAfter(repetition, times)) break;
    }

    if (mine !== session) return;
    playback.setPlaying(false);
    showPosition();
  }

  renderPrayerPills(
    pills,
    texts.map((t) => ({
      id: t.id,
      label: t.name.en,
      badge: t.status === "text-only" ? "text only" : undefined,
    })),
    text.id,
    (id) => {
      halt();
      text = texts.find((t) => t.id === id) ?? text;
      playback.setPlayable(text.status === "aligned");
      showPosition();
      renderColumns(columns, text, spoken, follow);
    },
  );

  renderLanguagePickers(controls, { spoken, follow }, (choice) => {
    halt();
    if (choice.spoken !== spoken) voice = undefined;
    spoken = choice.spoken;
    follow = choice.follow;
    showVoices();
    renderColumns(columns, text, spoken, follow);
  });

  columns.addEventListener("click", (event) => {
    const phrase = spokenPhraseFrom(event.target);
    if (phrase !== undefined && voice !== undefined) play([phrase], 1);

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
    play([phrase], 1);
  });

  onVoicesChanged(showVoices);
  showVoices();
  showPosition();
  renderColumns(columns, text, spoken, follow);
}

const pills = document.querySelector("#prayers");
const controls = document.querySelector("#controls");
const playback = document.querySelector("#playback");
const position = document.querySelector("#position");
const columns = document.querySelector("#columns");

if (
  pills instanceof HTMLElement && controls instanceof HTMLElement &&
  playback instanceof HTMLElement && position instanceof HTMLElement &&
  columns instanceof HTMLElement
) {
  start(pills, controls, playback, position, columns);
}
