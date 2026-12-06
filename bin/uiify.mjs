#!/usr/bin/env node
// `npx @gunkin/uiify init`: copy the skill from this installed package and write the AGENTS.md section.
// `canvas …` and `check …` belong to the dev package @gunkin/uiify-canvas: this bin runs its `uiify-canvas`.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const USAGE = `usage: npx @gunkin/uiify <command>
  init [--force] [--no-install]
                     copies the uiify skill and writes the AGENTS.md section, then sets up the live canvas:
                     design folder, the \`uiify-canvas\` script (npm run uiify-canvas), the .claude/launch.json preview
                     that runs it, the uiify-canvas skill (/uiify-canvas), @gunkin/uiify-canvas dev package
                     (--no-install skips the package install; --force also replaces an edited uiify-canvas skill)
  canvas <command>   the live canvas (start [--port N], draw, stream, …), from @gunkin/uiify-canvas
  check [args]       checks the generated views against their specs, from @gunkin/uiify-canvas`;
const [command, ...flags] = process.argv.slice(2);

/** The `uiify-canvas` bin of the dev package the project in this folder installed, or null. */
function canvasBin() {
  try {
    const manifest = createRequire(join(process.cwd(), "package.json")).resolve(
      "@gunkin/uiify-canvas/package.json",
    );
    const { bin } = JSON.parse(readFileSync(manifest, "utf8"));
    return join(dirname(manifest), typeof bin === "string" ? bin : bin["uiify-canvas"]);
  } catch {
    return null;
  }
}

if (command === "canvas" || command === "check") {
  const bin = canvasBin();
  if (!bin) {
    console.error("uiify canvas needs the dev package: npm i -D @gunkin/uiify-canvas");
    process.exitCode = 1;
  } else {
    const child = spawn(
      process.execPath,
      [bin, ...(command === "check" ? ["check"] : []), ...flags],
      { stdio: "inherit" },
    );
    for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
    child.on("exit", (code, signal) => {
      process.exitCode = code ?? (signal ? 1 : 0);
    });
  }
} else if (
  command !== "init" ||
  flags.some((flag) => flag !== "--force" && flag !== "--no-install")
) {
  console.error(USAGE);
  process.exitCode = 2;
} else {
  const { syncAgents } = await import("../skills/uiify/scripts/sync-agents.mjs");
  const root = process.cwd();
  process.exitCode = await syncAgents({
    root,
    write: true,
    install: true,
    force: flags.includes("--force"),
  });
  if (!process.exitCode) {
    const { initCanvas } = await import("./init-canvas.mjs");
    for (const line of await initCanvas({
      root,
      install: !flags.includes("--no-install"),
      force: flags.includes("--force"),
    }))
      console.log(`uiify: ${line}`);
  }
}
