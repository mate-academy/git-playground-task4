const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const { matches, edit } = require("../lib/store");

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

test("edit returns false when the note does not exist", () => {
  assert.strictEqual(edit(-1, "new text"), false);
});

test("add without text shows the usage", () => {
  const cli = path.join(__dirname, "..", "notes.js");
  const result = spawnSync(process.execPath, [cli, "add"], { encoding: "utf8" });
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /^Usage: notes add/);
});

test("edit without new text shows the usage instead of blanking the note", () => {
  const cli = path.join(__dirname, "..", "notes.js");
  const result = spawnSync(process.execPath, [cli, "edit", "-1"], { encoding: "utf8" });
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /^Usage: notes edit/);
});
