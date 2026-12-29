const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Runs the CLI from a temporary copy so the real notes.json is never touched.
function setup(t) {
  const root = path.join(__dirname, "..");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.copyFileSync(path.join(root, "notes.js"), path.join(dir, "notes.js"));
  fs.cpSync(path.join(root, "lib"), path.join(dir, "lib"), { recursive: true });
  const run = (...args) =>
    execFileSync(process.execPath, [path.join(dir, "notes.js"), ...args], {
      encoding: "utf8",
    }).trim();
  run("add", "buy milk");
  return run;
}

test("edit updates an existing note", (t) => {
  const run = setup(t);
  assert.strictEqual(run("edit", "1", "buy", "bread"), "Updated note #1");
  assert.strictEqual(run("list"), "#1  buy bread");
});

test("edit reports a note that does not exist", (t) => {
  const run = setup(t);
  assert.strictEqual(run("edit", "99", "hi"), "No note #99 found");
  assert.strictEqual(run("list"), "#1  buy milk");
});

test("edit without text keeps the note", (t) => {
  const run = setup(t);
  assert.strictEqual(run("edit", "1"), "Usage: notes edit <id> <new text>");
  assert.strictEqual(run("list"), "#1  buy milk");
});
