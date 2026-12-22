// The Strangest Gift Tag Under the Christmas Tree — make.fun entry
//
// Candidate tags brainstormed in this session (all original, written here):
//  1. To: Grandma, from your dentures: we're hiding in the fruitcake.
//     Merry Christmas — chew slowly.                                  (94)
//  2. To: Santa, from the chimney: knock next year. I'm still
//     coughing up soot and one elf.                                   (85)
//  3. To: Dad, from the dog: sorry about the turkey. This squeaky
//     toy is legally yours now.                                       (85)
//  4. To: my brother, from the last cookie: I have witnesses.
//     Eat me and Mom learns everything.                               (89)
//  5. To: the cat, from the Christmas tree: you win. Take this
//     ornament; stop climbing me at 3 a.m.                            (93)
//  6. To: Mom, from the shelf elf: I saw nothing. That vase was
//     already frightened before it fell.                              (92)
//  7. To: the reindeer, from the roof tiles: one of you owes us
//     an apology and a new gutter.                                    (86)
//  8. To: Uncle Ray, from your Secret Santa: these socks are red;
//     the white ones joined a gang.                                   (89)
//
// Winner: #1. Why: it reads as a gift tag instantly (To:/From:), the
// sender is impossible (dentures writing a tag), and it turns a familiar
// Christmas gift — the dense, much-joked-about fruitcake — into a hiding
// place with a real hazard attached. "Chew slowly" lands as both the
// punchline and a warning, so the whole implied story (lost dentures,
// a fruitcake nobody should bite into carelessly) is self-contained in
// 94 characters with no padding. The chimney and dog tags were close,
// but Santa/chimney and dog-ate-the-turkey setups are more familiar;
// dentures-in-fruitcake is the strangest, most specific image.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const TAG =
  "To: Grandma, from your dentures: we're hiding in the fruitcake. Merry Christmas — chew slowly.";

/** Validate the entry against the gate and the tag's own hygiene rules. */
function validate(tag: string): string[] {
  const errors: string[] = [];
  if (tag !== tag.trim()) errors.push("leading or trailing whitespace");
  if (tag.length < 1 || tag.length > 120)
    errors.push(`length ${tag.length} outside 1-120`);
  if (tag.trim().length === 0) errors.push("only whitespace");
  if (/[\r\n]/.test(tag)) errors.push("not a single line");
  if (/ {2,}/.test(tag) || /\t/.test(tag)) errors.push("not single-spaced");
  if (/https?:\/\/|www\.|\b\S+\.(com|net|org|io|gg|xyz)\b/i.test(tag))
    errors.push("contains a link");
  if (/@\w/.test(tag)) errors.push("contains a handle or email-like text");
  if (/#\w/.test(tag)) errors.push("contains a hashtag");
  if (/\S+@\S+\.\S+/.test(tag)) errors.push("contains an email address");
  if (/(\+?\d[\s().-]?){7,}\d/.test(tag))
    errors.push("contains a phone-like number");
  // The tag hangs under a Christmas tree, so it must carry an explicit
  // Christmas/holiday marker — a generic funny note is off-brief even
  // if it passes every hygiene rule above.
  if (!/\b(christmas|xmas|holiday|yuletide|noel)\b/i.test(tag))
    errors.push("no Christmas/holiday marker");
  // Doubled punctuation or a space before punctuation reads as a typo
  // on a handwritten tag and wastes characters from the 120 budget.
  if (/([.!?,;:])\1/.test(tag)) errors.push("doubled punctuation");
  if (/ [.!?,;:]/.test(tag)) errors.push("space before punctuation");
  return errors;
}

// Regression guard: the validator must reject every violation class,
// so a future edit to TAG cannot silently ship an invalid entry.
const violations: Array<[string, string]> = [
  ["", "empty"],
  ["   ", "whitespace only"],
  ["x".repeat(121), "over 120 characters"],
  [" padded tag", "leading whitespace"],
  ["two\nlines", "newline"],
  ["double  space", "double space"],
  ["see https://example.com now", "link"],
  ["hi @someone merry christmas", "handle"],
  ["merry #christmas everyone", "hashtag"],
  ["mail me at a@b.example please", "email"],
  ["call 555-123-4567 tonight", "phone-like number"],
  // Otherwise-clean tags that only the newer checks can catch:
  ["To: Grandma, from your dentures: chew slowly.", "no holiday marker"],
  ["Merry Christmas.. chew slowly.", "doubled punctuation"],
  ["Merry Christmas , chew slowly.", "space before punctuation"],
];
for (const [bad, label] of violations) {
  if (validate(bad).length === 0) {
    throw new Error(`validator regression: accepted ${label}: ${JSON.stringify(bad)}`);
  }
}

const errors = validate(TAG);
if (errors.length > 0) {
  throw new Error(`winning tag failed validation: ${errors.join("; ")}`);
}

const outPath = "/output/entry.txt";
try {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, TAG, "utf8");
  console.log(`wrote ${outPath}`);
} catch {
  writeFileSync("./entry.txt", TAG, "utf8");
  console.log("wrote ./entry.txt (fallback: /output not writable)");
}
console.log(TAG);
console.log(`${TAG.length} characters`);
