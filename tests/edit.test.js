const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

test("edit updates existing notes and safely handles missing input or IDs", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "notes-edit-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(__dirname, "..", "lib"), path.join(dir, "lib"), { recursive: true });
  const cli = path.join(dir, "notes.js");
  fs.copyFileSync(path.join(__dirname, "..", "notes.js"), cli);
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { encoding: "utf8" }).trim();

  run("add", "Original");
  assert.equal(run("edit", "1", "Updated"), "Updated note #1");
  assert.equal(run("edit", "999", "Missing"), "No note #999 found");
  assert.equal(run("edit", "1"), "Usage: notes edit <id> <text>");
  assert.equal(run("edit", "invalid", "Text"), "Usage: notes edit <id> <text>");
  assert.equal(run("list"), "#1  Updated");
});
