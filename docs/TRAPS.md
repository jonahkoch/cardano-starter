# Traps

Each of these cost real time on an earlier Cardano project. Read the list before planning, and the matching section before you build.

## Keys and the `.env` files

- **The root `.env` is committed.** The generated `README.md` suggests setting `DEMETER_API_KEY` there, which would publish it. Put it in `off-chain/.env.local`, next to `MNEMONIC`.
- **Everything in a website is public.** Any variable a web build includes, such as `VITE_*`, ships in its JavaScript. Here those are read from the project root, so local values go in the root `.env.local`, which is ignored. Give the site its own key, limited to what it needs and easy to revoke.
- **Some keys carry personal data.** A Pinata JWT contains the account's email address. Decode a token before putting it in a website.

## Devnet and builds

- **One devnet per machine.** Its ports are fixed, and two at once break each other's tests. Run `lsof -i :8080` before `just test`. If it prints anything, another project or session is using the devnet: wait, or ask whose it is.
- **Running the project changes files.** `just -f devnet/Justfile dev` writes local addresses into `.env`; `just -f devnet/Justfile clean` removes them. Tests leave logs in `devnet/` and a built `plutus.json`. Check `git status` and add files by name. Commit the lock files, not these.
- **A fresh checkout needs a full `just build`.** Building one part skips the step that passes the compiled contract to the transaction code. If the app seems to run an old contract, rebuild before debugging.
- **The right version is installed, but the old one runs.** Another copy comes first in your `PATH`. `which -a aiken` shows all of them.

## Contracts and transactions

- **Changing a contract changes its address.** Funds and tokens at the old address stay there. Settle contract changes early; a late one means new review, new deployment and new test data.
- **Funds can get stuck at the edges.** For each thing a contract locks, test the way out when the usual next step never happens.
- **Submitted is not confirmed.** Keep a button disabled until its transaction is confirmed on chain, or people will submit twice.

- **A wallet can't say which testnet it is on.** It reports only mainnet or testnet, so a wallet on preview looks fine to an app on preprod. If funds or tokens seem missing, check the wallet's network setting first.

## Services

- **Providers shut down and change their free plans.** Check that a service is running and what it allows before you design around it.
- **Public IPFS gateways limit browsers.** Images fail with HTTP 429. Load them through your pinning provider's gateway.

## Git and hosting

- **Stacked pull requests can lose work.** If B is based on A's branch and A merges first, B may merge into a branch nobody uses. Base each pull request on `main`. After a merge, check that the change is on `origin/main`.
- **Review skills can block your tools.** Some `cardano-dev-skills` skills list Bash, Edit or Write under `disallowed-tools` in their `SKILL.md`, and that lasts for the rest of the turn. Push first. If you need such a skill earlier, read its `SKILL.md` as a file.
- **Hosts build only what they detect.** This project has several packages, so commit the host's build settings for all of them.
- **New environment variables need a new deployment.** Redeploy after changing one.
- **A preview may sit behind a login.** Open the live link in a private window before sending it to testers.
