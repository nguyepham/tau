# Code Quality Assessment

**Scope:** static review of Git `50b6da0`, tracked source, manifests, test discovery and workflow files. No application tests, release builds or coverage instrumentation were run for this documentation. CI configuration indicates intended checks, not the outcome of any run.

## Test Coverage

**Overall: good breadth, unknown line and branch coverage.** The checkout contains 610 files matching `*.test.{ts,tsx,mjs,js}`. These are files, not test cases. No coverage percentage or enforced minimum was identified in the tracked workflows.

| Scope | Files | Evidence |
| --- | ---: | --- |
| `src/` | 326 | 324 TypeScript and 2 TSX tests. [Source runner](../../test/run-source-tests.mjs) selects Bun test mode or script execution per file. |
| `test/` | 276 | 274 `.test.mjs` files and 2 `.test.ts` files. Includes CLI, provider, rendering, permission, lifecycle and release checks. |
| `tau-vscode/` | 6 | Node tests for extension behavior, presentation, state, lockfiles, handlers and server. |
| `packages/tau-installer/` | 1 | [Installer tests](../../packages/tau-installer/test/installer.test.mjs). |
| `native/tau-voice/` | 1 | [Node addon tests](../../native/tau-voice/test/addon.test.mjs). Rust inline tests are additional. |

* **Unit tests:** Colocated tests cover provider conversions, event handling, settings, rendering and utilities. The Rust engine has 14 `#[test]` attributes across `audio.rs`, `device/linux.rs` and `live.rs`. No tracked `*_test.go` files were found in either Go module.
* **Integration tests:** Local fake models, MCP fixtures, real CLI child processes and terminal emulation exercise cross-module behavior. [Print](../../labs/print-mode/README.md) and [mod](../../labs/mods/README.md) labs add end-to-end scenarios. The [MCP instructions harness](../../test/mcp-instructions/run.mjs) distinguishes fake and live traffic.
* **CI:** [ci.yml](../../.github/workflows/ci.yml) includes Ubuntu, macOS and Windows on Node 20.19.0 and 22.x, plus npm 12 install policy, Windows without Git Bash, Node 26 networking and Bun checks. [Native voice](../../.github/workflows/native-voice.yml) is a separate manual workflow with architecture-specific builds, engine and addon tests and artifact checks. It is not a per-PR gate.

## Code Quality Indicators

| Indicator | Assessment | Evidence |
| --- | --- | --- |
| Linting | Limited | No root lint script or tracked ESLint/Biome config identified. [Companion lint](../../tau-vscode/scripts/lint.js) invokes `node --check`, a syntax check. |
| Type checking | Configured, not visibly enforced in root CI | [tsconfig.json](../../tsconfig.json) enables strict checking on `src/**/*`, skips library checking and disables JS checking. Bundling with esbuild does not run `tsc`. |
| Code style | Mixed | [query.ts](../../src/query.ts) and [main.tsx](../../src/main.tsx) use different punctuation conventions. Some sources include generated inline source maps. No root formatting gate identified. |
| Documentation | Good user guidance, uneven internal contracts | [README](../../README.md), [providers](../../PROVIDERS.md), [tools](../../TOOLS.md) and [print mode](../../PRINT-MODE.md) cover common workflows. Source is the authority for gated functionality and individual protocol handlers. |
| Delivery checks | Broad | Installer tarball checks, production shrinkwrap verification, smoke tests, native artifact manifests and release preconditions complement source tests. |

## Technical Debt

| Priority | Evidence and impact | Suggested verification or change |
| --- | --- | --- |
| High | [ACP child startup](../../src/acp/tauBackend.ts#L325) passes `--dangerously-skip-permissions`. The editor path should not be assumed to present the terminal's approval flow. | Treat as a trusted-workspace boundary. Add a regression check for the intended authorization behavior before expanding editor access. |
| High | [Remote listener](../../src/services/remote/server.ts#L176) binds all interfaces. [Credential storage](../../src/utils/secureStorage/index.ts) can select a plaintext file, including as the macOS fallback. | Verify listener exposure, device revocation and local credential-file protections on each target platform. These are deployment considerations, not claims of a demonstrated exploit. |
| Medium | [Unlisted test runner](../../test/run-unlisted-tests.mjs#L8) only discovers top-level `.test.mjs` names. [Source runner](../../test/run-source-tests.mjs) walks `src/`. Neither selects [commandcode-provider.test.ts](../../test/commandcode-provider.test.ts) or [commandcode-cache-usage.test.ts](../../test/commandcode-cache-usage.test.ts). Neither path is named in root CI. | Add explicit coverage of top-level TypeScript tests and check discovery against the tracked file set. |
| Medium | [Companion](../../tau-vscode/package.json) has its own test script. Root CI does not visibly invoke that script or package the [ACP extension](../../editors/vscode/package.json). | Check both extension builds and exercise the editor-to-agent protocol separately from the CLI smoke test. |
| Medium | [REPL.tsx](../../src/screens/REPL.tsx), [print.ts](../../src/cli/print.ts), [hooks.ts](../../src/utils/hooks.ts) and [sessionStorage.ts](../../src/utils/sessionStorage.ts) each exceed 5,000 source lines. Independent input, lifecycle and persistence changes touch large modules. | Keep regression cases at stream and persistence boundaries. Extract responsibilities when a change already needs those areas. |
| Medium | [Default build](../../build.mjs) and [Bun build](../../build.ts) have different output layouts. Root `package.json` lists `dist/tau-office.mjs`, but neither builder names that output. | Compare the actual packed file list with the intended distribution before changing build or publish scripts. |

## Patterns and Anti-patterns

**Good patterns:** [Injected query dependencies](../../src/query/deps.ts) isolate provider and compaction behavior. [Tool contracts](../../src/Tool.ts) separate input, permission, execution and progress. [Provider adapters](../../src/services/api/providers/providerShim.ts) isolate wire formats. Local fake services allow repeatable checks without paid inference.

**Anti-patterns:** Test discovery depends partly on string matching against workflow YAML. Alternate entry points implement different tool-call paths, including [MCP serve](../../src/entrypoints/mcp.ts#L141), [Eval](../../src/tools/EvalTool/toolBridge.ts#L208) and [normal execution](../../src/services/tools/toolExecution.ts#L1288). A change to one validator or permission path does not prove parity across all three.
