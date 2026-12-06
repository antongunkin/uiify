// `uiify init`, the live canvas part: the design folder, the `uiify-canvas` script and the preview entry that runs it,
// the uiify-canvas skill and the dev package.
// Every step is idempotent: running init twice changes nothing the second time.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { appendFile, copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";

const DEFAULT_DESIGN = "src/uiify";
/** The script that starts the canvas: `npm run uiify-canvas` (the preview entry and the skill run it too). */
const SCRIPT = { name: "uiify-canvas", command: "uiify-canvas start" };
const THEME = `/* The brand of this project: shadcn / Tailwind v4 role variables (--primary, --radius, ...).
   The canvas and the app both import this file. Values arrive with the Brand page on the canvas or from the agent. */
@layer base {
  :root {
  }

  .dark {
  }
}
`;
const INSTALLERS = [
  ["package-lock.json", "npm", ["i", "-D"]],
  ["pnpm-lock.yaml", "pnpm", ["add", "-D"]],
  ["yarn.lock", "yarn", ["add", "-D"]],
  ["bun.lockb", "bun", ["add", "-d"]],
  ["bun.lock", "bun", ["add", "-d"]],
];
/** Where a shadcn project keeps its theme (the first that has `--primary` is "uiify.globals"; the file is never edited). */
const GLOBALS_CANDIDATES = [
  "app/globals.css",
  "src/app/globals.css",
  "src/index.css",
  "src/styles/globals.css",
];
const DEV_PACKAGE = "@gunkin/uiify-canvas";

async function writeIfMissing(path, content) {
  if (existsSync(path)) return false;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
  return true;
}

/**
 * Sets up the project in `root` for the live canvas. Returns what it did, one human-readable line each. `force`
 * replaces a uiify-canvas skill edited locally.
 */
export async function initCanvas({ root, install = true, force = false }) {
  const done = [];
  const rel = (path) => relative(root, path) || ".";
  const [, manager, addArgs] =
    INSTALLERS.find(([lock]) => existsSync(join(root, lock))) ?? INSTALLERS[0];

  // 1. The design folder setting.
  const manifestPath = join(root, "package.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (!manifest.uiify?.design) {
    manifest.uiify = { ...manifest.uiify, design: DEFAULT_DESIGN };
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    done.push(`package.json: uiify.design = "${DEFAULT_DESIGN}"`);
  }
  const design = join(root, manifest.uiify.design);
  if (!manifest.uiify.globals) {
    const found = GLOBALS_CANDIDATES.find(
      (candidate) =>
        existsSync(join(root, candidate)) &&
        readFileSync(join(root, candidate), "utf8").includes("--primary"),
    );
    if (found) {
      manifest.uiify = { ...manifest.uiify, globals: found };
      await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
      done.push(
        `package.json: uiify.globals = "${found}" (the canvas loads it before theme.css; init never edits it)`,
      );
    }
  }

  // 2. The script that starts the canvas.
  if (!manifest.scripts?.[SCRIPT.name]) {
    manifest.scripts = { ...manifest.scripts, [SCRIPT.name]: SCRIPT.command };
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    done.push(
      `package.json: scripts.${SCRIPT.name} = "${SCRIPT.command}" (${manager} run ${SCRIPT.name})`,
    );
  }

  // 3. The design folder.
  if (await writeIfMissing(join(design, "theme.css"), THEME))
    done.push(`${rel(join(design, "theme.css"))}: brand theme stub`);
  for (const folder of ["pages", "blocks"]) {
    if (await writeIfMissing(join(design, folder, ".gitkeep"), ""))
      done.push(`${rel(join(design, folder))}/ created`);
  }

  // 4. .gitignore.
  const ignorePath = join(root, ".gitignore");
  const ignore = existsSync(ignorePath) ? await readFile(ignorePath, "utf8") : "";
  if (!ignore.split(/\r?\n/).some((line) => line.trim().replace(/^\//, "") === ".uiify/")) {
    await appendFile(ignorePath, `${ignore === "" || ignore.endsWith("\n") ? "" : "\n"}.uiify/\n`);
    done.push(".gitignore: .uiify/");
  }

  // 5. The preview entry Claude Code's browser pane starts the canvas from: the same script.
  const preview = {
    name: SCRIPT.name,
    runtimeExecutable: manager,
    runtimeArgs: ["run", SCRIPT.name],
    port: 5310,
  };
  const launchPath = join(root, ".claude/launch.json");
  const launch = existsSync(launchPath)
    ? JSON.parse(await readFile(launchPath, "utf8"))
    : { version: "0.0.1", configurations: [] };
  launch.configurations ??= [];
  if (!launch.configurations.some((configuration) => configuration.name === preview.name)) {
    launch.configurations.push(preview);
    await mkdir(dirname(launchPath), { recursive: true });
    await writeFile(launchPath, `${JSON.stringify(launch, null, 2)}\n`);
    done.push(`.claude/launch.json: ${preview.name} preview (${manager} run ${SCRIPT.name})`);
  }

  // 6. The dev package, with the project's package manager: first, so a fresh init finds the skill it ships.
  const installed = { ...manifest.dependencies, ...manifest.devDependencies };
  if (install && !installed[DEV_PACKAGE]) {
    const result = spawnSync(manager, [...addArgs, DEV_PACKAGE], { cwd: root, stdio: "inherit" });
    if (result.status === 0) done.push(`${manager} ${addArgs.join(" ")} ${DEV_PACKAGE}`);
    else
      done.push(`install failed: run \`${manager} ${addArgs.join(" ")} ${DEV_PACKAGE}\` yourself`);
  }

  // 7. The skill, from the installed dev package. A copy that differs from the package's (edited locally) is kept
  // unless `force`.
  let skillSource = null;
  try {
    skillSource = join(
      dirname(createRequire(manifestPath).resolve(`${DEV_PACKAGE}/package.json`)),
      "skill/SKILL.md",
    );
  } catch {
    done.push(
      `skill: ${DEV_PACKAGE} is not installed yet; run uiify init again after installing it`,
    );
  }
  if (skillSource && existsSync(skillSource)) {
    const content = await readFile(skillSource, "utf8");
    for (const [directory, invocation] of [
      [".claude", "/uiify-canvas"],
      [".agents", "$uiify-canvas"],
    ]) {
      const path = `${directory}/skills/uiify-canvas/SKILL.md`;
      const target = join(root, path);
      const exists = existsSync(target);
      if (exists && (await readFile(target, "utf8")) === content) continue;
      if (exists && !force) {
        done.push(`${path} edited locally; run with --force to replace`);
        continue;
      }
      await mkdir(dirname(target), { recursive: true });
      await copyFile(skillSource, target);
      done.push(`${path} (${invocation})${exists ? " (replaced the edited copy)" : ""}`);
    }
  }
  return done;
}
