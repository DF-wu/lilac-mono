# Native hold-to-dictate verification

Recorded 2026-11-29 on fork base `c29dbf520977c49e5a1adfd9affc1f0bf06f426d`.
This follow-up reuses the recorder and direct ASR upload shipped in PRs #124 and #134.
It adds no service, dependency, transport, or send path.

## Source contracts

- [Native dictation setup and behavior](native-surface.md#hold-to-dictate).
- [Shortcut schema, validation, platform conventions and release matching](../apps/web/src/keybindings.ts).
- [Existing application shortcut guards](../apps/web/src/shortcuts.tsx) and
  [composer recorder ownership and lifecycle](../apps/web/src/components/DictationButton.tsx).
- [Recorder, cancellation, MP4 preference and WebM fallback](../apps/web/src/dictation.ts).
- [Version-1 storage compatibility and rollback](../MIGRATIONS.md#native-hold-to-dictate-shortcut).
- [Architecture policy](../scripts/architecture/README.md) and
  [upstream seam registrations](../scripts/fork/upstream-footprint.txt).

## Regression results

| Check | Result |
| --- | --- |
| Focused shortcut, recorder and editor tests | 58 passed; old saved bindings retain custom values and `null`, only the absent new action defaults to `null`, malformed/unknown/missing old actions and duplicate assignments remain rejected |
| Full web suite | 846 passed, including the React Compiler regression gate |
| Web TypeScript and production build | Passed; build retains the existing large-chunk advisory |
| Full `bun run check` | All 58 gates passed |
| Strict upstream footprint | Pristine fork main: 241 allowed, 0 unlisted, 0 stale. Follow-up: 246 allowed, 0 unlisted, 0 stale |
| Local browser regression | 15 scenarios passed in Chromium with synthetic Web Audio microphone streams, real MediaRecorder MP4 bytes and fixture ASR responses; no input submission |
| UI review | Real composer/settings at 1440×1000; settings at 390×844; production KeybindingsSettings rendered in the design-system gallery |

The browser regression covers held recording, one upload on release, editable draft preservation,
repeat suppression, clicks during a held take, ordinary click recording unaffected by keyup,
modifier-first release, early release before delayed permission and late-stream cleanup, blur,
pagehide, tab hiding, Escape, IME/AltGraph/defaultPrevented, wrong modifiers, editing conflicts,
unrelated text fields, normal chat focus, settings/shortcut-recorder/menu/assistant overlays,
navigation, loss of editor editability, changed bindings, unavailable ASR, simulated macOS Cmd
release without a main-key keyup, and aborted transcription with a late response.

The first check invocation used `/usr/bin/cargo`/`rustc`, which lacked the musl standard library.
Selecting the already-installed Rust 1.94.1 toolchain with a command-local PATH and
`RUSTUP_TOOLCHAIN=1.94.1` resolved it; no host configuration was changed. An introduced React
Compiler callback-initialization regression was fixed before the successful final checks.

Current upstream main was verified as `0687b3a96ee403ecaebb362375b661b5c7e6e28b` via
`git ls-remote upstream refs/heads/main`. The footprint comparison uses merge base
`2857d3076fee6561e86e94b97d78173715f0af61`. Five necessary upstream-owned shortcut/gallery
seams are registered; the recorder/uploader stays fork-owned. Pristine fork main has no footprint
failures to mask or waive.

## Reproduce locally

Run `bun run dev:web` in a clean checkout and use its seeded **empty** thread URL. The fixture stays
on loopback; it needs no production credentials, real microphone, or reachable ASR service.
The browser script accepts an externally installed Playwright Core runtime and Chromium executable,
so the application gains no browser-testing dependency:

```sh
node apps/web/tests/dictation-shortcut.browser.cjs \
  /absolute/path/to/playwright-core \
  /absolute/path/to/chromium \
  'http://127.0.0.1:PORT/?thread=SEEDED_EMPTY_THREAD_ID' \
  /tmp/lilac-push-to-talk-evidence

bun run test:web keybindings.test.ts dictation.test.ts composer-tiptap.test.ts
bun run build:web
bun run check
bun run fork:footprint -- --strict --upstream=0687b3a96ee403ecaebb362375b661b5c7e6e28b
```

The browser script writes `browser-results.json`, `keyboard-settings.png`, `held-recording.png`, and
`editable-result.png`. The recorded task evidence additionally includes `keyboard-settings-mobile.png`,
`design-system.png`, complete gate/build logs and the pristine footprint comparison. Local artifact
directory: `/home/df/.t3/artifacts/native-asr-push-to-talk-20261129`.

## Limits

T3 preview reported unavailable; verification used local Playwright Core with headless Chromium.
The dev server binds `127.0.0.1`, so the demo is accessible only on this machine without an existing
tunnel. No network or application settings were changed to expose it. The pre-login bootstrap 401
is expected; the completed browser regression records no page errors.

No physical microphone, real ASR, macOS hardware, native permission dialog, Safari, or OS-reserved
shortcut was exercised. macOS key-release behavior was simulated with a Mac user agent and Meta
events. WebM fallback is covered by the recorder unit tests; Chromium browser runs used MP4.
Editor editability loss is simulated in the DOM; existing composer authority/draft-change cancellation
is also preserved in production code. Upload cancellation cannot retract bytes already received by
a real ASR service. No production audio, secrets, deployment, or upstream writes were used.
