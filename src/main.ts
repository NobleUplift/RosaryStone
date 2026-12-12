import { highlightFor, type Lang, parsePrayer } from "./core/text.ts";
import { hailMary } from "./prayers/hail_mary.ts";
import { renderLanguagePickers } from "./view/controls.ts";
import {
  applyHighlight,
  clearHighlight,
  litWords,
  renderColumns,
  wordTargetFrom,
} from "./view/interlinear.ts";

const text = parsePrayer(hailMary);

function start(controls: HTMLElement, columns: HTMLElement): void {
  let spoken: Lang = "en";
  let follow: Lang = "la";

  renderLanguagePickers(controls, { spoken, follow }, (choice) => {
    spoken = choice.spoken;
    follow = choice.follow;
    renderColumns(columns, text, spoken, follow);
  });

  columns.addEventListener("click", (event) => {
    const tapped = wordTargetFrom(event.target);

    if (tapped === undefined) {
      clearHighlight(columns);
      return;
    }

    const from = tapped.column === "spoken" ? spoken : follow;
    const to = tapped.column === "spoken" ? follow : spoken;

    applyHighlight(
      columns,
      litWords(tapped.column, highlightFor(text, from, to, tapped.ref.phrase, [tapped.ref.word])),
    );
  });

  renderColumns(columns, text, spoken, follow);
}

const controls = document.querySelector("#controls");
const columns = document.querySelector("#columns");

if (controls instanceof HTMLElement && columns instanceof HTMLElement) {
  start(controls, columns);
}
