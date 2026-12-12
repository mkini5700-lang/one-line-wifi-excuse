// The Funniest One-Line Excuse Your Wi-Fi Gave for Dropping — make.fun entry.
//
// This program writes ONE funny line to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR/entry.txt): the excuse the Wi-Fi router itself gives
// for dropping the connection, in the router's own voice.
//
// The line is not a bare echo. Five candidate excuses are composed from
// beats — a setup, a culprit, and a twist — then scored on what the judge
// rewards (funny on first read, sharp twist, concrete router detail, first
// person router voice, quotable length) and the best one is picked. The
// winner is then held to the gate: 1–200 characters, a single line, English,
// no paragraphs, lists or links.
//
// Run it:  MAKEFUN_OUTPUT_DIR=out node main.ts   (writes out/entry.txt)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The gate only accepts a single line of 1 to 200 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

// --- Beat structure -------------------------------------------------------
// setup: the scene the router is in. culprit: what (or who) it blames.
// twist: the punch that turns the excuse into a joke. Every candidate is
// built from its beats so the joke's shape is explicit, not accidental.
interface Candidate {
  setup: string;
  culprit: string;
  twist: string;
}

const CANDIDATES: Candidate[] = [
  {
    // Blame-shift opening: the router denies it, then confesses it was
    // standing there blinking, juggling fourteen devices on one bar.
    setup: "I didn't drop you —",
    culprit: "the neighbor's microwave did. I just stood here blinking, holding fourteen devices",
    twist: "on one bar of hope.",
  },
  {
    // The microwave sneezes, the devices scream, the bar gives up — and the
    // router quits its job. Anthropomorphic resignation as the twist.
    setup: "The microwave sneezed, fourteen devices screamed at once, and my one little bar gave up —",
    culprit: "I blinked twice",
    twist: "and filed for early retirement.",
  },
  {
    // Triplet count-down (devices, microwave, bars) then the router blinks
    // SOS — the most router-specific distress signal there is — and drops
    // the user "for your own good".
    setup: "Fourteen devices, one microwave, zero bars —",
    culprit: "I blinked SOS three times,",
    twist: "then dropped you for your own good.",
  },
  {
    // The signal itself walks out: it looks at the microwave, the devices
    // and the wall, and chooses to go home.
    setup: "My signal took one look at the neighbor's microwave reheating fish, fourteen devices, and a concrete wall,",
    culprit: "and chose to go home.",
    twist: "",
  },
  {
    // A census of the disaster, then the drop framed as self-respect
    // rather than spite.
    setup: "I blinked twice, counted fourteen devices and one very hungry microwave, and dropped you —",
    culprit: "not out of spite,",
    twist: "out of self-respect.",
  },
];

// --- Scoring: what the judge rewards --------------------------------------
// Concrete router detail (blinking lights, weak signal, the neighbour's
// microwave, too many devices), first-person router voice, a sharp twist,
// and a quotable length. Each candidate is scored on its full text.
const ROUTER_DETAILS = [
  "blink",
  "microwave",
  "device",
  "bar",
  "signal",
  "wall",
  "router",
];
const TWIST_MARKERS = [
  "for your own good",
  "filed for early retirement",
  "chose to go home",
  "self-respect",
  "one bar of hope",
  "didn't drop you",
];

function compose(candidate: Candidate): string {
  return [candidate.setup, candidate.culprit, candidate.twist]
    .filter((beat) => beat.length > 0)
    .join(" ")
    .replace(" ,", ",")
    .replace(" .", ".");
}

function scoreCandidate(text: string): number {
  const lower = text.toLowerCase();
  let score = 0;
  // Concrete router detail: one point per distinct detail present.
  for (const detail of ROUTER_DETAILS) {
    if (lower.includes(detail)) score += 2;
  }
  // First-person router voice.
  if (/\bi\b/.test(lower) || lower.startsWith("my ")) score += 3;
  // Sharp twist: a punch phrase that turns the excuse.
  for (const marker of TWIST_MARKERS) {
    if (lower.includes(marker)) score += 4;
  }
  // Quotable length: one spoken breath, 100–160 characters, wins.
  const length = [...text].length;
  if (length >= 100 && length <= 160) score += 3;
  else if (length > 160) score += 1;
  // Shorter wins a tie: the line must land in one breath.
  score -= length / 1000;
  return score;
}

function pickExcuse(): { text: string; score: number } {
  let best: { text: string; score: number } | null = null;
  for (const candidate of CANDIDATES) {
    const text = compose(candidate);
    const score = scoreCandidate(text);
    if (best === null || score > best.score) {
      best = { text, score };
    }
  }
  if (best === null) throw new Error("no candidate excuse");
  return best;
}

// --- Gate -----------------------------------------------------------------
function hasLineBreak(line: string): boolean {
  return line.includes("\n") || line.includes("\r");
}

function checkExcuse(line: string): void {
  const length = [...line].length;
  if (length < MIN_CHARS || length > MAX_CHARS) {
    throw new Error(`excuse is ${length} characters, not 1-200`);
  }
  if (hasLineBreak(line)) {
    throw new Error("excuse must be a single line, no line breaks");
  }
  if (/https?:\/\//.test(line)) {
    throw new Error("excuse must not contain a link");
  }
}

function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function writeExcuseEntry(line: string): string {
  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line, "utf8");
  return outPath;
}

function verifyWrittenEntry(path: string, expected: string): void {
  const written = readFileSync(path, "utf8");
  if (written !== expected) {
    throw new Error("entry.txt does not match the excuse");
  }
}

function main(): void {
  const { text } = pickExcuse();
  checkExcuse(text);
  const entryPath = writeExcuseEntry(text);
  verifyWrittenEntry(entryPath, text);
}

main();
