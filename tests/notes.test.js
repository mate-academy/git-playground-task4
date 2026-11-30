const test = require("node:test");
const assert = require("node:assert");

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Use a throwaway file so tests never touch the real notes.json.
// Must be set before the store module is loaded.
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "notes-test-"));
process.env.NOTES_FILE = path.join(TMP_DIR, "notes.json");

const store = require("../lib/store");
const { matches } = store;

test.beforeEach(() => {
  fs.rmSync(process.env.NOTES_FILE, { force: true });
});

test.after(() => {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
});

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

test("edit updates the text of an existing note", () => {
  const note = store.add("buy milk");
  assert.strictEqual(store.edit(note.id, "buy oat milk"), true);
  assert.strictEqual(store.all()[0].text, "buy oat milk");
});

test("edit returns false and changes nothing for an unknown id", () => {
  store.add("buy milk");
  assert.strictEqual(store.edit(999, "nope"), false);
  assert.strictEqual(store.all()[0].text, "buy milk");
});

test("edit does not throw when the store is empty", () => {
  assert.doesNotThrow(() => store.edit(1, "nope"));
});
