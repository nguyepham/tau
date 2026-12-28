# Dependencies

Snapshot `50b6da0`. This inventory covers direct external declarations: **116 npm entries** (111 distinct names), **9 Go requirements** and **14 Rust entries** (12 distinct crates). Repeated names reflect different consumers or scopes. The six internal optional npm packages and local Rust path dependency appear separately. See [component inventory](component-inventory.md) for package identities.

## Internal Dependencies

```mermaid
flowchart LR
    Installer[tau-installer] -->|Installs| Tau[Tau CLI]
    Panel[VS Code chat] -->|ACP subprocess| Tau
    Tau -->|IDE WebSocket| Companion[VS Code companion]
    Tau -->|Optional process| Parser[shell-parser]
    Tau -->|Optional process| Helpers[tau-tools]
    Tau -->|Optional native module| Platform[One of six voice packages]
    Platform -->|Contains build of| Binding[tau-voice]
    Binding -->|Cargo path| Engine[pi-voice]
    Tau -->|Plugin loading| Memory[tau-git-memory]
    Harness[MCP instructions harness] -->|Test| Tau
    Labs[Print and mod labs] -->|Test| Tau
    Labs --> Fixtures[Six lab plugins]
```

| Consumer and dependency | Type | Reason and evidence |
| --- | --- | --- |
| CLI workspace and `packages/tau-installer` | Workspace / release | [Root manifest](../../package.json) includes `packages/*`. [Release gate](../../release/verify-installer-published.mjs) verifies installer availability. Workspace membership does not make the installer a CLI runtime import. |
| Installer to CLI | Install time | [Installer library](../../packages/tau-installer/lib/installer.mjs) invokes npm to install the selected CLI version. The installer has no declared npm library dependencies. |
| `editors/vscode` to CLI | Runtime | [ACP client](../../editors/vscode/src/acpClient.ts) launches the agent over stdio. The extension uses esbuild for packaging but does not declare its own esbuild dependency. |
| CLI and `tau-vscode` | Runtime, optional | [Companion server](../../tau-vscode/src/companion/server.js) exposes IDE tools over a local socket. No direct JS import across processes. |
| CLI to Go modules | Runtime, optional | [Shell parser integration](../../src/tools/BashTool/nativeShellParser.ts) and [native tools wrapper](../../src/utils/nativeTauTools.ts) invoke helper executables. Go is a build prerequisite for those helpers only. |
| CLI to voice distributions | Runtime, optional | [Loader](../../scripts/native-voice.mjs) resolves a target-specific addon or local build. [Release sync](../../release/sync-voice-packages.mjs) prepares target packages. |
| `tau-voice` to `pi-voice` | Compile time | [Cargo workspace](../../native/tau-voice/Cargo.toml) links `pi-voice` by path `engine`. The native binding builds as a `cdylib`. |
| CLI and Git memory | Plugin runtime | [Marketplace](../../plugins/.claude-plugin/marketplace.json) catalogs the optional plugin. Its commands, hooks and skills use a local Node script and Git. |
| Test harnesses to CLI | Test | [MCP instructions](../../test/mcp-instructions/run.mjs), [mod lab](../../labs/mods/lab.mjs) and [print lab](../../labs/print-mode/lab.mjs) run the built CLI. Lab plugins are test inputs. |

### Internal optional npm packages

All six are MIT-licensed release carriers. The root pins exact versions. npm selects compatible OS and CPU metadata.

| Package | Version | Target |
| --- | --- | --- |
| `@abdoknbgit/tau-voice-darwin-arm64` | `1.0.0` | darwin-arm64 |
| `@abdoknbgit/tau-voice-darwin-x64` | `1.0.0` | darwin-x64 |
| `@abdoknbgit/tau-voice-linux-arm64` | `1.0.0` | linux-arm64 |
| `@abdoknbgit/tau-voice-linux-x64` | `1.0.0` | linux-x64 |
| `@abdoknbgit/tau-voice-win32-arm64` | `1.0.0` | win32-arm64 |
| `@abdoknbgit/tau-voice-win32-x64` | `1.0.0` | win32-x64 |

## External Dependencies

### npm

Declared ranges come from each named manifest. Resolutions refer only to the owning lockfile. The extensions have no tracked private lockfile, so their resolution is shown as `unlocked`. License labels use [root lock metadata](../../package-lock.json) for the same package name, the [test lock](../../test/mcp-instructions/package-lock.json), installed `qrcode-terminal` metadata and the [VS Code types 1.85.0 registry record](https://registry.npmjs.org/@types%2fvscode/1.85.0). For unlocked ranges these labels are indicative, not a verification of what an independent install will resolve.

`development` denotes manifest scope, not exclusion from the executable. [build.mjs](../../build.mjs) bundles selected integrations and externalizes runtime modules. The optional `@computer-use/nut-js` peer is also declared for development. Root overrides constrain `glob`, alias `phin` to `phn`, constrain `uuid` and reuse the root `zod` requirement. The [production shrinkwrap](../../release/npm-shrinkwrap.production.json) is separate from the development lock.

#### [package.json](../../package.json)

| Dependency | Scope | Declared | Resolution | License | Purpose |
| --- | --- | --- | --- | --- | --- |
| `@agentclientprotocol/sdk` | runtime | `^0.26.0` | 0.26.0 | Apache-2.0 | Editor agent protocol and stdio transport |
| `@alcalzone/ansi-tokenize` | runtime | `^0.1.3` | 0.1.3 | MIT | Split terminal escape sequences from text |
| `@anthropic-ai/sdk` | runtime | `^1.3.0` | 1.3.0 | Apache-2.0 | Messages client, streaming and types |
| `@aws-sdk/client-bedrock` | runtime | `^3.1160.0` | 3.1160.0 | Apache-2.0 | Bedrock catalog and control plane |
| `@aws-sdk/client-bedrock-runtime` | runtime | `^3.1160.0` | 3.1160.0 | Apache-2.0 | Bedrock inference |
| `@aws-sdk/client-sts` | runtime | `^3.1160.0` | 3.1160.0 | Apache-2.0 | AWS identity and temporary credentials |
| `@aws-sdk/credential-providers` | runtime | `^3.1160.0` | 3.1160.0 | Apache-2.0 | Resolve AWS credentials |
| `@commander-js/extra-typings` | runtime | `^12.1.0` | 12.1.0 | MIT | Typed CLI options |
| `@growthbook/growthbook` | runtime | `^1.4.3` | 1.8.0 | MIT | Experiment and feature configuration |
| `@modelcontextprotocol/sdk` | runtime | `^1.32.2` | 1.32.2 | MIT | MCP clients, schemas and stdio server |
| `@opentelemetry/api` | runtime | `^1.9.0` | 1.9.1 | Apache-2.0 | Instrumentation interfaces |
| `@opentelemetry/api-logs` | runtime | `^0.223.0` | 0.223.0 | Apache-2.0 | Log instrumentation interface |
| `@opentelemetry/core` | runtime | `^2.12.0` | 2.12.0 | Apache-2.0 | Shared instrumentation helpers |
| `@opentelemetry/resources` | runtime | `^2.12.0` | 2.12.0 | Apache-2.0 | Describe telemetry sources |
| `@opentelemetry/sdk-logs` | runtime | `^0.223.0` | 0.223.0 | Apache-2.0 | Process log records |
| `@opentelemetry/sdk-metrics` | runtime | `^2.12.0` | 2.12.0 | Apache-2.0 | Collect metrics |
| `@opentelemetry/sdk-trace` | runtime | `^2.12.0` | 2.12.0 | Apache-2.0 | Collect tracing spans |
| `@opentelemetry/semantic-conventions` | runtime | `^1.30.0` | 1.44.0 | Apache-2.0 | Shared telemetry attribute names |
| `@vscode/tree-sitter-wasm` | runtime | `^0.3.1` | 0.3.1 | MIT | WebAssembly parsing assets |
| `@vtsls/language-server` | runtime | `^0.3.0` | 0.3.0 | MIT | TypeScript and JavaScript language intelligence |
| `@whiskeysockets/baileys` | runtime | `7.0.0-rc12` | 7.0.0-rc12 | MIT | WhatsApp connection and messaging |
| `ajv` | runtime | `^8.17.1` | 8.20.0 | MIT | Validate JSON Schema documents and values |
| `asciichart` | runtime | `^1.5.25` | 1.5.25 | MIT | Draw terminal charts |
| `auto-bind` | runtime | `^5.0.1` | 5.0.1 | MIT | Bind class methods to their instances |
| `axios` | runtime | `^1.21.0` | 1.21.0 | MIT | HTTP requests |
| `bash-language-server` | runtime | `^5.8.1` | 5.8.1 | MIT | Bash language intelligence |
| `bidi-js` | runtime | `^1.0.3` | 1.1.0 | MIT | Resolve bidirectional terminal text |
| `chalk` | runtime | `^5.4.1` | 5.6.2 | MIT | Style terminal output |
| `chokidar` | runtime | `^4.0.3` | 4.0.3 | MIT | Watch files and directories |
| `cli-boxes` | runtime | `^3.0.0` | 3.0.0 | MIT | Box drawing characters |
| `code-excerpt` | runtime | `^4.0.0` | 4.0.0 | MIT | Source context around a line |
| `commander` | runtime | `~12.1.0` | 12.1.0 | MIT | Parse CLI options and commands |
| `diff` | runtime | `^8.0.4` | 8.0.4 | BSD-3-Clause | Compare text and build patches |
| `dotenv` | runtime | `^17.4.2` | 17.4.2 | BSD-2-Clause | Load environment files |
| `emoji-regex` | runtime | `^10.4.0` | 10.6.0 | MIT | Identify emoji sequences |
| `env-paths` | runtime | `^3.0.0` | 3.0.0 | MIT | Platform-specific app data directories |
| `execa` | runtime | `^9.5.2` | 9.6.1 | MIT | Run external commands |
| `fflate` | runtime | `^0.8.3` | 0.8.3 | MIT | Read and write compressed data |
| `figures` | runtime | `^6.1.0` | 6.1.0 | MIT | Portable terminal symbols |
| `fuse.js` | runtime | `^7.0.0` | 7.5.0 | Apache-2.0 | Fuzzy search and ranking |
| `get-east-asian-width` | runtime | `^1.3.0` | 1.7.0 | MIT | Measure terminal cell widths |
| `grok-mermaid` | runtime | `0.2.3` | 0.2.3 | Apache-2.0 | Render diagrams in terminals |
| `highlight.js` | runtime | `^11.12.0` | 11.12.0 | BSD-3-Clause | Syntax highlighting |
| `https-proxy-agent` | runtime | `^7.0.6` | 7.0.6 | MIT | Tunnel HTTPS requests through proxies |
| `ignore` | runtime | `7.0.5` | 7.0.5 | MIT | Apply Git-style ignore patterns |
| `indent-string` | runtime | `^5.0.0` | 5.0.0 | MIT | Indent multiline output |
| `jsonc-parser` | runtime | `^3.3.1` | 3.3.1 | MIT | Read and edit JSON with comments |
| `lodash-es` | runtime | `^4.17.21` | 4.18.1 | MIT | Collection and object helpers |
| `lru-cache` | runtime | `^11.0.2` | 11.5.3 | BlueOak-1.0.0 | Bound in-memory caches |
| `marked` | runtime | `^15.0.7` | 15.0.12 | MIT | Parse Markdown |
| `p-map` | runtime | `^7.0.3` | 7.1.1 | MIT | Bound parallel work |
| `pdfkit` | runtime | `^0.18.0` | 0.18.0 | MIT | Create PDF output |
| `picomatch` | runtime | `^4.0.2` | 4.0.7 | MIT | Match file glob patterns |
| `pino` | runtime | `^9.0.0` | 9.14.0 | MIT | Structured logs |
| `proper-lockfile` | runtime | `^4.1.2` | 4.1.2 | MIT | Coordinate file access across processes |
| `pyright` | runtime | `^1.1.410` | 1.1.414 | MIT | Python language intelligence |
| `qrcode` | runtime | `^1.5.4` | 1.5.4 | MIT | Generate QR images |
| `qrcode-terminal` | runtime | `^0.12.0` | 0.12.0 | Apache-2.0 | Render pairing codes in a terminal |
| `react` | runtime | `~19.1.0` | 19.1.10 | MIT | Component and hook runtime |
| `react-reconciler` | runtime | `~0.32.0` | 0.32.0 | MIT | Connect React to the custom terminal renderer |
| `semver` | runtime | `^7.6.3` | 7.8.5 | ISC | Compare versions and constraints |
| `shell-quote` | runtime | `^1.12.0` | 1.12.0 | MIT | Split and quote shell arguments |
| `signal-exit` | runtime | `^4.1.0` | 4.1.0 | ISC | Run process exit cleanup |
| `sharp` | runtime | `^0.35.5` | 0.35.5 | Apache-2.0 | Decode and resize images |
| `sixel` | runtime | `^0.16.0` | 0.16.0 | MIT | Encode terminal graphics |
| `stack-utils` | runtime | `^2.0.6` | 2.0.6 | MIT | Format stack frames |
| `strip-ansi` | runtime | `^7.1.0` | 7.2.0 | MIT | Remove terminal styling |
| `supports-hyperlinks` | runtime | `^3.1.0` | 3.2.0 | MIT | Detect terminal link support |
| `tree-kill` | runtime | `^1.2.2` | 1.2.2 | MIT | Stop process trees |
| `turndown` | runtime | `^7.2.4` | 7.2.4 | MIT | Convert HTML to Markdown |
| `type-fest` | runtime | `^4.32.0` | 4.41.0 | (MIT OR CC0-1.0) | TypeScript utility types |
| `undici` | runtime | `^7.30.1` | 7.30.1 | MIT | HTTP dispatch and fetch configuration |
| `usehooks-ts` | runtime | `^3.1.1` | 3.1.1 | MIT | Reusable React hooks |
| `vscode-jsonrpc` | runtime | `^8.2.1` | 8.2.1 | MIT | JSON-RPC messaging |
| `vscode-langservers-extracted` | runtime | `^4.10.0` | 4.10.0 | MIT | Web language servers |
| `vscode-languageserver-protocol` | runtime | `^3.17.5` | 3.18.5 | MIT | Language Server Protocol contract |
| `vscode-languageserver-types` | runtime | `^3.17.5` | 3.18.5 | MIT | Editor and diagnostic types |
| `web-tree-sitter` | runtime | `^0.26.9` | 0.26.13 | MIT | WebAssembly syntax tree runtime |
| `wrap-ansi` | runtime | `^9.0.0` | 9.0.2 | MIT | Wrap styled terminal text |
| `ws` | runtime | `^8.22.0` | 8.22.0 | MIT | WebSocket clients and servers |
| `xss` | runtime | `^1.0.15` | 1.0.17 | MIT | Filter HTML markup |
| `yaml` | runtime | `^2.9.1` | 2.9.1 | ISC | Parse and serialize YAML |
| `yaml-language-server` | runtime | `^1.23.0` | 1.25.0 | MIT | YAML language intelligence |
| `zod` | runtime | `^4.6.7` | 4.6.7 | MIT | Runtime schemas and inferred types |
| `node-pty` | optional | `^1.1.0` | 1.1.0 | MIT | Optional pseudoterminal support |
| `@anthropic-ai/bedrock-sdk` | development | `^1.1.0` | 1.1.0 | Apache-2.0 | Anthropic requests through Amazon Bedrock |
| `@anthropic-ai/foundry-sdk` | development | `^1.1.0` | 1.1.0 | Apache-2.0 | Anthropic requests through Microsoft Foundry |
| `@anthropic-ai/mcpb` | development | `^2.1.2` | 2.1.2 | MIT | Inspect and load MCP bundles |
| `@anthropic-ai/vertex-sdk` | development | `^1.1.0` | 1.1.0 | Apache-2.0 | Anthropic requests through Vertex AI |
| `@computer-use/nut-js` | development | `^4.2.0` | 4.2.0 | Apache-2.0 | Optional desktop input control |
| `@opentelemetry/exporter-logs-otlp-grpc` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export logs via OTLP grpc |
| `@opentelemetry/exporter-logs-otlp-http` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export logs via OTLP http |
| `@opentelemetry/exporter-logs-otlp-proto` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export logs via OTLP proto |
| `@opentelemetry/exporter-metrics-otlp-grpc` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export metrics via OTLP grpc |
| `@opentelemetry/exporter-metrics-otlp-http` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export metrics via OTLP http |
| `@opentelemetry/exporter-metrics-otlp-proto` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export metrics via OTLP proto |
| `@opentelemetry/exporter-prometheus` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Expose metrics in Prometheus format |
| `@opentelemetry/exporter-trace-otlp-grpc` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export trace via OTLP grpc |
| `@opentelemetry/exporter-trace-otlp-http` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export trace via OTLP http |
| `@opentelemetry/exporter-trace-otlp-proto` | development | `^0.223.0` | 0.223.0 | Apache-2.0 | Export trace via OTLP proto |
| `@types/bun` | development | `^1.2.10` | 1.4.4 | MIT | Type declarations for bun |
| `@types/node` | development | `^22.14.0` | 22.20.5 | MIT | Type declarations for node |
| `@types/pdfkit` | development | `^0.17.6` | 0.17.7 | MIT | Type declarations for pdfkit |
| `@types/react` | development | `^19.1.0` | 19.3.0 | MIT | Type declarations for react |
| `@xterm/headless` | development | `^6.0.0` | 6.0.0 | MIT | Reconstruct terminal output in tests |
| `e2b` | development | `^2.10.0` | 2.62.0 | MIT | Optional remote sandbox integration |
| `esbuild` | development | `^0.28.0` | 0.28.2 | MIT | Bundle the application and launcher |
| `google-auth-library` | development | `^10.2.0` | 10.9.1 | Apache-2.0 | Google cloud credentials |
| `plist` | development | `^5.0.0` | 5.0.0 | MIT | Parse or generate property lists |
| `typescript` | development | `^5.7.3` | 5.9.3 | Apache-2.0 | Compiler, tooling and type definitions |
| `@computer-use/nut-js` | optional peer | `^4.2.0` | 4.2.0 | Apache-2.0 | Optional desktop input control |

#### [editors/vscode/package.json](../../editors/vscode/package.json)

| Dependency | Scope | Declared | Resolution | License | Purpose |
| --- | --- | --- | --- | --- | --- |
| `@agentclientprotocol/sdk` | runtime | `^0.26.0` | unlocked | Apache-2.0 | Editor agent protocol and stdio transport |
| `@types/node` | development | `^20.0.0` | unlocked | MIT | Type declarations for node |
| `@types/vscode` | development | `^1.85.0` | unlocked | MIT | Type declarations for vscode |

#### [tau-vscode/package.json](../../tau-vscode/package.json)

| Dependency | Scope | Declared | Resolution | License | Purpose |
| --- | --- | --- | --- | --- | --- |
| `ws` | runtime | `^8.18.0` | unlocked | MIT | WebSocket clients and servers |

#### [test/mcp-instructions/package.json](../../test/mcp-instructions/package.json)

| Dependency | Scope | Declared | Resolution | License | Purpose |
| --- | --- | --- | --- | --- | --- |
| `@xterm/headless` | development | `6.0.0` | 6.0.0 | MIT | Reconstruct terminal output in tests |

### Go

Direct `require` entries from [shell-parser](../../native/shell-parser/go.mod) and [tau-tools](../../native/tau-tools/go.mod). License labels follow the corresponding module cache `LICENSE` or `COPYING` text. Transitive requirements remain in the module files and checksums in each `go.sum`.

| Module | Consumer | Version | License | Purpose |
| --- | --- | --- | --- | --- |
| `mvdan.cc/sh/v3` | shell-parser | `v3.11.0` | BSD-3-Clause | Parse Bash syntax and print commands |
| `charm.land/bubbles/v2` | tau-tools | `v2.1.0` | MIT | Interactive picker components |
| `charm.land/bubbletea/v2` | tau-tools | `v2.0.7` | MIT | Terminal event loop |
| `charm.land/glamour/v2` | tau-tools | `v2.0.0` | MIT | Render Markdown in a terminal |
| `charm.land/lipgloss/v2` | tau-tools | `v2.0.3` | MIT | Terminal layout and styling |
| `github.com/alecthomas/chroma/v2` | tau-tools | `v2.26.1` | MIT | Syntax highlighting |
| `github.com/go-git/go-git/v5` | tau-tools | `v5.19.1` | Apache-2.0 | Inspect Git repositories |
| `github.com/sahilm/fuzzy` | tau-tools | `v0.1.2` | MIT | Fuzzy matching |
| `github.com/shirou/gopsutil/v4` | tau-tools | `v4.26.5` | BSD-3-Clause | Read local system statistics |

### Rust

Exact versions from [binding](../../native/tau-voice/Cargo.toml) and [engine](../../native/tau-voice/engine/Cargo.toml) manifests. Each license links to the corresponding crates.io version record. The [Cargo lock](../../native/tau-voice/Cargo.lock) records the resolved graph. Consult [third-party notices](../../native/tau-voice/THIRD_PARTY_NOTICES.md) for the adapted engine code and statically linked Opus codec.

| Crate | Consumer | Scope | Version | License | Purpose |
| --- | --- | --- | --- | --- | --- |
| `napi` | tau-voice | runtime | `3.12.2` | [MIT](https://crates.io/api/v1/crates/napi/3.12.2) | Expose Rust through Node N-API |
| `napi-derive` | tau-voice | runtime | `3.6.3` | [MIT](https://crates.io/api/v1/crates/napi-derive/3.6.3) | Generate bindings for exported Rust functions |
| `parking_lot` | tau-voice | runtime | `0.12.5` | [MIT OR Apache-2.0](https://crates.io/api/v1/crates/parking_lot/0.12.5) | Synchronize shared state |
| `tokio` | tau-voice | runtime | `1.53.1` | [MIT](https://crates.io/api/v1/crates/tokio/1.53.1) | Schedule asynchronous I/O and timers |
| `napi-build` | tau-voice | build | `2.4.1` | [MIT](https://crates.io/api/v1/crates/napi-build/2.4.1) | Prepare the Node native build |
| `audiopus_sys` | pi-voice | runtime | `0.2.2` | [ISC](https://crates.io/api/v1/crates/audiopus_sys/0.2.2) | Build and link the Opus codec |
| `bytes` | pi-voice | runtime | `1.12.1` | [MIT](https://crates.io/api/v1/crates/bytes/1.12.1) | Manage byte buffers |
| `flume` | pi-voice | runtime | `0.11.1` | [Apache-2.0/MIT](https://crates.io/api/v1/crates/flume/0.11.1) | Exchange audio and control data between threads |
| `opus` | pi-voice | runtime | `0.3.1` | [MIT/Apache-2.0](https://crates.io/api/v1/crates/opus/0.3.1) | Encode and decode Opus audio |
| `parking_lot` | pi-voice | runtime | `0.12.5` | [MIT OR Apache-2.0](https://crates.io/api/v1/crates/parking_lot/0.12.5) | Synchronize shared state |
| `tokio` | pi-voice | runtime | `1.53.1` | [MIT](https://crates.io/api/v1/crates/tokio/1.53.1) | Schedule asynchronous I/O and timers |
| `webrtc` | pi-voice | runtime | `0.17.2` | [MIT/Apache-2.0](https://crates.io/api/v1/crates/webrtc/0.17.2) | Exchange realtime media |
| `libc` | pi-voice | Linux | `0.2.189` | [MIT OR Apache-2.0](https://crates.io/api/v1/crates/libc/0.2.189) | Call Linux system interfaces |
| `windows-sys` | pi-voice | Windows | `0.61.2` | [MIT OR Apache-2.0](https://crates.io/api/v1/crates/windows-sys/0.61.2) | Call Windows audio and COM interfaces |

### Environment and services

Git, a shell, ripgrep, optional Python and Chromium, OS audio devices, npm and configured model or MCP endpoints are runtime or installation prerequisites for specific features, not additional npm packages. See [technology stack](technology-stack.md) for toolchains and [integration points](architecture.md#integration-points) for services. This is a direct dependency inventory, not a transitive license audit.
