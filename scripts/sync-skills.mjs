#!/usr/bin/env node
// Copies Matt Pocock's skills into layer/skills at the commit recorded in
// versions.json. To update: change "mattpocock-skills" there, run
// `npm run sync-skills`, read the diff and open a PR.
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const KIT = fileURLToPath(new URL("../", import.meta.url));
const REPO = "https://github.com/mattpocock/skills";
const commit = JSON.parse(readFileSync(join(KIT, "versions.json"), "utf8"))["mattpocock-skills"];
const target = join(KIT, "layer", "skills");
const source = mkdtempSync(join(tmpdir(), "mattpocock-skills-"));
const git = (...args) => execFileSync("git", ["-C", source, ...args], { stdio: ["ignore", "ignore", "inherit"] });

try {
  git("init");
  git("fetch", "--depth", "1", REPO, commit);
  git("checkout", "FETCH_HEAD");

  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  // The two folders he supports and ships; the others are drafts or rarely used.
  for (const bucket of ["engineering", "productivity"]) {
    for (const entry of readdirSync(join(source, "skills", bucket), { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      cpSync(join(source, "skills", bucket, entry.name), join(target, entry.name), { recursive: true });
      const skill = join(target, entry.name, "SKILL.md");
      writeFileSync(skill, readFileSync(skill, "utf8").replace(/^disable-model-invocation: true\n/m, ""));
    }
  }
  copyFileSync(join(source, "LICENSE"), join(target, "LICENSE"));
  writeFileSync(
    join(target, "README.md"),
    `# Matt Pocock's skills

Copied from [mattpocock/skills](${REPO}/tree/${commit}) by [cardano-starter](https://github.com/jonahkoch/cardano-starter), under his [MIT license](LICENSE).

- Commit: \`${commit}\`
- Included: his \`engineering\` and \`productivity\` skills.
- Changed: \`disable-model-invocation: true\` is removed, so an agent can run every skill itself.
`,
  );
} finally {
  rmSync(source, { recursive: true, force: true });
}
