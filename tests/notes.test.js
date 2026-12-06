const test = require("node:test");
const assert = require("node:assert");

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Must be set before store is loaded so tests never touch the real notes.json.
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "notes-")), "notes.json");
process.env.NOTES_FILE = tmp;

const { matches, add, all, edit } = require("../lib/store");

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

test("edit changes the text of an existing note", () => {
  const { id } = add("old text");
  assert.strictEqual(edit(id, "new text"), true);
  assert.strictEqual(all().find((n) => n.id === id).text, "new text");
});

test("edit returns false for an unknown id", () => {
  assert.strictEqual(edit(999, "x"), false);
});

test.after(() => fs.rmSync(path.dirname(tmp), { recursive: true }));
