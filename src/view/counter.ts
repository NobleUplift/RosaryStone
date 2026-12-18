import type { CounterPart } from "../core/analytics.ts";

/** Fills the footer's counter line, or hides it when there is nothing to show. */
export function renderCounter(root: HTMLElement, parts: readonly CounterPart[] | undefined): void {
  root.replaceChildren();
  root.hidden = parts === undefined;

  for (const [i, part] of (parts ?? []).entries()) {
    if (i > 0) root.append(" · ");
    const count = document.createElement("strong");
    count.className = "foot-count-number";
    count.textContent = part.count;
    root.append(count, ` ${part.words}`);
  }
}
