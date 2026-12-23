import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import assert from "node:assert/strict";

const cwd = mkdtempSync(join(tmpdir(), "chibinauts-sync-"));
const options = { cwd, encoding: "utf8", stdio: "pipe" };
const git = (...args) => execFileSync("git", args, options).trim();
const sync = (sha) =>
  execFileSync(process.execPath, [resolve(".github/release/sync.mjs"), sha], options).trim();
function write(path, value) {
  mkdirSync(dirname(join(cwd, path)), { recursive: true });
  writeFileSync(join(cwd, path), value + "\n");
}
function commit(message) {
  git("add", ".");
  git("commit", "-m", message);
  return git("rev-parse", "HEAD");
}
try {
  git("init", "-b", "main");
  git("config", "user.name", "Release test");
  git("config", "user.email", "test@example.invalid");
  git("config", "core.autocrlf", "false");
  const owned = [
    "vite.config.ts",
    ".github/workflows/pages.yml",
    "README.md",
    "AGENTS.md",
    ".gitattributes",
    ".npmrc",
    ".gitignore",
  ];
  const runtime = [
    "src/chibinauts/art/index.ts",
    "src/chibinauts/art/style.css",
    "src/chibinauts/art/sound.ts",
    "src/chibinauts/paint.ts",
    "src/chibinauts/wheel.ts",
    "src/chibinauts/product/features.ts",
    "scripts/chibinauts-check.mjs",
    "public/chibinauts/game.webmanifest",
  ];
  const terrain = "src/games/edition/terrain.ts";
  const art = "src/chibinauts/art/fonts.css";
  const runner = "scripts/level-study/run.mjs";
  const obsolete = "scripts/level-study/obsolete.mjs";
  const geometry = "scripts/level-study/geometry.mjs";
  write(terrain, "export const generation = 6;");
  write("index.html", '<script src="/src/main.ts" type="module"></script>');
  write(runner, 'import "./obsolete.mjs";');
  write(obsolete, "export const approach = 'old';");
  const base = commit("Base");
  for (const path of [...owned, ...runtime]) write(path, "upstream");
  write(terrain, "export const generation = 7;");
  write(art, "body { font-family: Nunito Sans, sans-serif; }");
  const next = commit("Upstream runtime change");
  write(runner, 'import "./geometry.mjs";');
  write(geometry, "export const approach = 'new';");
  git("rm", "--", obsolete);
  const tools = commit("Upstream tools only");
  assert.deepEqual(git("diff", "--name-only", next, tools).split("\n"), [
    geometry, obsolete, runner,
  ]);
  git("switch", "-c", "product", base);
  for (const path of owned) write(path, "product");
  write(".github/release/upstream", base);
  const product = commit("Product");
  const target = sync(next);
  assert.equal(sync(next), target);
  for (const path of ["index.html", terrain, art, ...runtime])
    assert.equal(git("rev-parse", "HEAD:" + path), git("rev-parse", next + ":" + path));
  const withTools = sync(tools);
  assert.equal(sync(tools), withTools);
  assert.notEqual(withTools, target);
  assert.equal(git("rev-parse", "HEAD:" + terrain), git("rev-parse", target + ":" + terrain));
  for (const path of [runner, geometry])
    assert.equal(git("rev-parse", "HEAD:" + path), git("rev-parse", tools + ":" + path));
  assert.equal(git("ls-files", "--", obsolete), "");
  for (const path of owned) assert.equal(git("show", "HEAD:" + path), "product");
  assert.equal(readFileSync(join(cwd, ".github/release/upstream"), "utf8").trim(), tools);
  assert.throws(() => sync(base)); // upstream rewind
  git("switch", "--detach", product);
  assert.equal(sync(next), target); // promotion can reproduce the exact staged build
  assert.equal(sync(tools), withTools);
  const before = git("rev-parse", "HEAD");
  git("switch", "-c", "modified-adapter");
  write("src/chibinauts/product/features.ts", "fork");
  commit("Unexpected divergence");
  assert.throws(() => sync(tools), /Shared paths differ/);
  git("switch", "--detach", before);
  write(terrain, "export const generation = 12;");
  assert.throws(() => sync(tools), /Use a clean checkout/);
  const local = commit("Local terrain edit");
  assert.throws(() => sync(tools), /Shared paths differ/);
  assert.equal(git("rev-parse", "HEAD"), local);
  console.log("Shared terrain and art, tool-only additions and deletions, protected paths and deterministic promotion passed");
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
