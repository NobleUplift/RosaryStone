import { type Lang, LANG_NAMES, LANGS, SPOKEN_LANGS } from "../core/text.ts";

export interface LanguageChoice {
  readonly spoken: Lang;
  readonly follow: Lang;
}

interface Picker {
  readonly field: HTMLLabelElement;
  readonly select: HTMLSelectElement;
}

function picker(id: string, label: string, langs: readonly Lang[], selected: Lang): Picker {
  const select = document.createElement("select");
  select.id = id;

  for (const lang of langs) {
    const option = document.createElement("option");
    option.value = lang;
    option.textContent = LANG_NAMES[lang];
    option.selected = lang === selected;
    select.append(option);
  }

  const name = document.createElement("span");
  name.textContent = label;

  const field = document.createElement("label");
  field.className = "field";
  field.append(name, select);

  return { field, select };
}

function asLang(value: string, fallback: Lang): Lang {
  return LANGS.find((lang) => lang === value) ?? fallback;
}

export interface PrayerPill {
  readonly id: string;
  readonly label: string;
  /** Shown as a small tag after the label, such as "text only". */
  readonly badge?: string;
}

/**
 * One pill per Prayer, since the Prayer is the control changed most often and a dropdown would
 * hide the choices behind a tap.
 */
export function renderPrayerPills(
  root: HTMLElement,
  prayers: readonly PrayerPill[],
  selected: string,
  onChange: (id: string) => void,
): void {
  const pills = prayers.map(({ id, label, badge }) => {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "pill";
    pill.textContent = label;

    if (badge !== undefined) {
      const tag = document.createElement("span");
      tag.className = "pill-badge";
      tag.textContent = badge;
      pill.append(" ", tag);
    }
    pill.setAttribute("aria-pressed", String(id === selected));

    pill.addEventListener("click", () => {
      if (pill.getAttribute("aria-pressed") === "true") return;
      for (const other of pills) other.setAttribute("aria-pressed", String(other === pill));
      onChange(id);
    });

    return pill;
  });

  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Prayer");
  root.replaceChildren(...pills);
}

/**
 * The spoken and follow language pickers. Latin is offered only as a follow language, and the same
 * language in both is permitted rather than policed.
 */
export function renderLanguagePickers(
  root: HTMLElement,
  choice: LanguageChoice,
  onChange: (choice: LanguageChoice) => void,
): void {
  const spoken = picker("spoken-lang", "Spoken", SPOKEN_LANGS, choice.spoken);
  const follow = picker("follow-lang", "Follow", LANGS, choice.follow);

  const announce = () => {
    onChange({
      spoken: asLang(spoken.select.value, choice.spoken),
      follow: asLang(follow.select.value, choice.follow),
    });
  };

  spoken.select.addEventListener("change", announce);
  follow.select.addEventListener("change", announce);

  root.replaceChildren(spoken.field, follow.field);
}
