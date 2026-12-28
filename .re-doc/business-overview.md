# Business Overview

Tau `0.92.48` at `50b6da0`. [Package inventory](component-inventory.md) · [Architecture](architecture.md) · [API contracts](api-documentation.md) · [Source map](code-structure.md) · [Technology](technology-stack.md) · [Dependencies](dependencies.md) · [Quality](code-quality-assessment.md)

## Business Context Diagram

```mermaid
flowchart LR
    Dev[Developer] -->|Prompt and review| Tau[Tau on the developer machine]
    IDE[VS Code user] -->|Chat or terminal| Tau
    CI[Script or CI job] -->|Prompt or stdin| Tau
    Phone[Paired browser or WhatsApp user] -->|Optional remote input| Tau
    Tau -->|Context and available tools| Model[Selected model provider]
    Model -->|Text or tool requests| Tau
    Tau -->|Approved operations| Work[Files, Git, shell and browser]
    Tau -->|Requests| Services[MCP servers, language servers and web services]
    Tau -->|Transcripts and preferences| State[Local user data]
    Tau -->|Answer, diff or structured result| Dev
    Tau -->|Output and exit status| CI
```

## Business Description

Tau helps developers understand and change a working project. A developer chooses a model, supplies a goal and sets which actions Tau may take. Tau gathers context, asks the model for a next step, runs permitted tools and returns evidence such as a diff or test output. The same core loop serves the terminal, automation and editor chat. The local process owns the workspace. A hosted model can receive project material included in requests.

### Business transactions

| User goal | How the transaction works | Observable result |
| --- | --- | --- |
| Install or update Tau | The installer selects npm options. The CLI package runs lifecycle checks and prepares runtime assets. | A global `tau` command or an actionable install error. |
| Connect a model | Sign in or supply credentials, then select a provider and model. Tau resolves the client and supported options. | A configured route for subsequent turns, or guidance about missing access. |
| Understand a repository | Ask a question. Tau searches files, reads relevant sections and may consult Git or a language server. | An explanation grounded in local code. |
| Plan and approve a change | Request a plan, clarify decisions and review the proposed work before implementation. | A plan file and an approval or revision decision. |
| Implement and verify | The model proposes edits and commands. Tau checks inputs and policy, executes allowed actions and returns results to the model. | Changed files, command output and a summary of successful or blocked work. |
| Delegate work | Start a child agent or background job. Monitor it, send input, cancel it or resume supported agent work. | Task state, a result and, for agents, a child conversation. |
| Review or recover | Inspect a diff, review file history or compare a project snapshot. Restore selected state when requested. | Review evidence or restored files. A snapshot is separate from normal Git commits. |
| Continue a conversation | Resume a saved CLI transcript or compact a long context. Load project instructions and applicable memory. | A new turn with relevant history. Compaction changes the context sent to the model. |
| Automate a task | Pass a prompt or pipe data to `tau -p`. Choose tools, limits and text or JSON output. | A process result that another program can consume. |
| Extend the assistant | Register MCP servers or install plugins providing skills, commands, hooks or agents. | New capabilities for eligible sessions. Availability depends on configuration and trust. |
| Work from another interface | Use editor chat, a terminal companion, paired remote controls or supported voice input. | A prompt, tool decision or answer appears through the selected interface. |
| Monitor usage | Inspect token use, cost estimates, provider limits and model settings. | Information for choosing a model, budget or retry strategy. |

Examples and constraints: [command reference](../../COMMANDS.md), [tool catalog](../../TOOLS.md), [print mode](../../PRINT-MODE.md), [providers](../../PROVIDERS.md), [plan mode](../../docs/plan-mode.md), [remote](../../docs/remote.md) and [voice](../../docs/voice.md).

### Business dictionary

| Term | Meaning in Tau |
| --- | --- |
| Session | Conversation and associated state. A resumable CLI transcript and an editor's ACP session have different lifetimes. |
| Turn | One submitted prompt through completion, cancellation or failure. It can require several model requests. |
| Provider / model / lane | Service or account, selected model identifier, and code that translates the conversation into a provider's protocol. |
| Tool / tool result | Named capability and the data or error returned for a specific request. The model requests an operation. Tau executes it. |
| Permission mode | Policy governing which requests can run, require a decision or must be denied. Behavior depends on entry point. |
| Agent / task | An agent runs a conversation toward a subgoal. A task tracks work and may instead represent a shell process or a work item. |
| Skill / hook / mod | Reusable instructions, an event-triggered action, or a plugin extension that can participate in runtime behavior. |
| MCP / ACP | Model Context Protocol connects tools and resources. Agent Client Protocol connects an editor to a running agent. |
| Compaction / memory | Compaction summarizes context for a turn. Memory preserves reusable facts or instructions beyond a single turn. |
| Snapshot / worktree | A recoverable file checkpoint in separate Git storage, versus a separate working directory for isolated changes. |
| Print mode | Headless execution for scripts. It skips the interactive folder trust prompt. Use trusted working directories. |

## Component Level Business Descriptions

| Component | Purpose | Responsibilities |
| --- | --- | --- |
| `@abdoknbgit/tau` | Deliver coding assistance | Handle prompts, plans, tools, permissions, usage, task state and results across clients. |
| `@abdoknbgit/tau-installer` | Make installation repeatable | Prepare a scoped npm install without requiring users to change global script policy. |
| `editors/vscode` | Keep conversation inside VS Code | Present chat, model controls, tool progress and cancellation through ACP. |
| `tau-vscode` | Connect a terminal session to the editor | Share editor context, surface diagnostics and present diffs. |
| `native/shell-parser` | Improve understanding of proposed shell actions | Identify shell structure and syntax before execution. |
| `native/tau-tools` | Support local inspection and presentation | Supply Git summaries, system data, fuzzy selection and rendering. |
| `pi-voice`, `tau-voice` | Enable live speech | The engine handles devices and media. The addon exposes those operations to Tau. |
| Six `@abdoknbgit/tau-voice-*` packages | Deliver audio without an end-user Rust build | Distribute the matching binary and manifest for two CPU architectures on three operating systems. |
| `tau-git-memory` | Recall project decisions | Store tagged facts in local Git-backed memory and retrieve them by branch or topic. |
| `tau-mcp-instructions-tests`, test suites and labs | Protect compatibility across releases | Exercise model integrations, installed CLI behavior, permissions, print mode and plugin contracts. The six lab plugins are fixtures. |
| Release scripts and workflows | Keep installations reproducible | Check the production dependency lock, installer compatibility and platform artifacts before publication. |
