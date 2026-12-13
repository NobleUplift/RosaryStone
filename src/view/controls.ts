import { type Lang, LANG_NAMES, LANGS, SPOKEN_LANGS } from "../core/text.ts";

export interface LanguageChoice {
  readonly spoken: Lang;
  readonly follow: Lang;
}

interface Picker {
  readonly field: HTMLDivElement;
  /** The row holding the select, which a button can share. */
  readonly row: HTMLDivElement;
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

  const name = document.createElement("label");
  name.htmlFor = id;
  name.textContent = label;

  const row = document.createElement("div");
  row.className = "field-row";
  row.append(select);

  const field = document.createElement("div");
  field.className = "field";
  field.append(name, row);

  return { field, row, select };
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
 * The spoken and follow language pickers, with a button that swaps them. Latin is offered only as a
 * follow language, so the swap is unavailable while Latin is followed. The same language in both
 * is permitted rather than policed.
 */
export function renderLanguagePickers(
  root: HTMLElement,
  choice: LanguageChoice,
  onChange: (choice: LanguageChoice) => void,
): void {
  const spoken = picker("spoken-lang", "Spoken", SPOKEN_LANGS, choice.spoken);
  const follow = picker("follow-lang", "Follow", LANGS, choice.follow);

  const swap = document.createElement("button");
  swap.type = "button";
  swap.className = "swap";
  swap.textContent = "⇄";
  swap.title = "Swap spoken and follow languages";
  swap.setAttribute("aria-label", swap.title);
  spoken.row.append(swap);

  const current = (): LanguageChoice => ({
    spoken: asLang(spoken.select.value, choice.spoken),
    follow: asLang(follow.select.value, choice.follow),
  });

  const announce = () => {
    const now = current();
    swap.disabled = !SPOKEN_LANGS.includes(now.follow);
    onChange(now);
  };

  swap.addEventListener("click", () => {
    const { spoken: was, follow: will } = current();
    spoken.select.value = will;
    follow.select.value = was;
    announce();
  });

  spoken.select.addEventListener("change", announce);
  follow.select.addEventListener("change", announce);

  swap.disabled = !SPOKEN_LANGS.includes(choice.follow);
  root.replaceChildren(spoken.field, follow.field);
}
