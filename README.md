# LivePad

Rust WASM migration of **[LNbits ChaosPad](https://github.com/lnbits/chaospad/tree/c3d07f4b1bcec28f0e263f88fce5628e2dfabe51)** by Ben Arc. The [original license](LICENSE) names Alan Bits and specifies DBAD 1.1. The source manifest says MIT. The original license file and third-party notices are preserved here.

**Unreleased development build.** Use LNbits [dev e3a66e8035a8708cae1614312dadfe57cd26d21e](https://github.com/lnbits/lnbits/tree/e3a66e8035a8708cae1614312dadfe57cd26d21e). Its project version is 1.7.1, the numeric value in the manifest. Released v1.7.1 lacks atomic storage transactions.

## Missing features

**Unmodified ChaosPad clients cannot connect to LivePad.** The pinned WASM host rejects raw Yjs snapshot uploads before they reach the extension. It also cannot deliver the original binary WebSocket frames for edits, heartbeats or teleprompter controls.

Use the bundled browser editor for collaborative editing, saved snapshots, reconnects and shared playback. These workflows passed two-client browser tests. Custom clients can follow the [LivePad protocol](PROTOCOL.md) and [adapter](dev/codec.js) to send base64 Yjs updates and room commands in JSON. WebSocket notifications signal when to fetch the latest state.

Each room supports ten simultaneous editors. Scripts are limited to 20,000 UTF-16 code units and 192 KiB of Yjs state including edit history. A heavily edited script can reach the byte limit first.

## Share a script

1. On a fresh installation enable LivePad, open **New Pad** and give the pad a name. The names, search, paginated list, CSV export, rename and delete controls are private to the creator.
2. Launch the pad and share its URL or QR code only with trusted editors. Anyone with the link can read and change the text or control playback. The lock prevents accidental typing on this screen. It does not restrict other users. There is no end-to-end encryption.
3. Unlock to edit. Wait for **saved** before closing. Speech synthesis uses your browser's installed voices and permissions. If a change fails, keep the tab open to reconnect. Copy unsaved text somewhere safe before reloading.
4. Choose **Teleprompter** to open every screen, then **Play**. Slower, Faster, Play, Pause, Replay, Restart and Cancel are shared. Mirror and browser fullscreen apply locally. Tap the script on mobile to restore the controls. Fullscreen and screen wake lock depend on device and frame support.

![Desktop shared editor](docs/editor.png)

<img src="docs/reader.png" width="300" alt="Compact reading view">

## Install and configure

Use a fresh disposable LNbits instance on the pinned revision. For a local installation build the package below. Point the WASM development manifest configuration at a trusted local manifest with its matching version, SHA-256, config, permissions and ZIP URL. In Extensions, select LivePad, review the permissions, install and enable it for your account. The test harness automates the same installation from local bytes. There is no published release or registry entry. No Python data import, wallet keys, relay configuration or external service is required.

| Permission | Purpose |
| --- | --- |
| ext.storage.read | Read account-owned metadata, room state and snapshots. Public routes resolve the owner by pad ID. |
| ext.storage.write | Persist revisions, edits, renames, deletions and expiring seats. |
| ext.storage.transaction | Commit related rows and admission decisions together. |
| websocket.publish | Announce a sequence change on the room channel. The channel carries no scripts or session tokens. |
| websocket.subscribe | Listen through the parent bridge. Re-read authoritative state after hints. |

## Development

Use Rust 1.96.1, Node 24, Python 3.12 with uv, and clean checkouts of the pinned [core](https://github.com/lnbits/lnbits) and [registry tools](https://github.com/lnbits/lnbits-extensions-wasm/tree/f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687). Set absolute paths for both. The core checkout must have no live data or local production configuration.

```sh
export LNBITS_CORE_PATH=/path/to/clean/lnbits
export LNBITS_REGISTRY_PATH=/path/to/lnbits-extensions-wasm
export RUSTUP_TOOLCHAIN=1.96.1
rustup toolchain install 1.96.1 --profile minimal --component rustfmt,clippy --target wasm32-wasip2
(cd "$LNBITS_CORE_PATH" && uv sync --locked && npm ci && npx playwright install chromium)
npm ci --ignore-scripts
make check
make package PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
make test-integration PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
```

The integration suite binds loopback port 18131 by default. Change it with LIVEPAD_TEST_PORT. Set CHAOSPAD_SOURCE to the local original checkout containing the commit above for side-by-side Playwright comparisons and binary client checks. The original browser's Yjs CDN import is fulfilled locally from the matching npm version. The migration bundles Yjs and precompiles Vue templates for CSP. Edit dev sources and run make frontend to regenerate static/app.js and static/codec.js.

| Scope | Checks |
| --- | --- |
| Rust | Plain text and UTF-16 boundaries, invalid updates, concurrent merges, duplicate and reordered writes, seat expiry, playback and retention slots |
| Installer and API | ZIP and Wasmtime exports, permission approval, schema, activation cycle, two users, owner isolation, public edits, limit failures, channel size, reconnects and deletion |
| Browser | Admin forms and list, QR link, simultaneous edits, controls across devices, lost response recovery, console, CSP, light and dark screenshots at 1440 × 960 and 390 × 844 |
| Comparison | Original and LivePad lists, forms, paper editor and reader under dist. Host navigation persists above iframe dialogs and the core page footer is absent. Synthetic IDs and relative timestamps vary. |

## Release gate

Release requires verified compatibility with the original binary clients. Review installation, original comparisons, test reports and main CI. Only after all gates pass, tag the exact verified commit v0.1.0 once. The tag workflow verifies dist/livepad-0.1.0.zip and SHA256SUMS, passes that same tested archive to the release job, and publishes with RELEASE.md. Download both files anonymously and compare checksums. Registry publication requires a verified compatible numbered core release.
