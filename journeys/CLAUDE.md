# Where each file of the journeys goes

**The journeys live in `deviceChecks/<feature>/`, the screen notes in `pages/<feature>/`, the
screen steps the flows share and the JavaScript they call in `steps/`, what Node or the shell runs
in `stack/`, and everything generated in `.local/`.** The root holds only the configuration. How to
run and write the journeys, and what a note holds, is in the `app-journeys` skill.

```
journeys/
  CLAUDE.md                this file
  package.json             only "type": "module", so Node and tsc read the .ts files as ES modules
  tsconfig.json            pnpm typecheck:journeys: stack/ and the two .ts configurations below
  oxlint.config.ts         pnpm lint:journeys: correctness and the import levels of stack/
  .lintstagedrc.ts         what the pre-commit runs on journeys files: Oxlint and tsc
  deviceChecks/            the kept journeys: only journeys (config.yaml runs every */*)
    config.yaml
    <feature>/<goal>.yaml  one journey per file
  pages/                   the screen notes: how to get there, which scenario, the traps
    <feature>/<Page>.md    one flat file per page of apps/mobile (features/<feature>/pages/<Page>)
  steps/                   screen steps that several flows run (runFlow), and request.js, which the
                           flows run (runScript) to ask for a scenario
  stack/                   what Node or the shell runs; imports only go down this list
    commands/              stack.sh   pnpm journeys:stack: the Firebase emulators and Metro
                           test.ts    pnpm journeys:test
                           inspect.ts pnpm journeys:inspect: the screen's nodes, in dp, through adb
                           seed.ts    pnpm journeys:seed: one scenario on the emulator, without Maestro
    runner/                server.ts: the data server, up during a round
    scenarios/             the scenarios, the test accounts and the share through adb
      fixtures/            the small committed files scenarios read: the receipt contents a scenario
                           writes to fileContents (comprovante-luz.pdf, two pages; recibo-conserto.jpg)
                           and the files shareFixture pushes to the phone (pix-agua-outubro.pdf, one
                           page; pix-internet-outubro.pdf, one page of R$ 125,50 for the OCR to read;
                           comprovante-duas-paginas.pdf, R$ 87,40 only on its second page)
    shared/                the app's project, the emulator ports and the emulator's Firestore
  .local/                  (outside Git)
    explore/<branch>/      a branch's drafts (throwaway flows), run like any other
    captures/<round>/      the newest 5 counted rounds: report.xml, commands.json, logs, captures
    captures/explore/      the newest 5 rounds of throwaway flows
    captures/screen/       the newest 20 adb screencaps
    design/, conferencia-*/, stack.log   kept by the visual conference and the detached stack
```

| What it is | Where |
| --- | --- |
| A journey | `deviceChecks/<feature>/<goal>.yaml`, the feature as a camelCase folder (`allowedEmails`) and the goal in camelCase |
| What an exploration learned about a screen | `pages/<feature>/<Page>.md`, born only when there is something to write |
| A sequence of screen steps that two or more flows repeat and that must change together in all of them | `steps/<what it does>.yaml` |
| A navigation shortcut (open a screen) | written in the flow, not a step |
| Data a flow needs: a reset, a change mid-flow, a screen's seed | a scenario in `stack/scenarios/scenarios.ts`; a new parameter also in `steps/request.js` |
| A receipt's content a scenario needs in `fileContents` | `stack/scenarios/fixtures/`; the scenario writes its bytes next to the `files` record |
| A file a flow shares with the app, as another Android app would | `stack/scenarios/fixtures/`; the `shareReceipt` scenario (`stack/scenarios/share.ts`) pushes it to the phone and runs the `SEND` through adb, because Maestro has no shell |
| A tool run from the terminal | a `.ts` in `stack/commands/` with its `pnpm journeys:*` script |
| What two or more of the `stack/` folders need to reach the repository or the emulators | `stack/shared/` |
| A throwaway flow | `.local/explore/<branch without #>/` |
| Anything a round or a tool writes | `.local/`, configured to land there |

**Why:** the names say what each folder holds, not which Maestro command calls it — "scripts"
used to mean both the data and the terminal tools. The folders split by where a file runs: Maestro
runs `deviceChecks/` and `steps/`, Node and the shell run `stack/`, whose four levels keep the
emulator's plumbing apart from the test data. Maestro's own layout (flows by feature, reusable
flows apart) is kept; the data follows Bluesky's `__e2e__`: Maestro's `runScript` runs in an engine
of its own, with no Node, no `import` and no TypeScript, so the logic lives in a Node server and the
flow only names the scenario. The `.local/` folder gathers what is generated, so the root shows
only content.
`deviceChecks/` is not `flows/` because "flow" is Maestro's word for any YAML, steps and drafts
included, and the folder holds what only the device can check.

**How to apply:**

- **Imports in `stack/` only go down**: `commands/` imports from `runner/`, `scenarios/` and
  `shared/`; `runner/` from `scenarios/` and `shared/`; `scenarios/` from `shared/`; `shared/`
  imports nothing of `journeys/`. `oxlint.config.ts` refuses an import that goes up, in the commit
  too; a new folder in `stack/` gets its line there.
- **Nothing inside `deviceChecks/` but journeys**: the `*/*` of `config.yaml` would run it as one.
  A flow kept because the person asked for it lives there too, even when a cheaper test exists.
- **A note is flat and mirrors the page**: `pages/home/HomePage.md` for
  `features/home/pages/HomePage/`, with no folder per page and no empty file.
- **Drafts are grouped by branch** (`.local/explore/36-notas-das-telas/`), so the triage at the
  branch's end deletes one folder.
- **A step earns its file** when it is a sequence of screen actions that several flows share and
  that must change in one place (signing in, with its 60 s wait for the first bundle). A step hides
  what the flow does, so a shortcut stays in the flow.
- **No loose `.js` for data.** A new kind of data is a scenario, typed, written with the Firebase
  SDK (`setDoc`, `updateDoc`…) on the database the scenario receives; the only JavaScript Maestro
  runs is `steps/request.js`.
- **A receipt a scenario writes has real bytes in `fileContents/{id}`**, next to the `files/{id}` record
  and the entry that points to it, so the viewer reads it as it would in production. The bytes come from
  a file of `stack/scenarios/fixtures/`, never inline. A PDF is stored as it is, as the app stores it.
- **Nothing new loose at the root.** A new tool or configuration file enters the tree above.
