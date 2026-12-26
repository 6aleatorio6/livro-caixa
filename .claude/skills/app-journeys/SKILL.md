---
name: app-journeys
description: >-
  How this session uses the Livro-Caixa app for real, on the Android emulator of the developer's
  PC, through Maestro's CLI and adb from this container, against the Firebase emulators: starting
  the stack, the test data, signing in as a test account, reading the screen in dp, taking
  screenshots, checking a screen against the .pen design, the screen notes (journeys/pages) and
  the drafts by branch, what a journey is for (the developer testing by hand), when a flow is kept
  and what a bug it finds becomes, how to write the Maestro flow, and the counted round. Use
  whenever the task is to open the app, navigate it, check something on screen, take a screenshot
  of the app, or write or run the journeys. Triggers: "abre o app", "navega no app", "confere no
  emulador", "tira print do app", "roda as jornadas", "guarda esse caminho", "vira jornada",
  "Maestro", "jornada".
allowed-tools: Bash(pnpm journeys:run *) Bash(pnpm journeys:inspect *) Bash(adb devices) Bash(adb exec-out screencap *)
---

# App journeys

The Android emulator runs on the developer's PC: this container has no hardware acceleration.
Everything else runs here. The container shares the PC's network (`--network host` in the
claude-box launcher), so `localhost` here is the PC's: Maestro and adb talk to the PC's adb server
on `localhost:5037`, and the app reaches the stack on the device's own `127.0.0.1`, which `adb reverse`
of 8081 (Metro), 9099 (Auth) and 8080 (Firestore) takes to the PC. The same path serves the AVD, a
redroid container and a phone; `10.0.2.2` exists only on the AVD, and `apps/mobile/firebase.json`
(`android_bypass_emulator_url_remap`) stops React Native Firebase from swapping `127.0.0.1` for it.
Java, Maestro and the Android SDK's adb come from the PC: the claude-box mounts them and puts them
on the `PATH`, outside this repository. A missing one is the box's to fix: tell the person.

Four commands, all from the repository root:

- `pnpm journeys:stack` (`journeys/stack/commands/stack.sh`): the stack.
- `pnpm journeys:run [<flow> | tag:<name>]` (`journeys/stack/commands/run.ts`): picks the device (the
  `ANDROID_SERIAL` one, or the only one on adb; with two and no variable it stops and lists the
  serials), prepares it (app drawing on, animations off: see the black-screenshot trap; the `adb reverse` of
  the stack's ports), deletes old rounds, serves the test data and runs Maestro on that device.
- `pnpm journeys:inspect [<selector>…]` (`journeys/stack/commands/inspect.ts`): the screen's nodes, in dp.
- `pnpm journeys:seed <scenario> [PARAM=value …]` (`journeys/stack/commands/seed.ts`): runs one scenario of
  `stack/scenarios/scenarios.ts` on the stack's Firestore, with no flow and no device (`shareReceipt` still needs
  one), and prints what it returns as JSON. `--help` lists the scenarios. It refuses during a round.

Where each file goes, and when something becomes a step or a scenario: `journeys/CLAUDE.md`.

## The stack

`pnpm journeys:stack` starts the Firebase emulators and Metro, with
`EXPO_PUBLIC_USE_FIREBASE_EMULATOR=true`. This session starts it in the background and waits for
"Pilha das jornadas de pé"; it refuses to start when one of its ports is taken, which means another
stack or another Metro is up: never take it down. It needs:

- an Android device on adb, opened by the person: the `Livro_Caixa_API_35` AVD (Android 15, the
  default image without Google Play, Pixel 7 profile at density 420; Android 16 is a trap below),
  or a redroid container (`127.0.0.1:5600`, the ezfacil script; `adb shell wm size 1080x2400` gives
  it the Pixel 7's 411 × 914 dp), or a phone. All have the status and navigation bars, so
  `adb exec-out screencap -p` and Maestro's `takeScreenshot` show them. With more than one on adb,
  `ANDROID_SERIAL=<serial>` picks the device for `journeys:run`, `journeys:inspect` and every
  `adb` call of this session.
- the debug APK installed on it, built for its architecture: `pnpm android` builds only the
  connected device's (`arm64-v8a` on a phone, `x86_64` on the AVD and redroid), and a build for
  one crashes on the other (`couldn't find DSO to load: libreactnative.so`). For several devices,
  `cd apps/mobile/android && ./gradlew assembleDebug -PreactNativeArchitectures=arm64-v8a,x86_64`. The debug build loads the JavaScript from Metro, so a JS change
  needs no new build: when the native code is unchanged, this session reinstalls the last build
  with `adb install -r apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`. A native
  change (a new native package, `app.json`) needs `pnpm android --no-bundler` on the PC: without
  the flag it leaves a Metro of its own on 8081, without the variable, and the stack refuses to
  start.
- `apps/mobile/google-services.json`: the emulators start with its project id, the one the app
  uses.

## Using the app

1. `adb devices` lists `emulator-5554`. No device: ask the person to open the AVD.
2. Check that no other round is running: one device and one Firestore serve every session, and
   each flow wipes the data. `adb shell ps -A | grep dev.mobile.maestro` prints the Maestro driver
   only while a round runs: at the end, Maestro uninstalls it, which also frees `uiautomator` for
   `pnpm journeys:inspect`. A run with `--no-reinstall-driver` skips that uninstall and leaves the
   driver holding `uiautomator`, so `journeys:run` never passes it.
3. Every exploration starts like a journey, from a draft (a throwaway flow) in
   `journeys/.local/explore/<branch without #>/` (outside Git; see "Drafts" below), which reaches
   `journeys/` by `../../../`, one level more than a flow in `deviceChecks/`:

   ```yaml
   # Abre Configurações como o Bruno.
   # Uso: nenhum estado antes; começa do zero.
   appId: dev.leonardolf.livrocaixa
   ---
   - runFlow:
       file: ../../../steps/startAs.yaml
       env:
         PROFILE: member
   - tapOn: Configurações
   ```

   `pnpm journeys:run journeys/.local/explore/<branch>/<name>.yaml` runs it (about 26 s). A flow
   outside `deviceChecks/` is not a counted round: it goes to `captures/explore/`. The app stays on the
   screen where the flow stopped, so the next step is
   another throwaway flow without `startAs` or `launchApp`, which goes on from there (about 12 s).
   `startAs` takes `admin` (Ana Souza), `member` (Bruno Souza) or `outsider` (Carla Lima, outside
   the allowed list); the accounts live only in `journeys/stack/scenarios/accounts.ts`.
4. Read the screen with `pnpm journeys:inspect <selector>…`: one line per matching node, with its
   text, accessibility label, id, size and position in dp, center and states (clickable, selected,
   disabled). The selector works like a flow's: text (a full regex, or literal when it isn't one)
   matches the text or the accessibility label; `id:<regex>` matches the resource id. With no
   selector, every node with a text, label or id.
5. Only when color or composition matter:
   `adb exec-out screencap -p > journeys/.local/captures/screen/<name>.png`. Every image read goes
   linked in the answer. For the dark theme, `adb shell cmd uimode night yes` before the capture
   and `adb shell cmd uimode night no` after: the app follows the phone's scheme when it comes back
   to the front, with no new build.

Selectors in a flow, in this order: the visible text or the accessibility label (`text` also
matches the Android content description, so a `Button`'s `label` works), then a `testID` (`id:`)
only where the text changes from run to run. Never a position (`point`, `index`). Before running an
unfamiliar step, `maestro check-syntax <flow>` checks it, and the `context7` skill has Maestro's
commands.

## Screen notes

`journeys/pages/<feature>/<Page>.md`, one flat file per page of
`apps/mobile/src/features/<feature>/pages/<Page>/`, in pt-BR: how to get there (`## Chegar`), which
scenario gives which state (`## Cenários de dados`) and the traps (`## Armadilhas`). Only what
neither the screen nor its doc says and that saves the next session a step.

- **Read the screen's note before exploring it** (`ls journeys/pages/*/`).
- **Record what the exploration found**, in the same commit as the code it describes. A note is born
  only when there is something to write. A wrong line is fixed or deleted on the spot.
- **A workaround for one of our own commands is not a note:** the command gains the option.
- **Several agents share one device:** an agent that can't write a note returns its lines under
  "Para as notas", and the session writes them.

## Drafts

A draft's first line is a pt-BR comment saying what it does, followed by `# Uso:` with the state it
needs. A draft that only seeds data is not a file: it is a scenario called by `pnpm journeys:seed`.
`reset` with the app open drops its listeners (which is why `startAs` stops the app first), so run
`adb shell am force-stop dev.leonardolf.livrocaixa` before it. Before writing a draft, list what the branch already has:
`grep -Hm1 '' journeys/.local/explore/<branch>/*`. At the branch's end, triage them: a useful seed
becomes a scenario in `stack/scenarios/scenarios.ts`, a repeated screen sequence a step in `steps/`, a trap a
line in the screen's note. Then delete that branch's folder, and only it.

## No Maestro MCP

This project has no Maestro MCP, on purpose; don't register one. Every round starts Maestro's
driver over the MCP's, which then answers "Device server died" until someone reconnects it, and a
build that runs unattended has nobody to do that. Its `inspect_screen` brings the whole hierarchy
into the conversation (30 KB on Configurações) and `take_screenshot` an image per call. And an MCP
is only ever called by the AI: there is no person to keep it for.

## Checking against the design

Put the screenshot next to the frame of the `.pen`, read with the `pencil` MCP (skill `design`).
React Native has no computed style: sizes and positions come from `pnpm journeys:inspect`, in dp,
next to the frame's values; colors are compared on the screenshot. Name each divergence with the
node it differs from.

## What a journey is for

A journey is the developer testing by hand: open the app, explore, find and analyze bugs, and see
the app's state. What it finds becomes a cheaper test (a page, contract, unit or rules test: skill
`testing`) or a line in the screen's note. A journey is never the only test of a behavior that a
cheaper test can reach.

- **A bug a journey finds** becomes, first, a failing test in the cheapest layer that reproduces it;
  then the fix; then the journey again, to see it on screen. Ex.: the no-access screen showing
  another person's e-mail is a page test with the session from a sign-in scenario.
- **A flow comes out of an exploration, never out of a plan.** A plan schedules the exploration of
  the paths a change touches (the profiles, the states, the screens it crosses) and asks for its
  findings; it doesn't list flows to write, and a plan's coverage table doesn't count a flow. A flow
  written from the plan's text has no one looking at the screen: in G2 the "Remover" flow tapped
  another person's button and passed.
- **A flow is kept only when at least one of its checks runs only on the device** (the app's JS
  engine, Hermes, which Jest doesn't use; a native module or picker; an intent from another app), or
  when the person asks for it ("guarda esse caminho"). Its `# Coberto por:` list says which check
  that is. A bug, a difference between profiles or a behavior change is no reason by itself:
  everything else found becomes a cheaper test or a line in the note.
- **Every other check of a kept flow has a cheaper test**, or gets one in the same commit; a check
  with none is a missing test, written in the layer that proves it.
- **A path that already has a flow** gets that flow updated, not a second one.
- **Only a person judges** how it feels to use (scroll, gestures, delays) and the screen against the
  design: it goes to a "só uma pessoa julga" list, not into a flow.
- **The emulators can't reproduce** the real Google sign-in: a person checks it.
- **Exploring** answers with the linked screenshot or the `inspect` lines and needs no flow.

## Writing the journey

- The flow's header comment, after the goal, has a `# Coberto por:` list: one line per check in the
  flow, with the tests that cover it. A review reads it to see why the flow is kept, and a change
  that moves or renames one of those tests updates the list in the same commit.

  ```yaml
  # Quem entra com um e-mail fora da lista vê o aviso com o próprio e-mail, e Sair volta ao login.
  # Coberto por:
  # - Carla em sem acesso: _layout.test.tsx e o contrato do allowedEmailQueryService (emailOutsideList).
  # - O e-mail dela no aviso: NoAccessPage.test.tsx, com a sessão do outsiderSignsIn.
  ```
- The first step is always `steps/startAs.yaml` with the `PROFILE`: each flow starts from the same
  data, and its `launchApp` with `clearState` drops the previous session. Switching accounts mid-flow
  is `steps/signInAs.yaml` with the `LINK` (`${output.accounts.<profile>.signInLink}`), which keeps
  the data.
- The keyboard closes with `pressKey: Enter`, never `hideKeyboard`: on Android that is a Back sent without
  checking the keyboard (Maestro's `AndroidDriver.hideKeyboard`), so when the keyboard has already closed
  the app leaves the screen. The app's fields are single-line, and Enter only takes the focus away.
- Picking a file in Android's picker is `steps/pickFile.yaml` with the `FILE`, from the open picker to
  the file in Downloads.
- Android's own screens (file picker, calendar) follow the device's language: a selector accepts both
  (`Show roots|Mostrar raízes`, `Previous month|Mês passado`).
- Data that changes mid-flow, as someone outside the app would change it, is a scenario of
  `journeys/stack/scenarios/scenarios.ts`, asked for by `steps/request.js`:

  ```yaml
  - runScript:
      file: ../../steps/request.js
      env:
        SCENARIO: removeAdmin
        EMAIL: ${output.accounts.admin.email}
  ```
- One assertion per state checked (`assertVisible`, `assertNotVisible`), then
  `takeScreenshot: <screen>--<state>`: Maestro saves it in the flow's own artifact folder and
  rejects a path outside it. Absence is proven with `assertNotVisible`, never by a missing step.
- A journey goes in the same commit as the behavior it checks and the cheaper tests that cover it
  (skill `commit-convention`).

## The counted round

1. Build the path in throwaway flows; then write the flow in `deviceChecks/<feature>/`.
2. Run the round: `pnpm journeys:run [<flow path> | tag:<name>]`. A flow path runs that flow;
   `tag:<name>` runs the flows with that tag (`tags:` in the flow, one per feature: `share`);
   nothing runs every flow. Day to day, run the flow or the tag that changed; every flow
   runs before the merge.
3. Each round gets `journeys/.local/captures/<YYYY-MM-DD-HHMMSS>/`, outside Git: `report.xml`, the
   JUnit report with each flow's time, and Maestro's session folder, with one folder per flow
   holding its `takeScreenshot/` captures, its `commands.json` (each step's duration) and its
   `logs/` (the device's logcat included). Each round deletes the old ones (what it keeps:
   `journeys/CLAUDE.md`); copy what a report must keep into a folder of its own.
4. The flows run one after the other, never in shards: each one wipes the emulator's Firestore,
   and the app is one family per database, so two at once would erase each other's data. When the
   measured time of every flow passes about 30 minutes, bring it to the person: parallel runs need
   one stack per Android emulator.

Only a passing round lets the journey be committed. A failure that isn't clearly a defect of the
new code (a selector, a timing) is investigated with `pnpm journeys:inspect` and the round's
`commands.json` before changing the flow; when it is unclear whether it is a regression, ask.

A failed round is read before it is rerun: the failing step in `report.xml`, the data server's
warnings and `firestore-debug.log`. A scenario that fails (a 500 from the data server) is a harness
defect to fix, never a rerun until green: in G3, two rounds reran past one hid a screen stuck in
error and a toast that the app shows to real people too.

`assertNoErrors` sees only the end of a flow, and a toast lasts seconds. An error toast or error
state seen anywhere in a round's captures, or by the person watching the device, is reproduced in a
throwaway flow before the round counts as passing.

## Traps

- **Metro without the variable:** the test link sends back to sign-in, and the flow fails waiting
  for the next screen. The stack must have been started by `pnpm journeys:stack`, not by
  `pnpm mobile start`.
- **The Firebase emulators down:** sign-in shows the error toast and the flow fails. Restart the
  stack. After a few hours the stack can fall by itself (`Error: An unexpected error has occurred`
  in its log, twice in G4, once right after a `touch` of the rules) and leave the Firestore Java on
  8080: kill that process, then `pnpm journeys:stack` again.
- **Metro serves an old bundle after a rebase** (the rebase rewrites the app's files one commit at a
  time, and Metro bundles one of the intermediate states: "Unable to resolve …" in the stack log, a
  Render Error on the device that the code at `HEAD` can't produce). Restart the stack after every
  rebase, before a round. The Firestore emulator can keep the rules of an intermediate commit the
  same way: a write the current `apps/admin/firestore.rules` accepts fails with `PERMISSION_DENIED`
  in the logcat (`Firestore` tag), and the screen only flashes an error toast. On 2026-10-30 the
  #17 rebase left the #16 rules, which refuse a PDF receipt. When the stack is another session's,
  reload the rules without taking it down: `PUT
  http://localhost:8080/emulator/v1/projects/<project id>:securityRules` with the body
  `{"rules":{"files":[{"name":"firestore.rules","content":"<the file>"}]}}`.
- **The emulator loses its network** (`wlan0` NO-CARRIER, `ping 10.0.2.2` says "Network is
  unreachable"; Firestore fails with ENETUNREACH; twice in G4). Toggling wifi or airplane
  mode doesn't bring the virtual AP back; `adb reboot` does, without the person. Wait for
  `sys.boot_completed`, then run the round again.
- **A LogBox banner covers the bottom of the screen.** Any `console.warn` of the debug build shows
  "Open debugger to view warnings.", and a tap on a tab or a floating button ("Nova tag") lands on
  the banner: the flow fails on the next check. The Metro log has the warning. The ones a device
  always raises are ignored in `apps/mobile/src/core/ignore*Warning.ts`.
- **Port 4020 taken:** `pnpm journeys:run` serves the test data there and refuses to start; another
  round is running.
- **A change to a config plugin** (`app.config.ts`, a plugin's options in `app.json`) needs
  `cd apps/mobile && npx expo prebuild --platform android --no-install` on the PC before
  `pnpm android`:
  `expo run:android` only runs the prebuild when `android/` is missing, so the plugin never reaches
  the APK (2026-11-08: the `configChanges` plugin was built without it, and `cmd package
  resolve-activity` still showed the old `configChanges=0x80000fb3`).
- **The app missing from Android's share targets:** `adb shell cmd package query-activities -a
  android.intent.action.SEND -t application/pdf` must list its `MainActivity`; without it, the
  installed APK doesn't declare the share.
- **The adb version:** use only the PC's adb, the one the claude-box puts on the `PATH`. A client
  of another version kills the PC's adb server and starts its own.
- **Android 16 makes every tap take about 10 s.** `expo-splash-screen` holds the app's drawing
  until `SplashScreen.hide()`; Android 16 waits only 2 s for a drawn frame to hand the splash over,
  gives up, and leaves the app's window in an animation that never ends. Every injected tap waits
  for it (`Timed out waiting for animations to complete` and `transferring splash screen timeout`
  in the logcat). People don't notice, since a real touch doesn't wait. Android 15 doesn't have
  this path: keep the journeys on the `Livro_Caixa_API_35` AVD.
- **A density override** (`adb shell wm density` printing an `Override density` next to the
  physical 420) makes the screen narrower in dp than the design's 411, so every comparison with
  the `.pen` drifts and everything looks oversized. `adb shell wm density reset`, then relaunch
  the app.
- **A black screenshot over a full view hierarchy** is the ATD image's `drawing_enabled=0` (the
  journeys' command and `scripts/android.sh` set it back each run). When the emulator was opened
  after the last run: `adb shell setprop debug.hwui.drawing_enabled 1`, then relaunch the app. Or
  the next trap.
- **A session left from an earlier stack holds the splash forever.** The Auth emulator starts
  empty, so a session the app kept has an invalid refresh token (`INVALID_REFRESH_TOKEN` in the
  logcat). Firestore retries `UNAUTHENTICATED` without ever failing, `useAccess` stays `loading`,
  and `SplashScreen.hide()` never runs: black on ATD, the splash elsewhere. The sign-in page sits
  in the hierarchy all the while, since its guard also takes `loading`. `adb shell dumpsys activity
  top` names the culprit: `mLastPerformTraversalsFailedReason=predraw_expo.modules.splashscreen…`.
  The flows don't hit it (`clearState`); by hand, `adb shell pm clear dev.leonardolf.livrocaixa`.
