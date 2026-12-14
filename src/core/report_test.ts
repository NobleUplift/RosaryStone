import { assertEquals, assertStringIncludes } from "@std/assert";
import {
  EMPTY_TALLY,
  type LogEntry,
  logLine,
  type ReportInput,
  reportText,
  tallyWith,
  timingSummary,
  type Trace,
} from "./report.ts";

const queued: Trace = { kind: "queued", text: "Amen.", lang: "en-US", voice: "Ava", rate: 1 };
const word: Trace = { kind: "boundary", name: "word", charIndex: 4, charLength: 5, elapsed: 0.31 };

function tallied(...traces: Trace[]) {
  return traces.reduce(tallyWith, EMPTY_TALLY);
}

function input(overrides: Partial<ReportInput> = {}): ReportInput {
  return {
    userAgent: "TestBrowser/1.0",
    speechSupported: true,
    settings: { spoken: "ja", follow: "en" },
    voices: [],
    tally: EMPTY_TALLY,
    log: [],
    dropped: 0,
    ...overrides,
  };
}

Deno.test("a device that reports word positions is told apart from one being estimated", () => {
  assertEquals(timingSummary(tallied(queued, { kind: "start" }, word)), "device-reported");
  assertEquals(
    timingSummary(tallied(queued, { kind: "start" }, { kind: "estimating", afterMs: 700 })),
    "estimated",
  );
  assertEquals(
    timingSummary(tallied(queued, word, queued, { kind: "estimating", afterMs: 700 })),
    "mixed",
  );
  assertEquals(timingSummary(EMPTY_TALLY), "nothing spoken yet");
});

Deno.test("sentence events do not count as word positions", () => {
  const tally = tallied(queued, { ...word, name: "sentence" });

  assertEquals(tally.wordEvents, 0);
  assertEquals(tally.sentenceEvents, 1);
  assertEquals(timingSummary(tally), "none yet");
});

Deno.test("an utterance cut short by Stop is logged but not counted as an error", () => {
  assertEquals(tallied({ kind: "error", error: "interrupted" }).errors, 0);
  assertEquals(tallied({ kind: "error", error: "synthesis-failed" }).errors, 1);
  assertEquals(tallied({ kind: "error", error: "" }).errors, 1);
});

Deno.test("a log line shows where the device says the voice is", () => {
  const line = logLine({ at: 1234, trace: word });

  assertStringIncludes(line, "1.23s");
  assertStringIncludes(line, "char=4");
  assertStringIncludes(line, "len=5");
});

Deno.test("an error without a reason says so rather than printing nothing", () => {
  assertStringIncludes(logLine({ at: 0, trace: { kind: "error", error: "" } }), "no reason given");
});

Deno.test("the report lists every voice with its language and whether it is on device", () => {
  const report = reportText(input({
    voices: [
      { name: "Kyoko", lang: "ja-JP", local: true, isDefault: true },
      { name: "Google 日本語", lang: "ja-JP", local: false, isDefault: false },
      { name: "Thomas", lang: "fr-FR", local: true, isDefault: false },
    ],
  }));

  assertStringIncludes(report, "Voices (3):");
  assertStringIncludes(report, "Kyoko | ja-JP | on device | default");
  assertStringIncludes(report, "Google 日本語 | ja-JP | online");
  assertStringIncludes(report, "Thomas | fr-FR | on device");
});

Deno.test("the report carries the browser, the settings and the whole log", () => {
  const log: LogEntry[] = [{ at: 10, trace: queued }, { at: 20, trace: word }];
  const report = reportText(input({ log, tally: tallied(queued, word), dropped: 3 }));

  assertStringIncludes(report, "TestBrowser/1.0");
  assertStringIncludes(report, '"spoken":"ja"');
  assertStringIncludes(report, "Timing: device-reported");
  assertStringIncludes(report, "3 earlier entries dropped");
  for (const entry of log) assertStringIncludes(report, logLine(entry));
});
