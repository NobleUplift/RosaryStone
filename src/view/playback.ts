import { type Repeat, repeatLabel, REPEATS } from "../core/repeat.ts";
import { RATE_MAX, RATE_MIN, RATE_STEP } from "../core/settings.ts";
import type { Voice } from "../speech/speech.ts";

export interface PlaybackHandlers {
  readonly onPlay: () => void;
  readonly onStop: () => void;
  readonly onVoice: (name: string) => void;
  /** Fires on every step of a drag. */
  readonly onRate: (rate: number) => void;
  /** Fires once when a drag or key press settles on a speed. */
  readonly onRateChosen: (rate: number) => void;
  readonly onRepeat: (repeat: Repeat) => void;
}

export interface PlaybackControls {
  /**
   * Refills the voice picker and returns the voice it ends up showing. With no voice for the
   * language, Play and Stop are disabled too, since the platform would otherwise read the text in a
   * voice for some other language.
   */
  showVoices(voices: readonly Voice[], preferred: string | undefined): string | undefined;
  setPlaying(playing: boolean): void;
  /** Shows a speed and repeat count chosen elsewhere, without firing their handlers. */
  setRate(rate: number): void;
  setRepeat(repeat: Repeat): void;
  /**
   * Whether the current Prayer can be played at all. A text-only Prayer cannot, and says so beside
   * the buttons rather than leaving them disabled without a reason.
   */
  setPlayable(playable: boolean): void;
}

function formatRate(rate: number): string {
  return `${rate.toFixed(1)}×`;
}

function button(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const element = document.createElement("button");
  element.type = "button";
  element.className = className;
  element.textContent = label;
  element.addEventListener("click", onClick);

  return element;
}

interface RepeatField {
  readonly field: HTMLDivElement;
  readonly select: (repeat: Repeat) => void;
}

/** One button per count, since there are only four and a dropdown would hide them. */
function repeatField(selected: Repeat, onChange: (repeat: Repeat) => void): RepeatField {
  const choices = REPEATS.map((repeat) => {
    const choice = document.createElement("button");
    choice.type = "button";
    choice.className = "repeat";
    choice.textContent = repeatLabel(repeat);
    if (repeat === "forever") choice.setAttribute("aria-label", "Until stopped");
    choice.setAttribute("aria-pressed", String(repeat === selected));

    choice.addEventListener("click", () => {
      if (choice.getAttribute("aria-pressed") === "true") return;
      for (const other of choices) other.setAttribute("aria-pressed", String(other === choice));
      onChange(repeat);
    });

    return choice;
  });

  const name = document.createElement("span");
  name.id = "repeat-name";
  name.textContent = "Repeat";

  const row = document.createElement("div");
  row.className = "field-row";
  row.setAttribute("role", "group");
  row.setAttribute("aria-labelledby", name.id);
  row.append(...choices);

  const field = document.createElement("div");
  field.className = "field";
  field.append(name, row);

  const select = (repeat: Repeat) => {
    for (const [i, choice] of choices.entries()) {
      choice.setAttribute("aria-pressed", String(REPEATS[i] === repeat));
    }
  };

  return { field, select };
}

/** The voice picker, the speed control, the repeat count, and Play and Stop. */
export function renderPlaybackControls(
  root: HTMLElement,
  rate: number,
  repeat: Repeat,
  handlers: PlaybackHandlers,
): PlaybackControls {
  const voice = document.createElement("select");
  voice.id = "voice";
  voice.addEventListener("change", () => handlers.onVoice(voice.value));

  const voiceName = document.createElement("span");
  voiceName.textContent = "Voice";

  const voiceField = document.createElement("label");
  voiceField.className = "field";
  voiceField.append(voiceName, voice);

  const speed = document.createElement("input");
  speed.id = "rate";
  speed.type = "range";
  speed.min = String(RATE_MIN);
  speed.max = String(RATE_MAX);
  speed.step = String(RATE_STEP);
  speed.value = String(rate);

  const speedName = document.createElement("span");
  speedName.textContent = `Speed ${formatRate(rate)}`;

  speed.addEventListener("input", () => {
    const value = Number(speed.value);
    speedName.textContent = `Speed ${formatRate(value)}`;
    handlers.onRate(value);
  });
  speed.addEventListener("change", () => handlers.onRateChosen(Number(speed.value)));

  const speedField = document.createElement("label");
  speedField.className = "field";
  speedField.append(speedName, speed);

  const play = button("Play", "btn btn-play", handlers.onPlay);
  const stop = button("Stop", "btn", handlers.onStop);
  stop.disabled = true;

  const soon = document.createElement("span");
  soon.className = "coming-soon";
  soon.textContent = "Coming Soon";
  soon.hidden = true;

  let available = false;
  let playable = true;
  let playing = false;

  const update = () => {
    play.disabled = !available || !playable || playing;
    stop.disabled = !available || !playing;
    soon.hidden = playable;
  };

  const buttons = document.createElement("div");
  buttons.className = "buttons";
  buttons.append(play, stop, soon);

  const repeats = repeatField(repeat, handlers.onRepeat);

  root.replaceChildren(voiceField, speedField, repeats.field, buttons);

  return {
    showVoices(voices, preferred) {
      if (voices.length === 0) {
        const none = document.createElement("option");
        none.value = "";
        none.textContent = "No voice for this language";
        voice.replaceChildren(none);
        voice.disabled = true;
        available = false;
        update();
        return undefined;
      }

      voice.replaceChildren(...voices.map((v) => {
        const option = document.createElement("option");
        option.value = v.name;
        const notes = [v.respelledAs, v.local ? undefined : "online"].filter((n) =>
          n !== undefined
        );
        option.textContent = notes.length === 0 ? v.name : `${v.name} (${notes.join(", ")})`;
        return option;
      }));
      voice.disabled = false;
      available = true;
      update();

      const chosen = voices.find((v) => v.name === preferred) ??
        voices.find((v) => v.isDefault) ?? voices[0];
      voice.value = chosen.name;

      return chosen.name;
    },

    setPlaying(value) {
      playing = value;
      update();
    },

    setRate(value) {
      speed.value = String(value);
      speedName.textContent = `Speed ${formatRate(value)}`;
    },

    setRepeat: repeats.select,

    setPlayable(value) {
      playable = value;
      update();
    },
  };
}
