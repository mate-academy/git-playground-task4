const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

// Use a throwaway notes file so the tests never touch the real notes.json.
// This must be set before lib/store is first required.
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "notes-test-"));
const tmpFile = path.join(tmpDir, "notes.json");
process.env.NOTES_FILE = tmpFile;

const store = require("../lib/store");
const { matches } = store;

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

// --- edit ---------------------------------------------------------------

function reset() {
  fs.rmSync(tmpFile, { force: true });
}

test("edit updates the text of an existing note", () => {
  reset();
  const note = store.add("old");
  assert.strictEqual(store.edit(note.id, "new"), true);
  assert.strictEqual(store.all()[0].text, "new");
});

test("edit returns false for an unknown id instead of throwing", () => {
  reset();
  store.add("a");
  assert.strictEqual(store.edit(99, "x"), false);
  assert.strictEqual(store.all()[0].text, "a");
});

test("edit returns false for a NaN id", () => {
  reset();
  store.add("a");
  assert.strictEqual(store.edit(Number("abc"), "x"), false);
});

test("CLI: edit on a missing note prints a message and exits cleanly", () => {
  reset();
  const run = spawnSync(process.execPath, [path.join(__dirname, "..", "notes.js"), "edit", "99", "x"], {
    env: { ...process.env, NOTES_FILE: tmpFile },
    encoding: "utf8",
  });
  assert.strictEqual(run.status, 0);
  assert.match(run.stdout, /No note #99 found/);
  assert.strictEqual(run.stderr, "");
});

test("CLI: edit without text prints usage and changes nothing", () => {
  reset();
  const note = store.add("keep me");
  const run = spawnSync(process.execPath, [path.join(__dirname, "..", "notes.js"), "edit", String(note.id)], {
    env: { ...process.env, NOTES_FILE: tmpFile },
    encoding: "utf8",
  });
  assert.match(run.stdout, /Usage: notes edit/);
  assert.strictEqual(store.all()[0].text, "keep me");
});

test.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));
