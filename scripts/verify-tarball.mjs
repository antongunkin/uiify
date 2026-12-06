import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const textExtensions = new Set([
  ".css",
  ".d.ts",
  ".js",
  ".json",
  ".map",
  ".md",
  ".mjs",
  ".ts",
  ".tsx",
]);

const allowedPath =
  /^(?:README\.md|LICENSE|package\.json|bin\/(?:uiify|init-canvas)\.mjs|(?:dist|agents)\/.+|skills\/uiify\/(?:SKILL\.md|version\.json|scripts\/(?:lint|static|agents-section|check-screens|screens|project-css|sync-agents|project-catalog)\.mjs|references\/(?:(?:agents-rules|claude-rules|editor-lint)\.md|(?:elements|laws|compositions|guides)\/[a-z0-9-]+\.md)))$/;
const credentialLike = [
  /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/i,
  /\bnpm_[A-Za-z0-9]{8,}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
];

export function assertPackFiles(files) {
  const unexpected = files.filter((file) => {
    const path = typeof file === "string" ? file : file.path;
    return typeof path !== "string" || !allowedPath.test(path.replace(/^package\//, ""));
  });
  assert.equal(
    unexpected.length,
    0,
    `unexpected files in npm tarball: ${unexpected.map((file) => (typeof file === "string" ? file : file.path)).join(", ")}`,
  );
}

// The shipped skill carries curated rules only; the owner's reasons, decisions and examples stay inside the harness.
const ownerMaterial = [
  /\/tmp\//,
  /[\u0400-\u04ff]/,
  /Owner reason/i,
  /calibration_pair/,
  /\bpair-\d+\b/,
  /^(?:why|decision):/m,
];

export function assertNoOwnerMaterial(entries) {
  for (const entry of entries) {
    if (!entry.path.replaceAll("\\", "/").startsWith("skills/")) continue;
    const match = ownerMaterial.find((pattern) => pattern.test(entry.text));
    assert.equal(match, undefined, `owner calibration material in ${entry.path}`);
  }
}

export function assertNoSecrets(entries) {
  for (const entry of entries) {
    const match = credentialLike.find((pattern) => pattern.test(entry.text));
    assert.equal(match, undefined, `credential-like content in ${entry.path}`);
  }
}

async function run(command, args, options = {}) {
  return execFileAsync(command, args, { cwd: packageRoot, ...options });
}

async function collectTextFiles(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    const relative = join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...(await collectTextFiles(path, relative)));
    else if (textExtensions.has(resolve(entry.name).slice(resolve(entry.name).lastIndexOf(".")))) {
      files.push({ path: relative, text: await readFile(path, "utf8") });
    }
  }
  return files;
}

async function main() {
  const temporaryRoot = await mkdtemp(join(tmpdir(), "uiify-tarball-"));
  try {
    const packDirectory = join(temporaryRoot, "pack");
    const extractDirectory = join(temporaryRoot, "extract");
    const consumerDirectory = join(temporaryRoot, "consumer");
    await Promise.all([
      import("node:fs/promises").then(({ mkdir }) => mkdir(packDirectory)),
      import("node:fs/promises").then(({ mkdir }) => mkdir(extractDirectory)),
      import("node:fs/promises").then(({ mkdir }) => mkdir(consumerDirectory)),
    ]);

    const { stdout } = await run("npm", [
      "pack",
      "--json",
      "--ignore-scripts",
      "--pack-destination",
      packDirectory,
    ]);
    const report = JSON.parse(stdout);
    const packed = report[0];
    assert.ok(packed?.filename, "npm pack did not return a tarball filename");
    assertPackFiles(packed.files ?? []);

    const tarball = join(packDirectory, packed.filename);
    await run("tar", ["-xzf", tarball, "-C", extractDirectory]);
    const packageDirectory = join(extractDirectory, "package");
    const textFiles = await collectTextFiles(packageDirectory);
    assertNoSecrets(textFiles);
    assertNoOwnerMaterial(textFiles);

    await run(
      "npm",
      [
        "install",
        "--ignore-scripts",
        "--no-package-lock",
        "--prefix",
        consumerDirectory,
        tarball,
        "react@19.3.0",
        "react-dom@19.3.0",
        "typescript@5.9.3",
        "@types/react@19.3.0",
        "@types/react-dom@19.3.0",
      ],
      { cwd: consumerDirectory },
    );

    const smokeModule = join(consumerDirectory, "smoke.mjs");
    await writeFile(
      smokeModule,
      [
        'import { existsSync } from "node:fs";',
        'import { fileURLToPath } from "node:url";',
        'import "@gunkin/uiify";',
        'import "@gunkin/uiify/components/button";',
        'import { AspectRatio } from "@gunkin/uiify";',
        'import { AspectRatio as DirectAspectRatio } from "@gunkin/uiify/components/aspect-ratio";',
        'if (AspectRatio !== DirectAspectRatio) throw new Error("AspectRatio import mismatch");',
        'import { Alert, AlertTitle, AlertDescription } from "@gunkin/uiify";',
        'import { Alert as DirectAlert, AlertTitle as DirectAlertTitle, AlertDescription as DirectAlertDescription } from "@gunkin/uiify/components/alert";',
        'if (Alert !== DirectAlert || AlertTitle !== DirectAlertTitle || AlertDescription !== DirectAlertDescription) throw new Error("Alert import mismatch");',
        'import "@gunkin/uiify/elements/native-dialog";',
        'import "@gunkin/uiify/core/render";',
        'import "@gunkin/uiify/hooks";',
        'for (const specifier of ["@gunkin/uiify/components/behavior.css", "@gunkin/uiify/styles", "@gunkin/uiify/styles/tokens", "@gunkin/uiify/styles/layout", "@gunkin/uiify/styles/layout.css", "@gunkin/uiify/styles/controls", "@gunkin/uiify/styles/controls.css", "@gunkin/uiify/styles/reset"]) {',
        "  if (!existsSync(fileURLToPath(import.meta.resolve(specifier)))) throw new Error(`unresolved ${specifier}`);",
        "}",
      ].join("\n"),
    );
    await execFileAsync(process.execPath, [smokeModule], { cwd: consumerDirectory });

    const typeSmoke = join(consumerDirectory, "smoke.ts");
    await writeFile(
      typeSmoke,
      [
        'import { Button } from "@gunkin/uiify/components/button";',
        'import type { RenderableProps } from "@gunkin/uiify/core/render";',
        'import { AspectRatio } from "@gunkin/uiify";',
        'import type { AspectRatioProps } from "@gunkin/uiify/components/aspect-ratio";',
        'const frame: AspectRatioProps = { ratio: 16 / 9, children: "Media", id: "media" };',
        "void AspectRatio(frame);",
        'import { Alert, AlertTitle, AlertDescription } from "@gunkin/uiify/components/alert";',
        'import type { AlertProps, AlertTitleProps, AlertDescriptionProps } from "@gunkin/uiify/components/alert";',
        'const notice: AlertProps<"section"> = { as: "section", variant: "warning", symbol: false, children: "Read the details." };',
        'const heading: AlertTitleProps<"h3"> = { as: "h3", children: "Browser support" };',
        'const description: AlertDescriptionProps = { children: "Check the support matrix." };',
        "void Alert(notice); void AlertTitle(heading); void AlertDescription(description);",
        'const props: RenderableProps<"button", { children?: string }, Record<string, never>, HTMLButtonElement> = { children: "Save" };',
        "void Button;",
        "void props;",
      ].join("\n"),
    );
    await execFileAsync(
      join(consumerDirectory, "node_modules/.bin/tsc"),
      [
        "--noEmit",
        "--module",
        "ESNext",
        "--moduleResolution",
        "bundler",
        "--jsx",
        "react-jsx",
        "--strict",
        "--skipLibCheck",
        typeSmoke,
      ],
      { cwd: consumerDirectory },
    );

    const lintFixture = join(consumerDirectory, "lint-fixture.tsx");
    await writeFile(
      lintFixture,
      'export function Save() { return <button type="button">Save</button>; }\n',
    );
    const lintScript = join(
      consumerDirectory,
      "node_modules/@gunkin/uiify/skills/uiify/scripts/lint.mjs",
    );
    const lintResult = await execFileAsync(process.execPath, [lintScript, consumerDirectory], {
      cwd: consumerDirectory,
    });
    assert.match(
      lintResult.stdout,
      /0 findings \(2 accepted static checks: no-positive-tabindex, button-type\)\./,
    );

    // `npx @gunkin/uiify init`: the installed bin copies the skill and writes the section; bad args write nothing.
    const uiify = (...args) =>
      execFileAsync("npx", ["--no-install", "uiify", ...args], { cwd: consumerDirectory });
    await assert.rejects(uiify("bogus"), (error) => {
      assert.equal(error.code, 2);
      assert.match(error.stderr, /usage: npx @gunkin\/uiify <command>/);
      return true;
    });
    await assert.rejects(readFile(join(consumerDirectory, "AGENTS.md"), "utf8"), {
      code: "ENOENT",
    });
    await uiify("init", "--no-install");
    const shippedSkill = await readFile(
      join(consumerDirectory, "node_modules/@gunkin/uiify/skills/uiify/SKILL.md"),
    );
    for (const dir of [".agents/skills/uiify", ".claude/skills/uiify"]) {
      assert.deepEqual(
        await readFile(join(consumerDirectory, dir, "SKILL.md")),
        shippedSkill,
        `${dir} copy differs`,
      );
    }
    assert.match(await readFile(join(consumerDirectory, "AGENTS.md"), "utf8"), /uiify:start/);
    const again = await uiify("init", "--no-install");
    // `--no-install` leaves the canvas package out, and init says so on every run.
    for (const line of again.stdout.trim().split("\n"))
      assert.match(
        line,
        /: (?:current|imports AGENTS\.md)$|^uiify: skill: @gunkin\/uiify-canvas is not installed yet/,
        line,
      );

    console.log(
      JSON.stringify(
        {
          version: packed.version,
          filename: packed.filename,
          integrity: packed.integrity,
          size: packed.size,
          unpackedSize: packed.unpackedSize,
          files: packed.files?.length ?? 0,
          imports:
            "root, components/alert (all parts), components/aspect-ratio, components/button, elements/native-dialog, core/render, hooks",
          css: "behavior.css, styles, styles/tokens, styles/layout, styles/layout.css, styles/controls, styles/controls.css, styles/reset",
          skillLint: "runs with the consumer's installed TypeScript parser",
          init: "npx @gunkin/uiify init copies the skill and is idempotent",
          secrets: "none detected",
        },
        null,
        2,
      ),
    );
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
