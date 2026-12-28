# System Architecture

## System Overview

Tau `0.92.48` (`50b6da0`) is a local Node application. The interactive React terminal and headless CLI share an asynchronous model and tool loop. Editor clients connect to local processes. Model inference can run on another machine or through a local provider. Optional processes supply shell parsing, system tools, language intelligence and browser control. Native voice loads into Node rather than running as a separate service.

The default [build](../../build.mjs#L60) replaces `bun:bundle` feature checks with `false`. A directory in `src/` does not prove a feature ships. For example, the gated `BRIDGE_MODE` entry in [cli.tsx](../../src/entrypoints/cli.tsx#L306) differs from the local [remote command](../../src/commands/remote/index.ts).

## Architecture Diagram

```mermaid
flowchart TB
    Installer[tau-installer] -->|npm install| CLI[Tau CLI]
    Chat[editors/vscode] -->|ACP stdio| ACP[ACP server]
    ACP -->|stream-json child| Headless[Print mode]
    CLI --> ACP
    CLI --> Repl[Interactive REPL]
    CLI --> Headless
    CLI --> Serve[MCP stdio server]
    Repl --> Query[Query loop]
    Headless --> Query
    Repl --> Channels[Remote browser and WhatsApp]
    Repl --> Store[(Settings, memory and transcripts)]
    Headless --> Store
    Query --> API[Provider clients and lanes]
    API --> Models[Hosted or local models]
    Query --> Policy[Tool scheduling and permissions]
    Policy --> Tools[Tool implementations]
    Serve --> Tools
    Tools --> Files[(Workspace and Git snapshots)]
    Tools --> Helpers[Go shell-parser and tau-tools]
    Tools --> Integrations[MCP, LSP, web, browser and Eval]
    Integrations -->|Local WebSocket| Companion[tau-vscode companion]
    CLI --> Plugins[Plugins and hooks]
    Plugins --> Memory[tau-git-memory]
    Memory --> Git[(Local memory repository)]
    Repl --> Voice[Voice transport]
    Voice --> Binaries[Six optional platform packages]
    Binaries --> Addon[tau-voice N-API addon]
    Addon --> Engine[pi-voice device and WebRTC engine]
    Checks[MCP instruction tests and labs] --> CLI
    Checks --> Fixtures[Six mod fixtures and fake services]
```

Arrows show calls or artifact use, not a fixed boot order. The six platform packages are alternatives, listed individually in the [inventory](component-inventory.md). The MCP server invokes tools through its own handler, not through the conversation scheduler.

## Component Descriptions

| Component | Type | Purpose and responsibilities | Dependencies |
| --- | --- | --- | --- |
| [Installer](../../packages/tau-installer/lib/installer.mjs) | Application | Resolve npm and Tau version, build installation arguments and apply lifecycle policy. | Node, npm, registry or local package source. |
| [CLI bootstrap](../../src/entrypoints/cli.tsx), [main](../../src/main.tsx) | Application | Handle early exits, parse commands, load configuration and select the interface. | Commander, setup, command and tool registries. |
| [REPL](../../src/screens/REPL.tsx) | Application | Capture input, render progress, resolve prompts and display results. | Local Ink implementation, React, application state, `query`. |
| [Print driver](../../src/cli/print.ts), [QueryEngine](../../src/QueryEngine.ts) | Application | Ingest plain or structured input, coordinate headless turns and emit SDK messages. | Structured I/O, `ask`, `query`, session storage. |
| [Turn loop](../../src/query.ts) | Application | Assemble context, compact history, request inference, process tool results and stop on completion or limits. | [QueryDeps](../../src/query/deps.ts), tool executor and hooks. |
| [Model layer](../../src/services/api/client.ts), [lanes](../../src/lanes/index.ts) | Client | Select SDK or shim, translate requests and normalize streams. | Provider registry, credentials, SDKs, HTTP and WebSocket transports. |
| [Tool runtime](../../src/services/tools), [contracts](../../src/Tool.ts) | Application / model | Schedule compatible calls, validate arguments, apply hooks and policy, report results. | Tool registry, per-turn context and permissions, built-ins and connected MCP tools. |
| [ACP](../../src/acp), [editor chat](../../editors/vscode) | Application / client | Translate editor requests into persistent child-process turns and updates. | ACP SDK, VS Code, CLI on the launch path. |
| [Companion](../../tau-vscode/src/companion) | Client and local server | Publish IDE discovery data and serve diagnostics and diff tools. | VS Code, `ws`, local lockfile. |
| [MCP client](../../src/services/mcp), [stdio server](../../src/entrypoints/mcp.ts) | Client / application | Discover and call external tools or expose Tau tools to other clients. | MCP SDK, server configuration, transports and schemas. |
| [Remote](../../src/services/remote), [WhatsApp](../../src/services/whatsapp) | Application / client | Connect a running session to optional remote input, approval and output surfaces. | HTTP, WebSocket, device state, optional tunnel or Baileys. |
| [Message contracts](../../src/entrypoints/sdk), [history](../../src/utils/sessionStorage.ts) | Model / persistence | Describe wire events, record transcript chains and reconstruct conversation state. | Zod schemas, filesystem and session identifiers. |
| [Plugins](../../src/utils/plugins), [Git memory](../../plugins/tau-git-memory) | Extension | Discover plugin contributions and run enabled hooks. Git memory stores tagged facts outside the project. | Plugin manifests, local scripts and Git. |
| [Shell parser](../../native/shell-parser), [Tau tools](../../native/tau-tools) | Shared executables | Parse shell structure or return local query and rendering results. | Separate Go modules, child processes, JSON. |
| [Voice binding](../../native/tau-voice), [engine](../../native/tau-voice/engine), [distributions](../../platform-packages) | Shared native library | Bind JS to Rust, operate devices and exchange media. Distribute the compiled addon by system and CPU. | N-API 8, Tokio, Opus, WebRTC, platform audio interfaces. |
| [MCP harness](../../test/mcp-instructions), [labs](../../labs) | Test | Exercise the built CLI with controlled providers, terminals, servers and plugin fixtures. | CLI bundle, headless terminal and test drivers. |

## Data Flow

### One conversation turn

```mermaid
sequenceDiagram
    participant User
    participant Client as REPL or print driver
    participant Loop as query
    participant Provider
    participant Tools as Tool executor
    participant Disk as Local storage
    User->>Client: Prompt and limits
    Client->>Loop: Messages, context and permission callback
    loop Until terminal result or cancellation
        Loop->>Provider: Context and tool schemas
        Provider-->>Loop: Text, usage or tool requests
        Loop-->>Client: Stream events
        opt Tool requested
            Loop->>Tools: Resolve tool and validate input
            opt User decision required
                Tools->>Client: Ask for permission
                Client-->>Tools: Decision
            end
            alt Allowed
                Tools->>Disk: Perform requested file operation if applicable
                Tools-->>Loop: Result linked to the tool call
            else Refused or invalid
                Tools-->>Loop: Denial or validation error
            end
        end
    end
    Loop-->>Client: Completion or error
    Client->>Disk: Persist eligible transcript entries
    Client-->>User: Rendered answer or structured result
```

The diagram simplifies timing. [StreamingToolExecutor](../../src/services/tools/StreamingToolExecutor.ts) can start work before generation ends. Transcript writes can occur during a turn. [REPL](../../src/screens/REPL.tsx) calls `query` directly. [Print mode](../../src/cli/print.ts) uses `ask` and `QueryEngine.submitMessage`. [Production dependencies](../../src/query/deps.ts#L35) select `queryModelWithStreaming`. The [provider shim](../../src/services/api/providers/providerShim.ts#L314) can select a lane-backed provider or a provider-specific implementation. Credentials, readiness and model choice affect this decision.

### Editor chat

```mermaid
sequenceDiagram
    participant Editor as VS Code chat
    participant ACP as tau acp
    participant Child as Headless Tau child
    Editor->>ACP: initialize and session/new with cwd
    ACP-->>Editor: Session ID and capabilities
    Editor->>ACP: session/prompt
    ACP->>Child: Structured user message
    Child-->>ACP: Assistant and tool events
    ACP-->>Editor: session/update notifications
    Child-->>ACP: Result
    ACP-->>Editor: Stop reason
```

The [ACP backend](../../src/acp/tauBackend.ts#L325) starts a print child with `--dangerously-skip-permissions`. Use this integration only with trusted workspaces and clients. The terminal companion is an independent extension, not an ACP transport.

## Integration Points

### External APIs and third-party services

* **Model access:** Anthropic and cloud SDKs, OpenAI Responses, Gemini, OpenAI-compatible endpoints and specialized lanes. [Provider registry](../../src/utils/model/providerRegistry.ts) defines identifiers. [Provider documentation](../../PROVIDERS.md) covers setup.
* **Development services:** MCP over local processes or network transports, language servers over JSON-RPC, Git and shell subprocesses, browser automation via Chromium DevTools. The Eval tool coordinates a Python kernel with a local HTTP bridge.
* **Web and communication:** Firecrawl search and scraping, optional remote browser access, WhatsApp and realtime voice. Configured telemetry may export to OpenTelemetry endpoints. These integrations are not all prerequisites for startup.
* **Delivery:** npm registry, release artifacts and platform downloads such as ripgrep. [API documentation](api-documentation.md) separates inbound interfaces from outbound requests.

### Databases and storage

| Store | Data and ownership |
| --- | --- |
| Configuration home | [envUtils.ts](../../src/utils/envUtils.ts) selects `CLAUDE_CONFIG_DIR` or `~/.claude`. User and project settings, instructions and MCP configuration have distinct scopes. |
| Credentials | [Secure storage](../../src/utils/secureStorage/index.ts) prefers Keychain on macOS with file fallback. The plaintext adapter uses `.credentials.json` in the config home. Protect this directory. |
| Session history | [sessionStorage.ts](../../src/utils/sessionStorage.ts#L225) uses `projects/<project>/<sessionId>.jsonl` under the config home, plus per-agent transcripts and metadata. |
| Recovery | [snapshot.ts](../../src/services/snapshot/snapshot.ts#L76) uses a per-project shadow Git repository under the application data directory. This differs from file history and real Git worktrees. |
| Plugin memory | [git-memory.mjs](../../plugins/tau-git-memory/scripts/git-memory.mjs) defaults to `~/.tau/git-memory`, with branch-aware retrieval. |
| SQLite helper | [session_store.ts](../../src/lanes/shared/session_store.ts) probes `bun:sqlite`. No call site outside that module was identified for its store factory. Do not assume a required SQLite service or a migration from JSONL. |

## Infrastructure Components

* **CDK stacks and hosting:** No CDK package, Terraform, CloudFormation template, Lambda deployment, Dockerfile, ECS service, Smithy model or OpenAPI specification was identified in the tracked tree. AWS SDK use here includes inference and authentication, not stack provisioning.
* **Deployment model:** [CI](../../.github/workflows/ci.yml) builds and exercises packages. The [voice workflow](../../.github/workflows/native-voice.yml) builds and verifies artifacts. [Release scripts](../../release) prepare publication. No hosted backend rollout is defined here.
* **Networking:** No repository-managed VPC, subnets or security groups. The companion and Eval bridge bind loopback. The optional remote UI listens on `0.0.0.0`, normally port `7777`, with a dynamic fallback. Treat it as network-accessible. OAuth listeners vary by provider. Outbound model and tool traffic follows configured endpoints, proxies and trust settings.
