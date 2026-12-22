const test = require("node:test");
const assert = require("node:assert");

const { matches } = require("../lib/store");

const notes = [
  { id: 1, text: "buy milk" },
  { id: 2, text: "call the bank" },
  { id: 3, text: "milk the almonds" },
];

test("search finds every note that contains the term", () => {
  const result = matches(notes, "milk");
  assert.strictEqual(result.length, 2);
});

test("search finds a single containing note", () => {
  const result = matches(notes, "bank");
  assert.strictEqual(result.length, 1);
  assert.strictEqual(result[0].id, 2);
});

test("search returns nothing when no note contains the term", () => {
  const result = matches(notes, "xyz");
  assert.strictEqual(result.length, 0);
});

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const cli = path.join(__dirname, "..", "notes.js");
function run(file, ...args) {
  return execFileSync("node", [cli, ...args], {
    env: { ...process.env, NOTES_FILE: file },
    encoding: "utf8",
  }).trim();
}
function tmpFile() {
  return path.join(fs.mkdtempSync(path.join(os.tmpdir(), "notes-")), "notes.json");
}

test("edit updates an existing note", () => {
  const f = tmpFile();
  run(f, "add", "hello");
  assert.match(run(f, "edit", "1", "world"), /Updated note #1/);
  assert.match(run(f, "list"), /world/);
});

test("edit on an unknown id reports not found instead of crashing", () => {
  const f = tmpFile();
  assert.match(run(f, "edit", "999", "x"), /No note #999 found/);
});

test("edit rejects missing id or empty text and keeps the note", () => {
  const f = tmpFile();
  run(f, "add", "keep me");
  assert.match(run(f, "edit", "1"), /Usage/);
  assert.match(run(f, "edit", "abc", "x"), /Usage/);
  assert.match(run(f, "list"), /keep me/);
});

test("a corrupted store is not silently overwritten", () => {
  const f = tmpFile();
  fs.writeFileSync(f, "{ not json");
  assert.throws(() => run(f, "add", "x"), /Could not read/);
  assert.strictEqual(fs.readFileSync(f, "utf8"), "{ not json");
});
