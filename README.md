# cardano-starter

One command to start a Cardano project: contracts, transaction code, a web app, a local devnet, and a workflow an AI coding agent can follow from idea to shipped app.

> **Status: in development.** The setup command and the web app's wallet connection work. The gift card screen, the keys guide and the agent workflow are next: see the [issues](https://github.com/jonahkoch/cardano-starter/issues) and the plan in [`docs/SPEC.md`](docs/SPEC.md).

It is a thin kit on top of [cardano-init](https://github.com/input-output-hk/cardano-init), using Aiken, MeshJS, Yaci DevKit and React. For a full example app built with the same stack, see [coLab Pot](https://github.com/jonahkoch/colab-pot).

## Create a project

You need macOS (Apple silicon) or Linux (x64), with Git and Node 22.

```bash
npx github:jonahkoch/cardano-starter my-app
cd my-app
just build
just test
```

If Aiken, Yaci DevKit or just is missing or has the wrong version, the command names it with its install command and creates nothing. `just test` runs the contract tests, then creates and redeems a gift card on a local devnet. It needs no keys or funds.

`just frontend` starts the web app at http://localhost:5173. It connects a browser wallet such as Eternl or Lace, and refuses one on the wrong network. New projects use preprod; change `CARDANO_NETWORK` in the project's `.env` to switch. The colours are all in `frontend/src/theme.css`.

The new project has no CI. Add `--ci` to include one GitHub Actions workflow that runs the same tests.

## Versions

[`versions.json`](versions.json) records the tool versions the kit last passed with. The setup command uses that `cardano-init`, which checks for the Aiken and Yaci DevKit versions it needs. CI on every PR creates a project, builds it and runs all its tests at those versions.

## Work on the kit

```bash
npm test    # the setup command, including its failure cases
```

## License

[Apache-2.0](LICENSE)
