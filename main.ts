// Balanced brackets checker: for each LF-ended line of the input file, write
// `true` when its brackets are balanced and properly nested, else `false`.
//
// Only the six ASCII bracket characters ( ) [ ] { } count; every other byte is
// ignored. Because every non-bracket byte of valid UTF-8 is either ASCII
// non-bracket or a lead/continuation byte >= 0x80, working on the raw bytes is
// exactly working on the characters: no bracket byte ever appears inside a
// multi-byte sequence. A line ends at LF only, so no other separator is
// treated as a line break.
//
// The program reads /input/<id>.in and writes /output/<id>.out. The
// MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR variables only exist so the same
// program can be run against the kit's public examples on a dev machine;
// the grader runs it with neither set.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const inputName = readdirSync(inputDir).find((name) => name.endsWith('.in'));
if (inputName === undefined) throw new Error(`no .in file under ${inputDir}`);
const id = inputName.slice(0, -'.in'.length);
const data = readFileSync(join(inputDir, inputName));

const OPENERS: Record<number, number> = { 0x28: 0x29, 0x5b: 0x5d, 0x7b: 0x7d };
const CLOSERS = new Set([0x29, 0x5d, 0x7d]);
const LF = 0x0a;

const open: number[] = []; // the closer each open bracket still waits for
let matched = true; // no closer went unmatched or crossed a kind
const answers: string[] = [];
const answer = (): string => (matched && open.length === 0 ? 'true\n' : 'false\n');

for (let i = 0; i < data.length; i += 1) {
  const byte = data[i];
  if (byte === LF) {
    answers.push(answer());
    open.length = 0;
    matched = true;
    continue;
  }
  const closer = OPENERS[byte];
  if (closer !== undefined) {
    open.push(closer);
  } else if (CLOSERS.has(byte)) {
    if (open.length === 0 || open[open.length - 1] !== byte) {
      matched = false; // unmatched closer, or the kinds cross
    } else {
      open.pop();
    }
  }
  // every other byte is ignored
}

// The brief guarantees a trailing LF; if one were missing, answer the last line.
if (data.length > 0 && data[data.length - 1] !== LF) answers.push(answer());

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, `${id}.out`), answers.join(''));
