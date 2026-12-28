# API Documentation

Tau `0.92.48`, `50b6da0`. The main interfaces are CLI arguments, standard streams and JSON-RPC. No public REST application or checked-in OpenAPI specification was identified. Local HTTP handlers below belong to specific features. They are not a stable general-purpose agent API.

## CLI and standard streams

| Interface | Request | Response |
| --- | --- | --- |
| `tau` or `claudex` | Interactive prompt, slash command or initial task | Terminal UI with streamed messages, tool progress and decisions. |
| `tau -p` | Prompt argument or piped input. Options include `--tools`, `--allowedTools`, `--permission-mode` and `--max-turns`. | Text by default, one final object with `--output-format json`, or newline-delimited events with `--output-format stream-json --verbose`. |
| `tau acp` | ACP JSON-RPC over stdio | Agent replies and session updates. Authentication is configured outside ACP. |
| `tau mcp serve` | MCP JSON-RPC over stdio | Tool descriptions and tool results. |

For example, in a trusted directory with a configured model, `tau -p "Summarize this text" --tools= --output-format json` can accept piped text without offering tools. [Print mode](../../PRINT-MODE.md) skips folder trust confirmation. Completion returns exit status `0`, even if a tool was refused. Provider failure or the turn limit returns `1`. Inspect `is_error`, `subtype` and `permission_denials` rather than treating every successful exit as proof of a change.

## REST APIs

### Eval kernel bridge, internal HTTP

[toolBridge.ts](../../src/tools/EvalTool/toolBridge.ts#L371) binds `127.0.0.1` on an ephemeral port. Requests require `Authorization: Bearer <bridge-token>`, a JSON body and a registered `session` key. The key identifies the active evaluation context, not a general CLI session credential.

| Method and path | Purpose | JSON request fields | Successful `value` |
| --- | --- | --- | --- |
| `POST /v1/tools` | Discover bridge-visible tools | `session: string` | Sorted string array, including eligible aliases. |
| `POST /v1/tool` | Request a tool in the current context | `session`, `name: string`, `args: object` (defaults to `{}`) | Text or `{text, images: [{mime, data}]}`. Input schema and permission callback apply. |
| `POST /v1/track` | Record a file history checkpoint before writing | `session`, `paths: string[]`, optional `created: boolean` | Number of paths processed, or `0` without a tracker or paths. A count is not a per-file success guarantee. |

HTTP `200` carries `{ok:true,value}` or `{ok:false,error}` for a call-level failure. The bridge uses `400` for malformed JSON, `403` for failed authorization, `404` for an unknown route or method and `413` for requests above 32 MiB. See [dispatch](../../src/tools/EvalTool/toolBridge.ts#L285) and [invocation](../../src/tools/EvalTool/toolBridge.ts#L181).

### Paired remote UI

[server.ts](../../src/services/remote/server.ts#L212) serves an optional local web client. It binds `0.0.0.0`, prefers port `7777` and can fall back to an assigned port. The HTTP handler dispatches by path. GET describes normal browser usage, not a method restriction.

| Method and path | Purpose | Request | Response |
| --- | --- | --- | --- |
| `GET /` or `/index.html` | Load the browser shell | No session content requested | `200` HTML, `no-store`. |
| `GET /img/{id}` | Retrieve a cached session image | Image ID and `t` query token | `200` image bytes with media type, `403` for a known image with an invalid token, `404` for unknown content. |
| `GET /ws` with Upgrade | Join the live session | WebSocket handshake with pairing token or remembered device parameters | WebSocket traffic after admission. Rejections can close with [protocol codes](../../src/services/remote/protocol.ts). |

Keep pairing URLs and tokens private. WebSocket messages are not REST resources. See [remote operation](../../docs/remote.md) and [upgrade handling](../../src/services/remote/server.ts#L482).

### Temporary authorization listeners

OAuth flows start short-lived listeners. Browser redirects carry flow-specific `code`, `state` or error parameters. The listener completes or rejects a pending sign-in and returns a browser response, not an access-token API.

| Method and path | Owner | Response |
| --- | --- | --- |
| `GET /callback` | [MCP authorization](../../src/services/mcp/auth.ts#L1100), [IdP login](../../src/services/mcp/xaaIdpLogin.ts#L321), [auth code listener](../../src/services/oauth/auth-code-listener.ts) | Completion or error page. The generic listener permits a custom path. |
| `GET /auth/callback`, `GET /success` | [OpenAI sign-in](../../src/services/api/auth/openai_oauth.ts#L523) | Successful callback redirects to the success page. |
| `GET /oauth2callback`, `GET /oauth-callback` | [Google flows](../../src/services/api/auth/google_oauth.ts), [Antigravity listener](../../src/lanes/shared/antigravity_auth.ts#L160) | Provider-specific browser acknowledgement or error. |
| `GET /callback`, `/` or configured path | [Other OAuth services](../../src/services/api/auth/oauth_services.ts#L193) | Capture callback parameters and respond to the browser. |

### Outbound HTTP clients

These routes are examples consumed by Tau, not endpoints hosted by it. Base URLs, authentication and supported fields depend on the selected provider.

| Method and representative path | Purpose | Request | Response |
| --- | --- | --- | --- |
| `POST /v1/messages` | [Anthropic Messages](../../src/services/api/claude.ts) | Model, messages, system context, tool definitions and output controls | Message or stream of content blocks, stop reason and usage. |
| `POST /v1/responses` | [OpenAI Responses](../../src/services/api/providers/openai_provider.ts) | Model, input items, instructions and tools | Response items or incremental events. Subscription transports can differ. |
| `POST /v1/chat/completions` | [Compatible chat providers](../../src/services/api/providers/ollama_provider.ts) | Model, messages, optional tools and stream options | Choices, deltas, tool calls and optional usage. |
| `POST /v2/search` | [Firecrawl search](../../src/tools/WebSearchTool/firecrawl.ts#L339) | Query, limit and search options | Search data or service error. |
| `POST /v2/scrape` | [Firecrawl scrape](../../src/tools/WebSearchTool/firecrawl.ts#L368) | URL and extraction options | Extracted page data or service error. |

## Protocol APIs

**ACP**, [agent.ts](../../src/acp/agent.ts#L68) and [tauBackend.ts](../../src/acp/tauBackend.ts#L325): `initialize` advertises images and embedded context, not audio or `loadSession`. `session/new` uses `cwd` and returns `sessionId` plus optional config options. `session/prompt` takes that ID and prompt blocks, emits `session/update` notifications and returns `stopReason`. Unknown sessions are rejected. `session/cancel` requests cancellation. `session/set_config_option` applies a configuration selection. The current mode setter returns an empty response. The child runs with `--dangerously-skip-permissions`. Only use it with trusted callers and workspaces.

**MCP**, [server handler](../../src/entrypoints/mcp.ts#L60): `tools/list` returns registered tool names, descriptions and JSON Schemas. `tools/call` accepts `{name, arguments}`. The handler resolves the tool, runs optional validation and calls it with a permission function. A successful result contains text, including serialized tool data. Caught errors return `isError: true` and text. Do not assume the same orchestration as an interactive turn. The separate [MCP client](../../src/services/mcp/client.ts) consumes configured servers.

**IDE companion**, [server.js](../../tau-vscode/src/companion/server.js#L52): a local WebSocket JSON-RPC server supports `initialize`, `ping`, `tools/list`, `tools/call` and selected notifications. Discovery uses `~/.claude/ide/<port>.lock`. The client presents `x-claude-code-ide-authorization`. This is independent of the ACP chat extension.

## Internal APIs

Signatures are TypeScript unless indicated. For unions and generics, follow the linked declarations.

| Interface or method | Parameters and responsibility | Return |
| --- | --- | --- |
| [QueryEngine.submitMessage](../../src/QueryEngine.ts#L236)`(prompt, options?)` | `string` or `ContentBlockParam[]`; optional `uuid`, `isMeta`, `modPrompt`. Uses configured tools, context, budgets and history. | `AsyncGenerator<SDKMessage, void, unknown>` |
| [query](../../src/query.ts#L315)`(params: QueryParams)` | Messages, system prompt, user and system context, permission callback, tool context, query source, optional dependencies and limits. | Async generator of stream events, request starts, messages, tombstones and tool summaries. Returns `Terminal`. |
| [Lane.run](../../src/lanes/types.ts#L60)`(context: LaneRunContext)` | Resolved model, neutral messages, system parts, tools and run controls. | `AsyncGenerator<AnthropicStreamEvent, LaneRunResult>` |
| [getProvider](../../src/services/api/providers/providerShim.ts#L652)`(provider: APIProvider)` | Selected provider identifier. Resolves a provider implementation. | `BaseProvider` |
| [Tool.validateInput](../../src/Tool.ts#L533)`?(input, context)` | Parsed arguments and `ToolUseContext`. Optional semantic checks. | `Promise<ValidationResult>` |
| [Tool.checkPermissions](../../src/Tool.ts#L544)`(input, context)` | Tool-specific policy for a proposed operation. | `Promise<PermissionResult>` |
| [Tool.call](../../src/Tool.ts#L414)`(args, context, canUseTool, parentMessage, onProgress?)` | Schema-inferred input, execution state, permission function, originating assistant message and optional progress callback. | `Promise<ToolResult<Output>>` |
| [recordTranscript](../../src/utils/sessionStorage.ts#L1654)`(messages, teamInfo?, startingParentUuidHint?, allMessages?, shouldRecord?)` | Message batch, optional team and parent information, complete history and freshness guard. | `Promise<UUID \| null>`: transcript cursor, or `null` if none was recorded. |
| [startMCPServer](../../src/entrypoints/mcp.ts#L35)`(cwd: string, debug: boolean, verbose: boolean)` | Set working directory and logging options, register handlers and connect stdio. | `Promise<void>` |

## Data Models

| Model | Fields and relationships | Validation and constraints |
| --- | --- | --- |
| [SDK user message](../../src/entrypoints/sdk/coreSchemas.ts#L1503) | `type: user`, `message`, nullable `parent_tool_use_id`, optional `uuid`, `session_id`, `priority`, timestamp and tool result. | Zod envelope. Priority is `now`, `next` or `later`. Replay variants require identifiers. |
| [SDK assistant message](../../src/entrypoints/sdk/coreSchemas.ts#L1577) | `type: assistant`, `message`, nullable parent tool ID, optional error, `uuid`, `session_id`. | Required string identifiers. The UUID placeholder is `z.string()`, not a UUID format check. |
| [SDK result](../../src/entrypoints/sdk/coreSchemas.ts#L1637) | Session and message IDs, `type: result`, `subtype`, `is_error`, turn count, duration, usage, cost and permission denials. Success includes string `result` and optional structured output. | Distinct success and error schemas. Error subtypes cover execution, turn limits, budget and structured-output retries. |
| [ToolResult](../../src/Tool.ts#L356) | `data`, optional `newMessages`, `contextModifier` and protocol metadata. The surrounding tool response links to the originating call. | Generic output type. Context modifications apply to tools that are not concurrency safe. Tool input schemas supply runtime validation. |
| [LaneRunResult](../../src/lanes/types.ts#L274) | `stopReason`, normalized `usage`, optional `finalMessage`. | Type-level reasons: `end_turn`, `tool_use`, `max_tokens`, `max_turns`, `error`, `aborted`. |
| [MCP server config](../../src/services/mcp/types.ts#L28) | Server name maps to a transport-specific configuration. Stdio has `command`, `args`, optional `env`. Network variants use a URL and transport fields. | Stdio `command` must be nonempty. `args` defaults to `[]`. Omitted stdio type is accepted. Network schemas differ by transport. |
| [Shell parser JSON](../../native/shell-parser/main.go) | Stdin `{command}`. Stdout `ok`, `parser`, optional `formatted`, `diagnostics`, `summary`. | Go reads at most 512 KiB. Diagnostics can include line, column and offset. The helper parses without executing the command. |

The [control schemas](../../src/entrypoints/sdk/controlSchemas.ts) describe separate control requests and responses. TypeScript interfaces describe developer contracts, not automatic runtime validation.
