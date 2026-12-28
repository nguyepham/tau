# Technology Stack

Snapshot `50b6da0`. npm versions below are root lock resolutions unless marked as ranges, engine constraints or CI selections. See [direct dependencies](dependencies.md) for declarations and licenses.

## Programming Languages

| Language | Version or target | Usage |
| --- | --- | --- |
| TypeScript and TSX | TypeScript 5.9.3, `^5.7.3` declared | CLI, React terminal UI, protocol types, agents, integrations, tests and ACP extension. [tsconfig.json](../../tsconfig.json) selects strict mode, ESNext, bundler resolution and React JSX. |
| JavaScript | Node `>=20.19.0 <21.0.0` or `>=22.12.0` for the CLI and installer | ESM build, install, release and test scripts. The companion uses CommonJS inside VS Code. |
| Go | 1.23 in [shell-parser](../../native/shell-parser/go.mod), 1.25.8 in [tau-tools](../../native/tau-tools/go.mod) | Optional standalone helper executables. These are module directives, not measured compiler versions. |
| Rust | Edition 2024, [stable channel](../../native/tau-voice/rust-toolchain.toml) | Voice engine and Node native binding. The channel does not pin a compiler patch. |
| Python | Interpreter selected at runtime | Persistent Eval kernel. Its source is embedded in [kernelSource.ts](../../src/tools/EvalTool/kernelSource.ts). |
| PowerShell, CSS, JSON, TOML, YAML | No single project-wide version | Windows CI setup, editor presentation, manifests, runtime data, workflows and native toolchains. |

## Frameworks

| Framework or library | Version | Purpose |
| --- | --- | --- |
| React / react-reconciler | 19.1.10 / 0.32.0 | Render the local [Ink implementation](../../src/ink) in a terminal. No separate npm Ink dependency. |
| Commander / Zod | 12.1.0 / 4.6.7 | CLI options and runtime schemas for tools, protocol messages and configuration. |
| Anthropic SDK | 1.3.0 | Messages client and shared stream types. Adapters also normalize other providers. |
| MCP SDK / ACP SDK | 1.32.2 / 0.26.0 | Connect tool servers and agent clients respectively. |
| VS Code extension host | `^1.85.0` for chat, `^1.95.0` for companion | Webview chat via ACP, or terminal integration with an IDE tool server. |
| `ws` / `sharp` / `marked` | 8.22.0 / 0.35.5 / 15.0.12 | WebSocket transport, image processing and Markdown parsing. |
| `mvdan.cc/sh/v3` / `go-git/v5` | 3.11.0 / 5.19.1 | Shell syntax and repository inspection in separate Go helpers. |
| `napi` / Tokio / `webrtc` | 3.12.2 / 1.53.1 / 0.17.2 | N-API 8 binding, asynchronous work and live audio transport. |

## Infrastructure

* **Host:** Local filesystem, Git, shell and OS facilities. JSONL history and local configuration have no mandatory remote database. Platform-specific native voice packages target Windows, macOS and glibc Linux on x64 and arm64.
* **Connected services:** Configurable model endpoints, MCP servers, Firecrawl, optional telemetry and remote control. Browser automation uses Chromium. Language servers run as separate processes.
* **Distribution:** npm registry for CLI, installer and optional voice packages. VS Code extensions have independent VSIX packaging scripts. GitHub Actions runs builds, package checks and native artifact assembly. No tracked cloud provisioning stack.

## Build Tools

| Tool | Version evidence | Role |
| --- | --- | --- |
| npm | No root `packageManager` pin. CI uses npm 11 for canonical shrinkwrap verification and npm 12 for install policy. | Workspace install, lifecycle scripts, tarballs and release checks. |
| esbuild | 0.28.2 | [Default build](../../build.mjs) emits the Node launcher and application bundle. [Editor build](../../editors/vscode/esbuild.mjs) is separate. |
| Bun | 1.4.5 in [CI](../../.github/workflows/ci.yml) | Alternate [build.ts](../../build.ts) and source test execution. [bunfig.toml](../../bunfig.toml) preloads shims. |
| Go toolchain | Per-module directives above | `npm run build:native-shell` and `npm run build:native-tools` build optional helpers. |
| Cargo, CMake | Stable Rust, lockfile, no single CMake release pinned | `npm run build:native-voice` invokes a locked release build. The workflow sets a CMake policy minimum, not an installed version. |
| VSCE | No version pinned in either extension manifest | Produce installable extension archives. |

## Testing Tools

| Tool | Version evidence | Coverage area |
| --- | --- | --- |
| Node test runner | CI matrix Node 20.19.0 and 22.x, additional 24.x and 26.x jobs | CLI, lifecycle scripts, release gates, integrations and companion tests. |
| Bun test runner and scripts | CI 1.4.5 | Colocated TypeScript suites via `test/run-source-tests.mjs`. |
| `@xterm/headless` | `^6.0.0` root development range, `6.0.0` in the MCP harness | Reconstruct terminal screens in automated tests. |
| Local fake providers and servers | In-repo code at `50b6da0` | Exercise tool round trips, prompt composition, streaming, plugin behavior and MCP instructions. |
| Cargo test and Node addon tests | Rust stable and Node 20.19.0 in native workflow | Exercise media logic, addon behavior and installation without a local compiler. |

[Quality assessment](code-quality-assessment.md) distinguishes discovered test files, CI configuration and measured coverage.
