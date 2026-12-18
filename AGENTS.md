# AGENTS.md: cardano-starter

This repo is the **kit** that creates Cardano projects. It is not itself a Cardano project. If you were sent here to build someone's idea, read [`START_HERE.md`](START_HERE.md) instead of this file.

To work on the kit, read [`docs/SPEC.md`](docs/SPEC.md) before any work.

## Rules

- Never push to `main`. One ticket = one branch = one PR; the maintainer merges.
- Never commit secrets. Never use mainnet keys or seed phrases.
- Commit at each green test step, and open a draft PR before any review.
- Some `cardano-dev-skills` skills (their `SKILL.md` frontmatter has `disallowed-tools` with Bash, Edit or Write) block those tools for the rest of the turn. Run them only after pushing, or read the `SKILL.md` as a file.
- Keep the layer thin: add files, and change as few `cardano-init` generated files as possible.
- `START_HERE.md` and `docs/TRAPS.md` are copied into every project, so their links must work in both places. They may only promise what the kit does today.
- `layer/skills/` is copied from upstream. Change it with `npm run sync-skills`, never by hand.
- Projects created by the kit have no CI unless the user passes `--ci`. This repo has its own CI.
- This repo is public: no personal account details.

## Agent skills

### Issue tracker

GitHub Issues, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root, created when first needed. See `docs/agents/domain.md`.
