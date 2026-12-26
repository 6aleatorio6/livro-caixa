# Livro-Caixa

A mobile app to manage one family's finances.

A pnpm monorepo with the documentation (the Markdown in `docs/` and the Docusaurus portal that
publishes it, in `apps/docusaurus`), the design, in `design/livro-caixa.pen`, what belongs to
Firebase, in `apps/admin`, and the Android app, in `apps/mobile`: Expo SDK 58 + React Native on
Firebase, with no web app —
[docs/05-arquitetura/01-sistema/01-app.md](docs/05-arquitetura/01-sistema/01-app.md). No
other stack decision is made without writing the choice and the why on that page, or in an ADR when
the decision earns one
([criterion](docs/05-arquitetura/09-padroes/04-repositorio/05-documentacao.md#o-que-ganha-adr)).

- `pnpm install` at the root installs the workspace.
- `pnpm dev:docs` serves the portal at `http://localhost:4000`; `pnpm docusaurus typecheck` type-checks
  its config, plugin and script.
- `pnpm verify` runs the portal's tests and the build, which fails on a broken link.
- `pnpm lint:rules` tests the app's local lint rules, in `scripts/lint/`.
- `pnpm lint:journeys` lints `journeys/`, the import levels of `journeys/stack/` included.
- `pnpm typecheck:mobile` type-checks the app; `pnpm mobile <script>` runs any script of
  `apps/mobile`.
- `pnpm typecheck:admin` type-checks `apps/admin`: the security rules tests, the data migrations and
  the Firebase commands.
- `pnpm typecheck:scripts` type-checks `scripts/` and the skills' scripts, which Node runs by stripping
  the types.
- `pnpm install` also wires the git `pre-commit`, which checks each commit —
  [Commits](docs/05-arquitetura/09-padroes/04-repositorio/01-commits.md).
- `pnpm android` builds the app and opens it on the Android emulator. It needs the Android SDK,
  which only the developer's PC has: this container runs the type check, the lint and the tests,
  never the native build.
- `pnpm apk`, also on the developer's PC, builds the release APK with the JavaScript bundled and the
  real Firebase (no emulators), to install on a phone without Metro:
  `apps/mobile/release/livro-caixa-<version>.apk`. It signs with the app's own key,
  `apps/mobile/release/livro-caixa.keystore`, whose password is `RELEASE_KEYSTORE_PASSWORD` in
  `apps/mobile/.env`; both stay out of Git, and losing them means the installed app can't be updated.
- `pnpm firebase:emulators` starts the Firebase emulators (Auth and Firestore; their UI on
  port 4001, since the portal holds 4000), and `pnpm test:rules` tests `apps/admin/rules/firestore.rules`.
  Both need Java, which the claude-box lends this container from the PC, so they run here too.
  `pnpm firebase:emulators` takes the journeys' ports, so it doesn't run while their stack is up.
- `pnpm test:contract` runs every service against the Firebase emulators, scenario by scenario
  ([O teste de contrato](docs/05-arquitetura/09-padroes/03-testes/03-contrato.md)). It and
  `pnpm test:rules` start emulators of their own on other ports (`apps/admin/firebase.test.json`), so
  they run with the journeys' stack up, one at a time.
- `pnpm migrate` runs the pending data migrations of `apps/admin/migrations/` on the real Firestore, up
  to the version of the root `package.json` (equal to the app's), after a `pnpm backup` and a
  confirmation; `pnpm migrate:init` marks a database without `settings/app.version`, once. Both are
  the developer's, like the backup: the session writes migrations and tests them with
  `pnpm test:migrations`, on the same ports as `pnpm test:rules`, never at the same time —
  [docs/05-arquitetura/02-operacao/01-migracoes-de-dados.md](docs/05-arquitetura/02-operacao/01-migracoes-de-dados.md).
- `pnpm rules:publish` is the only documented way to put `apps/admin/rules/firestore.rules` live: it runs
  `pnpm test:rules`, shows the diff from the published rules, asks for the word `publicar`, and deploys
  only the rules. It is the developer's, like the backup: the session never runs it, and tests its code
  with `pnpm test:admin`, against a fake server.
- `pnpm journeys:stack` starts the journeys' stack (the Firebase emulators and Metro with the app
  pointed at them) and `pnpm journeys:test` runs the Maestro flows, both in this container, against
  the Android 15 emulator of the PC (`Livro_Caixa_API_35`): skill `app-journeys`. `pnpm journeys:seed`
  writes one test scenario to the emulators, with no flow and no device.
- `apps/mobile/google-services.json` comes from the Firebase console and stays out of Git: the
  native build needs it.

## Branches

`main` triggers the CI (not configured yet). **Before the first commit of a task, ask the user, with
`AskUserQuestion`, whether it goes straight to `main` or to a branch**, unless they already said which.
The answer holds for that task only.

A branch is `#NN-subject`: a two-digit sequential number and a kebab-case subject in pt-BR
(`#01-inicio`, `#02-banco-real-nos-endpoints`). It merges into `main` when it is done, and `main` is
the `<base>` of the "Revisão da branch". Commit messages follow the `commit-convention` skill.

In the shell, quote the name: a `#` at the start of a word begins a comment —
`git switch -c "#04-assunto"`.

## Documentation

The rules for writing the documentation are in [docs/CLAUDE.md](docs/CLAUDE.md). Working drafts
(plans, notes, PR descriptions) live in `docs/local/`, outside Git.

The design is made in Pencil, in `design/livro-caixa.pen`. Its rules are in
[design/CLAUDE.md](design/CLAUDE.md): read it before touching the design, since the `.pen` is never
opened with `Read` and so never loads that file by itself.

The data model is documented in
[docs/05-arquitetura/01-sistema/02-dados.md](docs/05-arquitetura/01-sistema/02-dados.md): the
collections, a drawing of each document with its fields, who can change it and what each screen reads. That page is the source of the model:
a change to a collection or a field updates it in the same commit as the code.
