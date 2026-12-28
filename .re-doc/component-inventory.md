# Component Inventory

Tau `0.92.48`, Git `50b6da0`. Count one package per tracked `package.json`, `go.mod` or `Cargo.toml` with a package declaration. Paths distinguish packages with identical names. Each package has one primary role. Plugin manifests are counted separately below.

## Application Packages

| Manifest | Name and version | Purpose |
| --- | --- | --- |
| [package.json](../../package.json) | `@abdoknbgit/tau` 0.92.48 | Run the `tau` and `claudex` CLI, interactive and headless agents, ACP and MCP servers. |
| [packages/tau-installer/package.json](../../packages/tau-installer/package.json) | `@abdoknbgit/tau-installer` 0.1.4 | Run a global Tau install with a reviewed, per-invocation npm lifecycle policy. |
| [editors/vscode/package.json](../../editors/vscode/package.json) | `tau.tau-vscode` 0.1.0 | Host chat in a webview and launch Tau as an ACP subprocess. |
| [tau-vscode/package.json](../../tau-vscode/package.json) | `devnull-bootloader.tau-vscode` 0.6.0 | Launch the terminal client and expose editor context, diagnostics and diffs over a local socket. |

Both extension manifests say `name: tau-vscode`. The table uses `publisher.name`. Only the installer matches the root npm workspace glob `packages/*`. The extensions, platform distributions and nested test project have separate manifests.

## Infrastructure Packages

None. [GitHub Actions](../../.github/workflows), [scripts](../../scripts) and [release](../../release) build, check and package local software. They do not declare cloud infrastructure packages.

## Shared Packages

| Manifest | Name and version | Purpose |
| --- | --- | --- |
| [native/shell-parser/go.mod](../../native/shell-parser/go.mod) | `github.com/abdoknbgit/tau/native/shell-parser` (unversioned locally) | Optional executable for structural shell command analysis. |
| [native/tau-tools/go.mod](../../native/tau-tools/go.mod) | `github.com/abdoknbgit/tau/native/tau-tools` (unversioned locally) | Optional executable for repository and system queries, formatting and fuzzy picking. |
| [native/tau-voice/Cargo.toml](../../native/tau-voice/Cargo.toml) | `tau-voice` 0.1.0 | Expose native voice operations to Node through N-API. |
| [native/tau-voice/engine/Cargo.toml](../../native/tau-voice/engine/Cargo.toml) | `pi-voice` 18.0.10 | Handle audio devices, Opus and live WebRTC sessions. |
| [platform-packages/tau-voice-darwin-arm64/package.json](../../platform-packages/tau-voice-darwin-arm64/package.json) | `@abdoknbgit/tau-voice-darwin-arm64` 1.0.0 | macOS, Apple silicon. |
| [platform-packages/tau-voice-darwin-x64/package.json](../../platform-packages/tau-voice-darwin-x64/package.json) | `@abdoknbgit/tau-voice-darwin-x64` 1.0.0 | macOS, Intel. |
| [platform-packages/tau-voice-linux-arm64/package.json](../../platform-packages/tau-voice-linux-arm64/package.json) | `@abdoknbgit/tau-voice-linux-arm64` 1.0.0 | Linux glibc, ARM64. |
| [platform-packages/tau-voice-linux-x64/package.json](../../platform-packages/tau-voice-linux-x64/package.json) | `@abdoknbgit/tau-voice-linux-x64` 1.0.0 | Linux glibc, x64. |
| [platform-packages/tau-voice-win32-arm64/package.json](../../platform-packages/tau-voice-win32-arm64/package.json) | `@abdoknbgit/tau-voice-win32-arm64` 1.0.0 | Windows, ARM64. |
| [platform-packages/tau-voice-win32-x64/package.json](../../platform-packages/tau-voice-win32-x64/package.json) | `@abdoknbgit/tau-voice-win32-x64` 1.0.0 | Windows, x64. |

The six optional npm packages distribute builds of one addon, not six implementations. [Voice release metadata](../../release/voice-addon-version.json) versions them independently of the CLI and the Rust crates. Model clients, schemas and utilities live inside the CLI package.

## Test Packages

[tau-mcp-instructions-tests](../../test/mcp-instructions/package.json) is private and unversioned. Its harness checks MCP instructions across provider lanes in print mode and the terminal, with fake networking or live accounts. The remaining `test/` suites, colocated tests, installer tests, native tests and both `labs/` harnesses belong to existing packages or have no package manifest.

## Total Count

| Classification | Count |
| --- | ---: |
| Application | 4 |
| Infrastructure | 0 |
| Shared | 10 |
| Test | 1 |
| **Total packages** | **15** |

Cross-check: 11 npm manifests + 2 Go modules + 2 Rust crates. Including the following 7 plugin manifests yields **22 manifest-defined components**. The marketplace is a catalog, not another plugin.

## Plugins and fixtures

| Plugin | Manifest location | Purpose |
| --- | --- | --- |
| `tau-git-memory` 0.1.5 | [plugins/tau-git-memory](../../plugins/tau-git-memory/.claude-plugin/plugin.json) | Save and recall branch-aware facts through commands, skills and hooks. |
| `lab-app` 1.0.0 | [lab-app](../../labs/mods/mods/lab-app/.claude-plugin/plugin.json) | Exercise state, audio, questions, notifications and events. |
| `lab-org` 1.0.0 | [lab-org](../../labs/mods/mods/lab-org/.claude-plugin/plugin.json) | Exercise organization-tier policies and chain inspection. |
| `lab-refused` 1.0.0 | [lab-refused](../../labs/mods/mods/lab-refused/.claude-plugin/plugin.json) | Exercise rejection during registration. |
| `lab-stream` 1.0.0 | [lab-stream](../../labs/mods/mods/lab-stream/.claude-plugin/plugin.json) | Exercise prompt composition and turn interception. |
| `lab-tail` 1.0.0 | [lab-tail](../../labs/mods/mods/lab-tail/.claude-plugin/plugin.json) | Exercise appended plugin order. |
| `lab-ui` 1.0.0 | [lab-ui](../../labs/mods/mods/lab-ui/.claude-plugin/plugin.json) | Exercise panes, client modules, controls and UI events. |

See [architecture](architecture.md) for process boundaries and [dependencies](dependencies.md) for build and runtime relationships.
