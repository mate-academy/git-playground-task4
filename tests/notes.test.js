const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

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

// Runs a copy of the app holding one note, so the real notes.json is never touched.
function appWithOneNote(t) {
  const root = path.join(__dirname, "..");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "notes-cli-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(root, "lib"), path.join(dir, "lib"), { recursive: true });
  fs.copyFileSync(path.join(root, "notes.js"), path.join(dir, "notes.js"));

  const run = (...args) =>
    execFileSync(process.execPath, [path.join(dir, "notes.js"), ...args], {
      cwd: dir,
      encoding: "utf8",
    }).trim();

  run("add", "buy milk");
  return run;
}

test("edit changes the text of a note", (t) => {
  const run = appWithOneNote(t);
  assert.strictEqual(run("edit", "1", "buy", "bread"), "Updated note #1");
  assert.strictEqual(run("list"), "#1  buy bread");
});

test("edit reports a missing note and changes nothing", (t) => {
  const run = appWithOneNote(t);
  assert.strictEqual(run("edit", "99", "hello"), "No note #99 found");
  assert.strictEqual(run("list"), "#1  buy milk");
});

test("edit rejects a malformed ID and changes nothing", (t) => {
  const run = appWithOneNote(t);
  for (const id of ["abc", "0", "-1", "1.5", "0x1"]) {
    assert.strictEqual(run("edit", id, "hello"), "Usage: notes edit <id> <text>");
  }
  assert.strictEqual(run("list"), "#1  buy milk");
});

test("edit without text keeps the note", (t) => {
  const run = appWithOneNote(t);
  assert.strictEqual(run("edit", "1"), "Usage: notes edit <id> <text>");
  assert.strictEqual(run("edit", "1", "   "), "Usage: notes edit <id> <text>");
  assert.strictEqual(run("list"), "#1  buy milk");
});
