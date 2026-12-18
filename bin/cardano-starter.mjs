#!/usr/bin/env node
// Creates a Cardano project: runs cardano-init at the recorded version, then
// adds the cardano-starter layer. Everything happens in a temporary folder next
// to the target, so a failure or Ctrl-C leaves nothing half-made.
import { spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const KIT = new URL("../", import.meta.url);
const versions = JSON.parse(readFileSync(new URL("versions.json", KIT), "utf8"));

const USAGE = `Usage: cardano-starter <name> [--ci]

  <name>  the project folder to create: lowercase letters, digits and hyphens
  --ci    also add a GitHub Actions workflow that runs the tests`;

/** Runs a command quietly. Throws with the command's own output if it fails. */
function run(command, args, cwd, problem) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });
  if (result.status !== 0) {
    const reason = result.error?.message ?? `${result.stdout}${result.stderr}`.trim();
    throw new Error(`${problem}\n\n${reason}`);
  }
}

/** The agent's way in. START_HERE.md also works from this repo, before a project exists. */
function addAgentFiles(project) {
  mkdirSync(join(project, "docs"), { recursive: true });
  for (const file of ["START_HERE.md", "docs/TRAPS.md"]) copyFileSync(new URL(file, KIT), join(project, file));
  cpSync(new URL("layer/skills", KIT), join(project, ".claude", "skills"), { recursive: true });
  // The generated CLAUDE.md imports AGENTS.md, so this reaches both.
  appendFileSync(
    join(project, "AGENTS.md"),
    `
## Workflow: read START_HERE.md first

Before planning, building or resuming any work here, read [\`START_HERE.md\`](START_HERE.md). It has the hard limits, the steps from idea to shipped app, and how to find the step this project is at. [\`docs/TRAPS.md\`](docs/TRAPS.md) lists known Cardano mistakes: read it before planning, and before touching keys, the devnet, contracts or hosting.
`,
  );
}

/** Changes a generated file. Throws if cardano-init no longer writes the text we expect. */
function edit(file, replacements) {
  let text = readFileSync(file, "utf8");
  for (const [from, to] of replacements) {
    if (!text.includes(from)) throw new Error(`Could not add the web app: "${from}" is missing from the generated ${basename(file)}.`);
    text = text.replaceAll(from, to);
  }
  writeFileSync(file, text);
}

function addWebApp(project, name) {
  cpSync(new URL("layer/frontend", KIT), join(project, "frontend"), { recursive: true });
  for (const file of ["package.json", "index.html", "Justfile"]) edit(join(project, "frontend", file), [["__NAME__", name]]);

  edit(join(project, "Justfile"), [
    ["\nbuild: build-on-chain build-off-chain\n", "\nbuild: build-on-chain build-off-chain build-frontend\n"],
    ["test-off-chain test-integration\n", "test-off-chain test-frontend test-integration\n"],
    ["    just -f devnet/Justfile clean\n", "    just -f devnet/Justfile clean\n    just -f frontend/Justfile clean\n"],
  ]);
  appendFileSync(join(project, "Justfile"), readFileSync(new URL("layer/frontend.just", KIT)));

  // The kit's example runs on preprod; cardano-init has no option for this.
  edit(join(project, ".env"), [["CARDANO_NETWORK=preview", "CARDANO_NETWORK=preprod"]]);
  edit(join(project, "README.md"), [
    ["CARDANO_NETWORK=preview", "CARDANO_NETWORK=preprod"],
    ["**preview**", "**preprod**"],
  ]);
}

function addLayer(project, name, { ci }) {
  addWebApp(project, name);
  addAgentFiles(project);
  appendFileSync(
    join(project, "Justfile"),
    '\n# Added by cardano-starter: fail, never skip, when the devnet cannot run.\nexport CARDANO_INIT_REQUIRE_DEVNET := "1"\n',
  );
  if (ci) {
    const workflow = readFileSync(new URL("layer/ci/test.yml", KIT), "utf8")
      .replace("__NODE__", versions.node)
      .replace("__AIKEN__", versions.aiken)
      .replace("__YACI_DEVKIT__", versions["yaci-devkit"])
      .replace("__JUST__", versions.just);
    mkdirSync(join(project, ".github", "workflows"), { recursive: true });
    writeFileSync(join(project, ".github", "workflows", "test.yml"), workflow);
  }
}

/**
 * Commits the layer. Returns false if it can't: cardano-init makes no
 * repository inside an existing one, and git may have no name and email set.
 */
function commitLayer(project) {
  if (!existsSync(join(project, ".git"))) return false;
  const git = (...args) => spawnSync("git", args, { cwd: project }).status === 0;
  return git("add", "-A") && git("commit", "-qm", "chore: add the cardano-starter layer");
}

function create(name, options) {
  const target = resolve(name);
  if (existsSync(target)) throw new Error(`${name} already exists here. Pick another name or remove that folder.`);

  const cardanoInit = ["-y", `cardano-init@${versions["cardano-init"]}`];
  const staging = mkdtempSync(resolve(`.${name}-`));
  try {
    const project = join(staging, name);
    console.log(`Creating ${name} with cardano-init ${versions["cardano-init"]} ...`);
    run(
      "npx",
      [...cardanoInit, "--name", name, "--on-chain", "aiken", "--off-chain", "meshjs", "--devnet", "yaci"],
      staging,
      "cardano-init could not create the project.",
    );
    run("npx", [...cardanoInit, "doctor"], project, "Some tools are missing or have the wrong version. Install them, then run this again.");
    addLayer(project, name, options);
    const committed = commitLayer(project);
    renameSync(project, target);
    return committed;
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

function main(args) {
  const ci = args.includes("--ci");
  const [name, ...extra] = args.filter((arg) => arg !== "--ci");
  if (name === undefined || extra.length > 0 || name.startsWith("-")) throw new Error(USAGE);
  if (!/^[a-z][a-z0-9-]*$/.test(name)) {
    throw new Error(`"${name}" can't be a project name. Use lowercase letters, digits and hyphens, starting with a letter.`);
  }
  const committed = create(name, { ci });
  console.log(`\nCreated ${name}.${committed ? "" : " Its new files are not committed yet."} Next:

  cd ${name}
  just build
  just test    # starts a local devnet, so allow a few minutes
  just frontend    # starts the web app

To build your idea with a coding agent, tell it: "Read START_HERE.md and help me build my idea."`);
}

// With a handler set, Ctrl-C stops the running child and fails its step, so
// create() cleans up instead of dying halfway.
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => {});

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`\n${error.message}`);
  process.exitCode = 1;
}
