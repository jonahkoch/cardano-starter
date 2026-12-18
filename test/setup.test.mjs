// Tests the setup command from the outside: run it, then look at its exit code,
// its output and the folder it ran in. Only `npx` (the network boundary) is a
// stand-in; CI runs the real cardano-init in the "project" job.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";

const COMMAND = fileURLToPath(new URL("../bin/cardano-starter.mjs", import.meta.url));

// Behaves like `npx -y cardano-init@x`: makes a committed project, or answers
// `doctor`. FAKE_FAIL picks the step that fails.
// The files are the parts of cardano-init's output that the layer changes.
const FAKE_NPX = `#!/bin/sh
case "$*" in
  *doctor*)
    if [ "$FAKE_FAIL" = doctor ]; then echo "aiken 1.1.19 installed, needs 1.1.24: aikup install v1.1.24"; exit 1; fi ;;
  *)
    while [ "$1" != "--name" ]; do shift; done
    mkdir "$2" && cd "$2"
    printf '%s\\n' "build: build-on-chain build-off-chain" "test: build-on-chain test-on-chain test-off-chain test-integration" "clean:" "    just -f devnet/Justfile clean" > Justfile.tmp
    { echo; cat Justfile.tmp; } > Justfile && rm Justfile.tmp
    echo "CARDANO_NETWORK=preview" > .env
    echo "generated for **preview**: CARDANO_NETWORK=preview" > README.md
    echo "# Generated rules" > AGENTS.md && echo "@AGENTS.md" > CLAUDE.md
    if [ "$FAKE_FAIL" = changed ]; then echo "test: renamed" > Justfile; fi
    if [ "$FAKE_FAIL" = hang ]; then echo started > "$FAKE_STARTED"; sleep 30; fi
    if [ "$FAKE_FAIL" = create ]; then echo "registry unreachable" >&2; exit 1; fi
    if [ "$FAKE_FAIL" != no-repo ]; then git init -q && git add -A && git commit -qm scaffold; fi ;;
esac
`;

let root, cwd, env;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "cardano-starter-test-"));
  cwd = join(root, "work");
  mkdirSync(cwd);
  mkdirSync(join(root, "bin"));
  writeFileSync(join(root, "bin", "npx"), FAKE_NPX, { mode: 0o755 });
  env = {
    ...process.env,
    PATH: join(root, "bin") + delimiter + process.env.PATH,
    GIT_CONFIG_GLOBAL: join(root, "gitconfig"),
    FAKE_STARTED: join(root, "started"),
  };
  writeFileSync(env.GIT_CONFIG_GLOBAL, "[user]\n\tname = Test\n\temail = test@example.com\n");
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

function run(args, extraEnv = {}) {
  const result = spawnSync(process.execPath, [COMMAND, ...args], {
    cwd,
    env: { ...env, ...extraEnv },
    encoding: "utf8",
  });
  return { status: result.status, output: result.stdout + result.stderr };
}

const git = (...args) => spawnSync("git", args, { cwd: join(cwd, "my-app"), env, encoding: "utf8" }).stdout.trim();

test("creates a committed project whose tests may not skip the devnet", () => {
  const { status, output } = run(["my-app"]);
  assert.equal(status, 0, output);
  assert.deepEqual(readdirSync(cwd), ["my-app"]);
  assert.match(readFileSync(join(cwd, "my-app", "Justfile"), "utf8"), /^export CARDANO_INIT_REQUIRE_DEVNET := "1"$/m);
  assert.equal(git("status", "--porcelain"), "");
  assert.match(output, /cd my-app/);
});

test("adds a web app named after the project, on preprod, to build, test and clean", () => {
  assert.equal(run(["my-app"]).status, 0);
  const read = (...path) => readFileSync(join(cwd, "my-app", ...path), "utf8");
  assert.equal(JSON.parse(read("frontend", "package.json")).name, "my-app-frontend");
  assert.match(read("frontend", "index.html"), /<title>my-app<\/title>/);
  assert.equal(read(".env"), "CARDANO_NETWORK=preprod\n");
  const justfile = read("Justfile");
  assert.match(justfile, /^build: .* build-frontend$/m);
  assert.match(justfile, /^test: .* test-frontend test-integration$/m);
  assert.match(justfile, /^    just -f frontend\/Justfile clean$/m);
  assert.match(justfile, /^frontend:$/m);
});

test("stops when cardano-init's files no longer match the layer, and leaves nothing behind", () => {
  const { status, output } = run(["my-app"], { FAKE_FAIL: "changed" });
  assert.equal(status, 1);
  assert.match(output, /missing from the generated Justfile/);
  assert.deepEqual(readdirSync(cwd), []);
});

test("adds no CI by default, and exactly one workflow with --ci", () => {
  assert.equal(run(["my-app"]).status, 0);
  assert.equal(existsSync(join(cwd, "my-app", ".github")), false);

  rmSync(join(cwd, "my-app"), { recursive: true });
  assert.equal(run(["my-app", "--ci"]).status, 0);
  const workflows = join(cwd, "my-app", ".github", "workflows");
  assert.deepEqual(readdirSync(workflows), ["test.yml"]);
  const workflow = readFileSync(join(workflows, "test.yml"), "utf8");
  assert.match(workflow, /aiken@\d+\.\d+\.\d+ .*yaci-devkit@\d+\.\d+\.\d+ rust-just@\d+\.\d+\.\d+$/m);
  assert.doesNotMatch(workflow, /__/);
  assert.equal(git("status", "--porcelain"), "");
});

test("gives an agent its way in: START_HERE.md, the traps list and the skills", () => {
  assert.equal(run(["my-app"]).status, 0);
  const read = (...path) => readFileSync(join(cwd, "my-app", ...path), "utf8");

  const agents = read("AGENTS.md");
  assert.match(agents, /^# Generated rules$/m, "keeps what cardano-init wrote");
  for (const [, link] of agents.matchAll(/\]\(([^)]+)\)/g)) assert.ok(read(link), link);
  assert.match(agents, /START_HERE\.md/);

  const skills = join(cwd, "my-app", ".claude", "skills");
  const { "mattpocock-skills": commit } = JSON.parse(readFileSync(new URL("../versions.json", import.meta.url), "utf8"));
  assert.ok(read(".claude", "skills", "README.md").includes(commit), "run `npm run sync-skills` after changing the commit");
  assert.match(read(".claude", "skills", "LICENSE"), /MIT License[^]*Matt Pocock/);
  for (const name of readdirSync(skills).filter((entry) => !/^(README\.md|LICENSE)$/.test(entry))) {
    assert.doesNotMatch(read(".claude", "skills", name, "SKILL.md"), /^disable-model-invocation/m, name);
  }

  const steps = read("START_HERE.md");
  for (const name of ["setup-matt-pocock-skills", "grill-with-docs", "to-spec", "to-tickets", "implement", "pr", "code-review", "retro"]) {
    assert.ok(steps.includes(`\`${name}\``), `START_HERE.md names ${name}`);
    assert.ok(existsSync(join(skills, name, "SKILL.md")), name);
  }
});

test("leaves an existing folder untouched", () => {
  mkdirSync(join(cwd, "my-app"));
  writeFileSync(join(cwd, "my-app", "mine.txt"), "keep me");
  const { status, output } = run(["my-app"]);
  assert.equal(status, 1);
  assert.match(output, /my-app already exists/);
  assert.deepEqual(readdirSync(join(cwd, "my-app")), ["mine.txt"]);
});

for (const name of ["My App", "MyApp", "1app", "../app", "app.", ""]) {
  test(`rejects the name "${name}"`, () => {
    const { status, output } = run([name]);
    assert.equal(status, 1);
    assert.match(output, /lowercase letters, digits and hyphens/);
    assert.deepEqual(readdirSync(cwd), []);
  });
}

test("shows usage for a missing name or an unknown option", () => {
  for (const args of [[], ["my-app", "--nope"], ["my-app", "other"]]) {
    const { status, output } = run(args);
    assert.equal(status, 1);
    assert.match(output, /Usage: /);
    assert.deepEqual(readdirSync(cwd), []);
  }
});

test("names an outdated tool with its install command, and leaves nothing behind", () => {
  const { status, output } = run(["my-app"], { FAKE_FAIL: "doctor" });
  assert.equal(status, 1);
  assert.match(output, /aikup install v1\.1\.24/);
  assert.deepEqual(readdirSync(cwd), []);
});

test("passes on the reason when cardano-init fails, and leaves nothing behind", () => {
  const { status, output } = run(["my-app"], { FAKE_FAIL: "create" });
  assert.equal(status, 1);
  assert.match(output, /registry unreachable/);
  assert.deepEqual(readdirSync(cwd), []);
});

test("leaves the files uncommitted inside an existing repository", () => {
  const { status, output } = run(["my-app"], { FAKE_FAIL: "no-repo" });
  assert.equal(status, 0, output);
  assert.match(output, /not committed/);
});

test("leaves nothing behind when interrupted", { timeout: 20_000 }, async () => {
  // Its own process group, so the signal reaches the children as Ctrl-C does.
  const child = spawn(process.execPath, [COMMAND, "my-app"], {
    cwd,
    env: { ...env, FAKE_FAIL: "hang" },
    detached: true,
  });
  const exited = new Promise((resolve) => child.on("exit", resolve));
  while (!existsSync(env.FAKE_STARTED) && child.exitCode === null) await new Promise((r) => setTimeout(r, 50));
  process.kill(-child.pid, "SIGINT");
  assert.notEqual(await exited, 0);
  assert.deepEqual(readdirSync(cwd), []);
});
