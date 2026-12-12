import type { Voice } from "../speech/speech.ts";

export interface PlaybackHandlers {
  readonly onPlay: () => void;
  readonly onStop: () => void;
  readonly onVoice: (name: string) => void;
  readonly onRate: (rate: number) => void;
}

export interface PlaybackControls {
  /**
   * Refills the voice picker and returns the voice it ends up showing. With no voice for the
   * language, Play and Stop are disabled too, since the platform would otherwise read the text in a
   * voice for some other language.
   */
  showVoices(voices: readonly Voice[], preferred: string | undefined): string | undefined;
  setPlaying(playing: boolean): void;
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

/** The voice picker, the speed control, and Play and Stop. */
export function renderPlaybackControls(
  root: HTMLElement,
  rate: number,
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
  speed.min = "0.5";
  speed.max = "1.5";
  speed.step = "0.1";
  speed.value = String(rate);

  const speedName = document.createElement("span");
  speedName.textContent = `Speed ${formatRate(rate)}`;

  speed.addEventListener("input", () => {
    const value = Number(speed.value);
    speedName.textContent = `Speed ${formatRate(value)}`;
    handlers.onRate(value);
  });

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

  root.replaceChildren(voiceField, speedField, buttons);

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
        option.textContent = v.local ? v.name : `${v.name} (online)`;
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

    setPlayable(value) {
      playable = value;
      update();
    },
  };
}
