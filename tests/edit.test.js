const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const root = path.join(__dirname, "..");

// Copies the app into a temp directory so tests never touch the real notes.json.
// The copy starts with a single note: #1 "buy milk".
function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(root, "lib"), path.join(dir, "lib"), { recursive: true });
  fs.copyFileSync(path.join(root, "notes.js"), path.join(dir, "notes.js"));

  const run = (...args) =>
    execFileSync(process.execPath, [path.join(dir, "notes.js"), ...args], {
      encoding: "utf8",
      stdio: "pipe",
    }).trim();
  const read = () => fs.readFileSync(path.join(dir, "notes.json"), "utf8");

  run("add", "buy milk");
  return { run, read };
}

test("edit replaces the text of an existing note", (t) => {
  const { run, read } = setup(t);

  assert.strictEqual(run("edit", "1", "buy", "oat", "milk"), "Updated note #1");
  assert.deepStrictEqual(JSON.parse(read()).notes, [{ id: 1, text: "buy oat milk" }]);
});

test("edit reports a missing note and changes nothing", (t) => {
  const { run, read } = setup(t);
  const before = read();

  assert.strictEqual(run("edit", "99", "new text"), "No note #99 found");
  assert.strictEqual(read(), before);
});

test("edit handles a non-numeric id without crashing", (t) => {
  const { run, read } = setup(t);
  const before = read();

  assert.strictEqual(run("edit", "abc", "new text"), "No note #NaN found");
  assert.strictEqual(read(), before);
});

for (const [name, args] of [
  ["no arguments", []],
  ["no text", ["1"]],
  ["blank text", ["1", "   "]],
]) {
  test(`edit with ${name} shows usage and changes nothing`, (t) => {
    const { run, read } = setup(t);
    const before = read();

    assert.strictEqual(run("edit", ...args), "Usage: notes edit <id> <text>");
    assert.strictEqual(read(), before);
  });
}
