# cardano-starter: spec

Approved 2026-12-18. The tickets are GitHub issues #1 to #7. [coLab Pot](https://github.com/jonahkoch/colab-pot) is the hackathon project these lessons come from.

## Problem

Starting coLab Pot was fast because `cardano-init` gave us contracts, transaction code and a local devnet in one command. The rest we added by hand: a web app, wallet connection, hosting, safe key handling, agent rules and fixes for a dozen traps. The next project would need all of that again. A saved copy of coLab Pot wouldn't solve it, because Cardano tools change quickly and the copy would go stale.

## Solution

A thin kit on top of the current `cardano-init`. You run one command with a project name. It runs `cardano-init`, adds our layer, checks your tools, and leaves you with a working app and passing tests. Every week, GitHub builds a brand-new project from the kit and shows a red X if an upstream change broke it.

## Decisions

- **For the maintainer's own projects first, public from day one.**
- **Tiny example app:** one small protocol with one full flow, linking to coLab Pot as the full example.
- **One proven stack:** Aiken, MeshJS, Yaci DevKit, React with Vite.
- **CI on the starter repo only**, not on colab-pot. New projects have no CI unless you ask for it.

## Who it serves

1. As a builder, I want one command to create a project, so that I start on my idea and not on setup.
2. As a builder, I want missing or outdated tools named with the install command, so that setup problems are clear.
3. As a builder, I want to connect a browser wallet and be warned when it is on the wrong network, so that I don't sign on the wrong chain.
4. As a builder, I want to create and redeem a gift card from the web app, so that I can see one full transaction flow working.
5. As a builder, I want buttons locked until a transaction confirms, so that I can't submit twice.
6. As a builder, I want all tests to run on a local devnet with no keys or funds, so that I can start before setting up any accounts.
7. As a builder, I want a guide to each key and where it goes, so that no secret reaches GitHub or public JavaScript.
8. As a builder, I want a preprod script and hosting config, so that I can share a live link early.
9. As a builder, I want one local command that runs every check, so that I need no CI service. If I want CI, I can opt in.
10. As an AI agent with no prior context, I want one file that tells me what to do from idea to shipped app, so that a person only has to point me at the repo.
11. As an AI agent, I want Matt Pocock's skills already in the project, so that I can follow the workflow without installing anything.
12. As a builder, I want the agent to interview me and get my approval before it writes code, so that it builds what I meant.
13. As the maintainer, I want to know when an upstream release breaks the kit, so that I fix it before I need it.

## What we build

- **Setup command.** Runs `cardano-init`, then applies our layer. It stops with a clear message if the folder exists or a step fails.
- **Example app.** We use the gift card that `cardano-init` already generates: lock ADA with a token, then burn the token to redeem it. We write no new contract. Our part is the web screen for it.
- **Web app shell.** Wallet connect, network check, transaction status, and theme colours in one file, taken from coLab Pot with the coLab wording removed.
- **Keys.** Demeter for chain data. Pinata image upload is an optional add-on, because the gift card doesn't need it.
- **Going live.** A preprod create-and-redeem script and a Vercel config.
- **Agent layer.** `START_HERE.md`, Matt Pocock's skills, the "publish before you review" rule, and a traps list limited to general Cardano lessons. It leaves out personal account details. The next section has the details.
- **Checks.** `just test` runs everything on your machine, and agents run it before each PR. CI is off by default: the setup command adds one CI file only if you pass `--ci`.

**How it stays evergreen:** our layer adds files and changes as few generated files as possible. The kit records the tool versions it last passed with. Normal use runs those known-good versions, and the weekly check tries the newest ones. A failure warns us without breaking anyone's setup.

## START_HERE.md: the agent's way in

You give any coding agent the repo link and say: "Read START_HERE.md and help me build my idea." The file assumes the agent knows nothing about you or earlier projects. `AGENTS.md` and `CLAUDE.md` point to it too.

It takes the agent through these steps in order:

1. **Set up.** Create the project with the setup command, check the tools, and run the tests before changing anything.
2. **Configure the skills.** Run `setup-matt-pocock-skills` to choose where tickets live and where project notes go.
3. **Grill.** Run `grill-with-docs`: interview you in short rounds with a recommended answer each time, saving a glossary and decisions. **Stop for your answers.**
4. **Spec.** Run `to-spec`. **Stop for your approval.**
5. **Tickets.** Run `to-tickets`. **Stop for your approval.**
6. **Build.** Run `implement` for each ticket in a fresh session, on its own branch, with a draft PR before any review. **You merge.**
7. **Ship and learn.** Deploy to preprod, get it tested, then run `retro`.

It also says how to resume: check which of the glossary, spec, tickets and PRs already exist, and continue from there. Hard limits are listed at the top: no mainnet keys, no secrets in GitHub, no pushing to `main`.

**Matt's skills are copied into each project** at a recorded version, with his MIT license file. An agent that can't load skills can read them as plain files. The weekly check tells us when his repo has moved on, and we update by PR.

## How we test it

One main test: **create a new project from the kit, build it, and run all its tests.** It runs on every PR and every week.

- The devnet test must really run. The generated one skips and still passes when Yaci isn't installed, so our CI installs Yaci and fails on a skip.
- Small unit tests cover the network check and the confirmation wait, as in coLab Pot.
- CI uses no secret keys and never touches preprod or mainnet.
- **Cold-start trial:** before release, a fresh agent gets only the repo link and a one-line idea. It passes if it sets up the project, starts the interview, and writes no product code before the spec and tickets are approved.
- The maintainer tests the wallet flow by hand once on preprod, since CI can't click a browser wallet.

## Not in version 1

- Other languages, SDKs or frameworks
- Mainnet deployment or mainnet keys
- Shares, vaults, NFT collections or Settings contracts (see coLab Pot)
- A website, or a package on npm
- Automatic updates to projects already created

## Tickets

1. Setup command that produces a passing `cardano-init` project with an optional `--ci` flag, plus CI on the starter repo itself
2. Web app shell with wallet connect and network check
3. Gift card create and redeem from the web app
4. Keys guide, preprod script and Vercel config
5. `START_HERE.md`, Matt's skills, agent rules and traps list
6. Cold-start trial with a fresh agent, and fixes for whatever confuses it
7. Weekly check against the newest tools, README and public polish

Ticket 1 goes first because it carries the main risk: whether CI can run the devnet reliably.

## Good to know

- **License:** Apache-2.0, the same as `cardano-init`. Matt Pocock's skills keep their MIT license.
- **Weekly check can pause:** GitHub turns off scheduled checks in a public repo after 60 days without activity. You can switch them back on from the Actions tab.
