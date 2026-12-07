import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifest = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
  assert.equal(Object.keys(manifest[field] ?? {}).length, 0, `Unexpected ${field}`);
}
const temp = await mkdtemp(join(tmpdir(), "surface-release-"));
const npm = (...args) => [process.env.npm_execpath, ...args];
function run(args, cwd) {
  execFileSync(process.execPath, args, {cwd, stdio:"inherit"});
}
try {
  // npm pack invokes prepack, which builds the standalone HTML.
  run(npm("pack", "--offline", "--pack-destination", temp), root);
  const archive = join(temp, `${manifest.name}-${manifest.version}.tgz`);
  const consumer = join(temp, "consumer");
  await mkdir(consumer);
  await writeFile(join(consumer, "package.json"), '{"private":true,"type":"module"}');
  run(npm("install", "--offline", "--ignore-scripts", "--no-fund", "--no-audit", archive), consumer);
  const lock = JSON.parse(await readFile(join(consumer,"package-lock.json"), "utf8"));
  assert.deepEqual(Object.keys(lock.packages).sort(), ["", `node_modules/${manifest.name}`]);
  const installed = join(consumer, "node_modules", manifest.name);
  assert.deepEqual(await readFile(join(installed, "dist/index.html")), await readFile(join(root, "dist/index.html")));
  run(["--input-type=module", "-e", `
    import assert from "node:assert/strict";
    import { readFileSync } from "node:fs";
    import * as kit from "hybrid-surface-kit";
    import { icon } from "hybrid-surface-kit/icons";
    import { fileURLToPath } from "node:url";
    const entry = import.meta.resolve("hybrid-surface-kit");
    const declarations = readFileSync(new URL("index.d.ts", entry), "utf8");
    const names = Array.from(declarations.matchAll(/export function (\\w+)/g), match => match[1]);
    assert.deepEqual(Object.keys(kit).sort(), names.sort());
    assert.equal(typeof kit.actionMenu, "function");
    assert.equal(typeof kit.progress, "function");
    assert.equal(typeof icon, "function");
    assert.match(readFileSync(fileURLToPath(import.meta.resolve("hybrid-surface-kit/styles.css")), "utf8"), /\\.ss-button/);
  `], consumer);
  run([join(installed, "tools/gallery.js"), "--help"], consumer);
  console.log("Release check passed: offline install, standalone HTML, public imports, declarations and CLI.");
} finally {
  await rm(temp, {recursive:true, force:true});
}
