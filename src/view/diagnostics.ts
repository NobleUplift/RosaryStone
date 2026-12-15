import {
  EMPTY_TALLY,
  type LogEntry,
  logLine,
  type ReportedVoice,
  reportText,
  type Tally,
  tallyWith,
  timingSummary,
  type Trace,
  voiceKind,
} from "../core/report.ts";

/** Enough for several full Decades of word events, without growing for as long as ∞ plays. */
const MAX_ENTRIES = 2000;

export interface DiagnosticsSources {
  readonly voices: () => readonly ReportedVoice[];
  readonly settings: () => object;
  readonly speechSupported: boolean;
  /** Asks for the panel to open or close. It changes only when `setOpen` is called. */
  readonly onOpenChange: (open: boolean) => void;
}

export interface Diagnostics {
  /** Logs a trace. Recording starts with the page, whether or not the panel has been opened. */
  record(trace: Trace): void;
  /** Rereads the voice table, for when the device announces its voices late. */
  refreshVoices(): void;
  /** Shows or hides the panel. */
  setOpen(open: boolean): void;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  if (className !== undefined) made.className = className;
  if (text !== undefined) made.textContent = text;
  return made;
}

function button(label: string, onClick: () => void): HTMLButtonElement {
  const made = element("button", "btn", label);
  made.type = "button";
  made.addEventListener("click", onClick);
  return made;
}

function voiceRow(voice: ReportedVoice): HTMLTableRowElement {
  const row = element("tr");
  row.append(
    element("td", undefined, voice.name),
    element("td", undefined, voice.lang),
    element("td", undefined, voiceKind(voice)),
    element("td", undefined, voice.isDefault ? "default" : ""),
  );
  return row;
}

/**
 * The developer's view of the device: every voice it reports, a log of speech events, and a button
 * that copies both as one report. Collapsed behind a small footer link. Whether it is open is the
 * caller's to decide, so the URL can carry it.
 */
export function renderDiagnostics(root: HTMLElement, sources: DiagnosticsSources): Diagnostics {
  const entries: LogEntry[] = [];
  let dropped = 0;
  let tally: Tally = EMPTY_TALLY;
  let pending = false;

  const link = element("a", "foot-link", "Diagnostics");
  link.href = "#diagnostics";
  link.addEventListener("click", (event) => {
    event.preventDefault();
    sources.onOpenChange(true);
  });

  const panel = element("section", "diag");
  panel.id = "diagnostics";
  panel.setAttribute("aria-labelledby", "diag-title");
  panel.hidden = true;

  const title = element("h2", "diag-title", "Diagnostics");
  title.id = "diag-title";

  const summary = element("p", "diag-summary");
  const status = element("p", "diag-status");
  status.setAttribute("role", "status");

  const voicesTitle = element("h3", "diag-heading");
  const head = element("tr");
  for (const name of ["Name", "Language", "Type", ""]) head.append(element("th", undefined, name));
  const body = element("tbody");
  const table = element("table", "diag-voices");
  table.append(element("thead"), body);
  table.tHead?.append(head);
  const tableWrap = element("div", "diag-scroll");
  tableWrap.append(table);

  const log = element("pre", "diag-log");
  const fallback = element("textarea", "diag-fallback");
  fallback.readOnly = true;
  fallback.hidden = true;
  fallback.setAttribute("aria-label", "Report");

  const close = () => sources.onOpenChange(false);

  const copy = async () => {
    const report = reportText({
      userAgent: navigator.userAgent,
      speechSupported: sources.speechSupported,
      settings: sources.settings(),
      voices: sources.voices(),
      tally,
      log: entries,
      dropped,
    });

    try {
      await navigator.clipboard.writeText(report);
      fallback.hidden = true;
      status.textContent = "Report copied.";
    } catch {
      fallback.value = report;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      status.textContent = "Copying was blocked. The report is selected below to copy by hand.";
    }
  };

  const clear = () => {
    entries.length = 0;
    dropped = 0;
    tally = EMPTY_TALLY;
    status.textContent = "";
    fallback.hidden = true;
    show();
  };

  const actions = element("div", "buttons");
  actions.append(button("Copy report", copy), button("Clear log", clear), button("Close", close));

  panel.append(
    title,
    summary,
    actions,
    status,
    fallback,
    voicesTitle,
    tableWrap,
    element("h3", "diag-heading", "Event log"),
    log,
  );
  root.replaceChildren(link, panel);

  const showVoices = () => {
    const voices = sources.voices();
    voicesTitle.textContent = `Voices on this device (${voices.length})`;

    if (voices.length > 0) {
      body.replaceChildren(...voices.map(voiceRow));
      return;
    }

    const none = element("td", undefined, "No voices reported yet.");
    none.colSpan = 4;
    const row = element("tr");
    row.append(none);
    body.replaceChildren(row);
  };

  const show = () => {
    pending = false;
    summary.textContent = `Timing: ${timingSummary(tally)}. Utterances ${tally.utterances}, ` +
      `word events ${tally.wordEvents}, sentence events ${tally.sentenceEvents}, ` +
      `estimated ${tally.estimated}, errors ${tally.errors}.`;

    const lines = entries.map(logLine);
    if (dropped > 0) lines.unshift(`(${dropped} earlier entries dropped)`);
    log.textContent = lines.length === 0 ? "Nothing logged yet." : lines.join("\n");
    log.scrollTop = log.scrollHeight;
  };

  return {
    record(trace) {
      entries.push({ at: performance.now(), trace });
      tally = tallyWith(tally, trace);
      if (entries.length > MAX_ENTRIES) {
        entries.shift();
        dropped++;
      }

      if (panel.hidden || pending) return;
      pending = true;
      requestAnimationFrame(show);
    },

    refreshVoices() {
      if (!panel.hidden) showVoices();
    },

    setOpen(open) {
      panel.hidden = !open;
      link.hidden = open;
      if (!open) return;

      showVoices();
      show();
    },
  };
}
