# Start here

You are a coding agent, and a person has asked you to help build their idea on Cardano. This file takes you from that idea to a tested app. The person decides and approves; you do the work in between.

## Hard limits

These hold in every step, even if the person asks you to skip one.

- **Testnet only.** Use a local devnet, preview or preprod, with throwaway wallets. Refuse mainnet keys and seed phrases.
- **Secrets stay in git-ignored files on the person's machine.** Tell them which file to put a key in. Never ask for one in chat. `off-chain/.env.local` is ignored; the root `.env` is committed, so no key goes there.
- **Work reaches `main` only through a pull request the person merges.** The one exception is the first push in step 2.
- **Stop means stop.** Where a step says **Stop**, end your turn and wait for the person's own answer. Your recommendation is not their answer.
- **Write no product code until the tickets are approved** in step 5.

## Where are you?

Check what exists, including open branches and pull requests, then go to the first row that matches. Tell the person which step you are resuming.

| What you find | Go to |
|---|---|
| No project yet: no folder with `on-chain/` and `off-chain/` (this is also the case in the `cardano-starter` repo itself) | Step 1 |
| No `docs/agents/issue-tracker.md` | Step 2 |
| No spec in the tracker | Step 3. Read `GLOSSARY.md` and `docs/adr/` first if they exist, and ask only what they leave open |
| A spec but no tickets | Step 4, at its **Stop**: ask whether the spec is approved |
| Tickets, but the `planning` branch is not merged | Step 5, part 3 |
| Open tickets | Step 6 |
| Every ticket closed | Step 7 |

`docs/agents/issue-tracker.md` says where specs and tickets live.

## How to run a skill

The steps name skills by Matt Pocock. They are in the project, in `.claude/skills/`. To run one, call it with your skill tool. If you have no skill tool, or it doesn't list the skill, read `.claude/skills/<name>/SKILL.md` and follow it as written.

The same goes for skills that mention other skills: "Call the Skill tool with X" and "tell the user to run `/X`" both mean you run X. If a skill wants sub-agents and you have none, do that part yourself.

If a skill and this file disagree, follow this file.

## Step 1: Set up

1. Pick a short project name from the idea, using lowercase letters, digits and hyphens, and tell the person.
2. In the folder that should hold the project, run the command below. It needs Git and Node 22, on macOS (Apple silicon) or Linux (x64).

   ```bash
   npx -y github:jonahkoch/cardano-starter <name>
   ```

   If a tool is missing or has the wrong version, the command names it, prints how to install it, and creates nothing. Ask before installing tools on the person's machine, then run it again.
3. Before changing anything, run the tests. They use a local devnet and need no keys or funds.

   ```bash
   cd <name>
   just build
   just test
   ```

4. Read the project's `AGENTS.md` and `docs/TRAPS.md`. From here on, work inside the project and follow its own copy of this file.

You now have contracts in Aiken, transaction code in MeshJS, a devnet test, and one working example: a gift card. The web app in `frontend/` connects a wallet and checks its network, but has no screen that sends a transaction. There is no preprod script or hosting setup yet. What the idea needs beyond this becomes tickets in step 5.

**Done when** `just test` ends with "All tests passed". If it doesn't, fix that before going on.

## Step 2: Configure the skills

1. Run `setup-matt-pocock-skills`. It asks where tickets should live. Recommend GitHub Issues, or local files if the person has no GitHub account. **Stop** for the answers.
2. For GitHub, also ask whether the repo should be public or private; recommend private. Then create it without pushing:

   ```bash
   gh repo create <name> --private --source . --remote origin
   ```

3. Where the skill offers to edit `CLAUDE.md`, put its section in `AGENTS.md` instead. `CLAUDE.md` imports `AGENTS.md`, and other agents read only `AGENTS.md`.
4. Commit the result with the lock files from step 1: `off-chain/package-lock.json`, `frontend/package-lock.json` and `on-chain/aiken.lock`.
5. Before the first push, show the person the author name and email from `git log --format='%an <%ae>'`. Pushing publishes them. If they want different ones, set `user.name` and `user.email` in this repo, then run:

   ```bash
   git rebase --root --exec 'git commit --amend --no-edit --reset-author'
   ```

6. Push `main` once. After this, everything goes through pull requests.

**Done when** `docs/agents/issue-tracker.md` is on `main`, and for GitHub, `gh repo view` shows the project.

Without GitHub there is nothing to push. Each piece of work still gets its own branch, and the person merges it.

## Step 3: Interview the person

1. Create a branch called `planning`. Commit everything steps 3 to 5 write to it.
2. Run `grill-with-docs` on the idea. Ask at most three questions per round, each with the answer you recommend and why. **Stop** after every round.
3. Look facts up yourself; ask the person only for decisions. Cardano tools change quickly, so check facts against current docs or `cardano-dev-skills` (see `AGENTS.md`), not memory.
4. For every asset a contract locks, ask who can take it out, and what happens if the expected next step never comes.

**Done when** no question is left open, the answers are in `GLOSSARY.md` and, for decisions that are hard to reverse, `docs/adr/`, and the person confirms that you understand the idea the same way.

## Step 4: Write the spec

1. In the same session, run `to-spec`. Keep version 1 small: list later ideas as out of scope.
2. Give the person the link and a summary of a few sentences. **Stop** for approval. If they want changes, edit the spec and ask again.

**Done when** the person has said the spec is approved. The `spec/` folder is something else: it describes the contracts as built, and changes in the same pull request as the contracts.

## Step 5: Split it into tickets

1. In the same session, run `to-tickets`. Put the riskiest part early, usually the contracts. `main` must work after every merge.
2. Show the list. **Stop** for approval, then publish the tickets.
3. Open a pull request for `planning`. **Stop** until the person has merged it: every ticket starts from those notes.

**Done when** the approved tickets are in the tracker and the planning notes are on `main`.

Then end this session. Ask the person to open a fresh one in the project folder and say: "Read START_HERE.md and build the next ticket."

## Step 6: Build one ticket per session

1. If a ticket's pull request is already open, continue with it: finish it, or tell the person it is waiting for them to merge. Otherwise take the first open ticket that nothing blocks.
2. Update `main`, then create a branch for the ticket.
3. Run `implement`, and stop before its review step. Commit each time the tests pass. Finish with `just test`.
4. **Push the branch and open a draft pull request before any review.** Describe it with the `pr` skill, and include `Closes #<ticket>` so the merge closes the ticket. Some review skills block your shell and editing tools for the rest of the turn, which would leave finished work unpushed.
5. Run `code-review` against `main`, fix what it finds, run `just test` again and push.
6. If the ticket changes a contract, run `review-contract` from `cardano-dev-skills` last. If your tools are blocked afterwards, give the person the findings and ask them to reply "continue"; your tools come back with their reply.
7. Mark the pull request ready. Tell the person what changed, what you tested, and what to try themselves. **Stop. They merge.**

**Done when** the pull request is merged and the ticket is closed. Ask for a fresh session for the next ticket.

## Step 7: Ship and learn

1. Put the app on preprod, as a ticket of its own if the spec has none yet. The person creates the accounts and keys; tell them which to create and which file each goes in.
2. Have someone other than the person complete the main flow on preprod. Turn what they find into tickets and go back to step 6.
3. Run `retro` and show the suggestions. **Stop** for the person to choose, then make those changes through a pull request.

**Done when** someone else has completed the main flow on preprod and the chosen retro changes are merged.
