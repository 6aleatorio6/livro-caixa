# Where each file of the journeys goes

**The journeys live in `deviceChecks/<feature>/`, the screen notes in `pages/<feature>/`, the
screen steps the flows share in `steps/`, the test data in `data/`, and everything generated in
`.local/`.** The root holds only the commands and the configuration. How to run and write the journeys, and
what a note holds, is in the `app-journeys` skill.

```
journeys/
  CLAUDE.md                this file
  package.json             only "type": "module", so Node and tsc read the .ts files as ES modules
  tsconfig.json            pnpm typecheck:journeys: test.ts, inspect.ts, seed.ts and data/
  stack.sh                 pnpm journeys:stack: the Firebase emulators and Metro
  test.ts                  pnpm journeys:test
  inspect.ts               pnpm journeys:inspect: the screen's nodes, in dp, through adb
  seed.ts                  pnpm journeys:seed: one scenario on the emulator, without Maestro
  deviceChecks/            the kept journeys: only journeys (config.yaml runs every */*)
    config.yaml
    <feature>/<goal>.yaml  one journey per file
  pages/                   the screen notes: how to get there, which scenario, the traps
    <feature>/<Page>.md    one flat file per page of apps/mobile (features/<feature>/pages/<Page>)
  steps/                   screen steps that several flows run (runFlow)
  data/                    the test data in the emulator's Firestore
    fixtures/              the small committed files scenarios read: the receipt contents a scenario
                           writes to fileContents (comprovante-luz.pdf, two pages; recibo-conserto.jpg)
                           and the files shareFixture pushes to the phone (pix-agua-outubro.pdf, one
                           page; pix-internet-outubro.pdf, one page of R$ 125,50 for the OCR to read;
                           comprovante-duas-paginas.pdf, R$ 87,40 only on its second page)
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
| Data a flow needs: a reset, a change mid-flow, a screen's seed | a scenario in `data/scenarios.ts`; a new parameter also in `data/request.js` |
| A receipt's content a scenario needs in `fileContents` | `data/fixtures/`; the scenario writes its bytes next to the `files` record |
| A file a flow shares with the app, as another Android app would | `data/fixtures/`; the `shareReceipt` scenario (`data/share.ts`) pushes it to the phone and runs the `SEND` through adb, because Maestro has no shell |
| A tool run from the terminal | a `.ts` at the root with its `pnpm journeys:*` script |
| A throwaway flow | `.local/explore/<branch without #>/` |
| Anything a round or a tool writes | `.local/`, configured to land there |

**Why:** the names say what each folder holds, not which Maestro command calls it — "scripts"
used to mean both the data and the terminal tools. Maestro's own layout (flows by feature, reusable
flows apart) is kept; the data follows Bluesky's `__e2e__`: Maestro's `runScript` runs in an engine
of its own, with no Node, no `import` and no TypeScript, so the logic lives in a Node server and the
flow only names the scenario. The `.local/` folder gathers what is generated, so the root shows
only content.
`deviceChecks/` is not `flows/` because "flow" is Maestro's word for any YAML, steps and drafts
included, and the folder holds what only the device can check.

**How to apply:**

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
  runs is `data/request.js`.
- **A receipt a scenario writes has real bytes in `fileContents/{id}`**, next to the `files/{id}`
  record and the entry that points to it, so the viewer reads it as it would in production. The
  bytes come from a file of `data/fixtures/`, never inline. A PDF is stored as it is, as the app
  stores it.
- **Nothing new loose at the root.** A new tool or configuration file enters the tree above.
