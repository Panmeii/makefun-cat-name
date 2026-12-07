// Your Cat's Name and Why It's Called That: One Line
// u-jackxyz72-your-cat-s-name-and-why-it-s-called-that-8294ccb0
//
// Writes a single line — the cat's name and the story behind it — to
// <output dir>/entry.txt, then verifies it against the competition gate
// before exiting:
//   - UTF-8 text, 1 to 280 characters
//   - not only whitespace
//   - exactly one line
//   - names the cat and gives the reason ("because")
// Any gate failure exits non-zero so the entry is never shipped invalid.
//
// Output directory: MAKEFUN_OUTPUT_DIR, defaulting to "output"
// (the grading sandbox mounts it as /output).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Her name is Toast, because she was found asleep under a cafe toaster, warm, grey, and already stealing crumbs.";

const MAX_CHARS = 280;

function fail(message) {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// --- Verification stage (original, written for this entry) ---
// The gate grades what the program wrote, so re-read entry.txt from disk
// and run every check against those bytes; LINE is only what we intended
// to write.
const text = readFileSync(outPath, "utf8");
if (text !== LINE) {
  fail("file on disk differs from the intended line");
}

// 1. Length: 1..280 characters.
if (text.length < 1 || text.length > MAX_CHARS) {
  fail(`length ${text.length} chars is outside 1..${MAX_CHARS}`);
}

// 2. Non-empty after trimming whitespace.
if (text.trim().length === 0) {
  fail("entry is only whitespace");
}

// 3. Exactly one line: no newline characters anywhere.
if (/[\r\n]/.test(text)) {
  fail("entry contains a line break; it must be a single line");
}

// 4. It names the cat and gives the reason behind the name.
if (!/toast/i.test(text)) {
  fail("entry does not name the cat");
}
if (!/\bbecause\b/i.test(text)) {
  fail("entry does not give the reason for the name");
}

// 5. Valid UTF-8 round-trip.
const roundTrip = Buffer.from(text, "utf8").toString("utf8");
if (roundTrip !== text) {
  fail("entry is not valid UTF-8");
}

// 6. No doubled spaces (a sign of a broken edit).
if (/ {2,}/.test(text)) {
  fail("entry contains doubled spaces");
}

// 7. No leading or trailing whitespace.
if (text !== text.trim()) {
  fail("entry has leading or trailing whitespace");
}

// 8. Parent revision: the name must come before the reason — "Her name
// is X, because ..." — so the line reads as a name first, story second,
// not a story that happens to mention a name.
if (text.search(/toast/i) > text.search(/\bbecause\b/i)) {
  fail("the cat's name must come before the reason");
}

// 9. Parent revision: the line is one finished sentence, so it must end
// with a full stop.
if (!text.endsWith(".")) {
  fail("entry does not end with a full stop");
}

// 10. Parent revision: no control characters (tabs, etc.) may sneak in.
if (/[\u0000-\u001f]/.test(text)) {
  fail("entry contains control characters");
}

console.log(`wrote ${outPath} (${text.length} chars, 1 line)`);
console.log(text);
