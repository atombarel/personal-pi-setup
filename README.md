# Personal Pi Setup

Personal configuration for [Pi](https://pi.dev/), tuned for day-to-day coding work across Codex, GitHub Copilot, and OpenRouter-backed models.

The repository keeps Pi settings, local skills, prompt templates, model recipes, and setup checks in one place so a machine can be made ready with one install/update command.

It also loads a small RTK integration for token-efficient shell output in Pi sessions.
Dynamic workflows, tool display, local Docker, MCP, Playwright, and theme resources are installed from this repo so Pi feels closer to Codex and Claude Code in daily use.

## Quick Start

Use Node.js `22.22.2` or newer and npm `11.0.0` or newer. The current Node.js 24 LTS line is recommended. The repository pins npm `11.18.0` for reproducible development and CI.

```bash
curl -fsSL https://raw.githubusercontent.com/atombarel/personal-pi-setup/main/scripts/install-or-update.zsh | zsh
pi
```

Run the same command later to update the machine from the latest repo reference. It does not clone this repository or leave a Git checkout behind; it downloads a temporary archive snapshot, installs the repo-managed Pi resources into `~/.pi/agent`, installs the pinned Pi CLI and Pi packages, verifies the result, then removes the snapshot.

Use a specific branch, tag, or commit when needed:

```bash
curl -fsSL https://raw.githubusercontent.com/atombarel/personal-pi-setup/main/scripts/install-or-update.zsh | PI_SETUP_REF=main zsh
```

If you are already inside a checkout of this repo, the equivalent local command is:

```bash
npm run install:update
```

For a one-off non-interactive run:

```bash
pi -p "summarize this repo"
```

## Layout

```text
.
├── .pi/
│   ├── settings.json
│   ├── mcp.json
│   ├── extensions/pi-docker.ts
│   ├── extensions/pi-workbench.ts
│   ├── themes/pi-studio-dark.json
│   ├── skills/
│   └── prompts/
├── templates/
│   ├── models.openrouter.example.json
│   ├── tool-display/
│   └── settings.enabled-models.example.json
├── scripts/
│   ├── check-config.mjs
│   └── doctor.mjs
├── AGENTS.md
└── package.json
```

## Running Pi

Start Pi with the configured `openai-codex` provider and high thinking:

```bash
pi
```

Pass Pi flags directly:

```bash
pi --provider openai-codex
pi --provider github-copilot
OPENROUTER_API_KEY=... pi --provider openrouter --model moonshotai/kimi-k3
```

From a repo checkout, `npm run pi` still works:

```bash
npm run pi -- --provider openai-codex
```

## Thinking Level

The project default is:

```json
{
  "defaultThinkingLevel": "high"
}
```

In the Pi TUI, the active thinking level is shown in the footer next to the active model, for example:

```text
(openai-codex) gpt-5.6-sol • high
```

If the active model supports reasoning, cycle levels with `Shift+Tab`. Valid CLI/config levels are:

```text
off, minimal, low, medium, high, xhigh, max
```

You can also set thinking explicitly at launch:

```bash
pi --thinking high
pi --model openai-codex/gpt-5.6-sol:high
```

For model cycling, append the level to each pattern in `enabledModels`, as in:

```json
"openai-codex/gpt-5.6-sol:high"
```

`pi --list-models` only shows whether a model supports thinking; it does not show your current selected thinking level.

## Providers

### OpenAI Codex

```bash
pi --provider openai-codex
```

Authenticate from inside Pi:

```text
/login
```

Choose ChatGPT Plus/Pro (Codex). Pi stores and refreshes credentials in `~/.pi/agent/auth.json`.

This is the default lane for the setup's advertised OpenAI models:

```text
gpt-5.6-sol
gpt-5.6-luna
```

### OpenAI API

Use this lane when you want direct OpenAI API-key models instead of ChatGPT/Codex subscription auth:

```bash
OPENAI_API_KEY=... pi --provider openai --model gpt-5.6-sol
```

The active cycling roster uses the subscription-backed `openai-codex` lane for Sol and Luna. Direct OpenAI API access remains available on demand; actual access depends on the OpenAI account and API key.

### GitHub Copilot

```bash
pi --provider github-copilot --models "github-copilot/*"
```

Authenticate through `/login`, then choose GitHub Copilot. If a model is unavailable, enable it from the VS Code Copilot Chat model selector first.

### OpenRouter

```bash
OPENROUTER_API_KEY=... pi --provider openrouter --model moonshotai/kimi-k3
```

Kimi K3 is the advertised OpenRouter model. OpenRouter credentials can also be saved through `/login` or `~/.pi/agent/auth.json`.

## RTK

This setup installs [`@sherif-fanous/pi-rtk`](https://www.npmjs.com/package/@sherif-fanous/pi-rtk) as a project Pi package:

```json
{
  "packages": ["npm:@sherif-fanous/pi-rtk@0.6.0"]
}
```

The extension routes Pi bash commands through [`rtk rewrite`](https://github.com/rtk-ai/rtk) when possible, then falls back to normal shell behavior if RTK cannot rewrite a command.

Install RTK locally before relying on it:

```bash
which rtk
rtk --version
```

Inside Pi:

```text
/rtk status
/rtk disable
/rtk enable
```

Project package installs are cached under `.pi/npm/`, which is intentionally ignored. The pinned package references in `.pi/settings.json` are the source of truth.

## Local Docker

This setup includes a small local extension at `.pi/extensions/pi-docker.ts`. It is for local Docker, Podman, or Nerdctl management from Pi, not for sandboxing Pi itself.

Inside Pi:

```text
/docker:ps
/docker:logs <name>
/docker:stats
/docker:inspect <name>
/docker:restart <name>
```

The extension also exposes container tools to the model for listing containers, reading logs, inspecting state, and starting, stopping, or restarting local services. Mutating actions require interactive confirmation, and the extension intentionally does not expose prune or remove tools.

Install Docker locally before relying on it:

```bash
docker --version
docker context ls
```

## MCP And Playwright

This setup installs [`pi-mcp-adapter`](https://www.npmjs.com/package/pi-mcp-adapter) as the Pi-side MCP bridge and ships a repo-managed Playwright MCP server config:

```text
.pi/mcp.json
```

The no-clone installer merges that config into:

```text
~/.pi/agent/mcp.json
```

The managed server is pinned so the same install/update command updates the MCP version intentionally:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npm",
      "args": ["exec", "--yes", "--package=@playwright/mcp@0.0.78", "--", "playwright-mcp"],
      "lifecycle": "lazy"
    }
  }
}
```

During install, the bootstrap runs the pinned package with `npm exec` and checks its version so a bad or unavailable MCP package pin fails early. This explicit form works across the supported npm versions. The server remains lazy in Pi and starts only when the MCP adapter needs it.

Inside Pi:

```text
/mcp
/mcp setup
```

Use the adapter's `mcp` tool to search for Playwright browser tools, then call the matching tool through the adapter. This keeps MCP support available without dumping every browser tool into the model context by default.

## Plan Mode

This setup installs [`@narumitw/pi-plan-mode`](https://www.npmjs.com/package/@narumitw/pi-plan-mode) as a project Pi package. It adds a Codex-like read-only planning mode for exploration, clarifying questions, and an explicit implementation handoff.

Inside Pi:

```text
/plan
/plan <prompt>
/plan tools
/plan exit
```

You can also start Pi directly in plan mode:

```bash
npm run pi -- --plan
```

While plan mode is active, Pi should inspect files and run read-only commands, but block edits/writes and mutating shell commands. When the plan is ready, the extension prompts whether to implement, stay in plan mode, or exit.

## Dynamic Workflows

This setup installs [`@quintinshaw/pi-dynamic-workflows`](https://github.com/QuintinShaw/pi-dynamic-workflows) `3.4.1`. It adds Claude Code–style orchestration with background subagents, per-agent model routing, resumable journals, optional git-worktree isolation, cost accounting, and an interactive workflow navigator.

Use the default `workflow` or `workflows` trigger in a natural request, or start one explicitly:

```text
Run a workflow to audit every route for missing auth checks.
/workflows run audit every route for missing auth checks
```

Useful commands:

```text
/workflows
/workflows-models
/workflows-trigger status
/effort high
/ultracode
/code-review
/deep-research <question>
```

Without a model-tier file, the extension routes across authenticated Pi models automatically. Use `/workflows-models` to customize `small`, `medium`, and `big` tiers.

Workflow settings, journals, saved workflows, and completed results live under `~/.pi/workflows/`. Upstream defaults allow as many as 16 concurrent subagents and do not impose a token budget or per-agent timeout unless configured, so review workflow settings before expensive or unattended runs.

## Tool Execution

This setup does not install a general permission or approval extension. Pi's normal enabled tools execute with the permissions of the Pi process, without a repository-managed approval gate.

Individual extensions can still confirm their own sensitive actions. For example, the local Docker extension requires confirmation before container mutations. Use a container, virtual machine, or operating-system sandbox for untrusted repositories and unattended work.

## Tool Display

This setup installs [`pi-tool-display`](https://www.npmjs.com/package/pi-tool-display) as a project Pi package. It gives Pi a more compact, OpenCode-style tool display with better edit/write diffs and cleaner tool output rendering.

Inside Pi:

```text
/tool-display
/tool-display preset opencode
/tool-display preset balanced
/tool-display preset verbose
```

The screenshot-friendly default for this setup is the balanced preset:

```bash
npm run tool-display:preset -- balanced
```

That writes:

```text
~/.pi/agent/extensions/pi-tool-display/config.json
```

Balanced mode keeps tool calls much tighter by rendering read output as summaries, search output as counts, and MCP output as summaries. It deliberately leaves the `bash` tool override disabled because `pi-rtk` owns that tool. Restart Pi or run `/reload` after changing it.

## Theme

The active project theme is:

```text
.pi/themes/pi-studio-dark.json
```

It uses warm neutral surfaces, a teal accent, and a neutral completed-tool background. Success, warning, and error colors are still available as text accents and diff colors.

Theme loading is enabled from `.pi/settings.json`:

```json
{
  "theme": "pi-studio-dark",
  "themes": ["themes"]
}
```

Restart Pi after changing the selected theme. Edits to an already loaded theme can usually be refreshed with `/reload`.

## Model Files

Pi's custom provider and model definitions live at:

```text
~/.pi/agent/models.json
```

This repo includes an OpenRouter starter:

```bash
mkdir -p ~/.pi/agent
cp templates/models.openrouter.example.json ~/.pi/agent/models.json
```

Keep secrets out of this repository. Prefer `/login`, environment variables, 1Password, or macOS Keychain command interpolation for credentials.

## Model Cycling

Pi cycles models with `Ctrl+P` using the `enabledModels` setting.

The default project settings do not enable a cycling list because unauthenticated providers generate noisy warnings. After logging in, copy the block from:

```text
templates/settings.enabled-models.example.json
```

into either project settings or global settings:

```text
.pi/settings.json
~/.pi/agent/settings.json
```

The example includes two OpenAI lanes:

- `openai-codex/...`: ChatGPT/Codex subscription auth through Pi `/login`.
- `openai/...`: direct OpenAI API-key models through `OPENAI_API_KEY`.

## Local Resources

The no-clone installer copies repo-managed resources under:

```text
~/.pi/agent/personal-pi-setup/
```

It adds those paths to global Pi settings in `~/.pi/agent/settings.json`:

```json
{
  "extensions": ["personal-pi-setup/extensions/pi-workbench.ts"],
  "skills": ["personal-pi-setup/skills"],
  "prompts": ["personal-pi-setup/prompts"],
  "themes": ["personal-pi-setup/themes"],
  "packages": [
    "npm:@sherif-fanous/pi-rtk@0.6.0",
    "npm:@narumitw/pi-plan-mode@0.31.0",
    "npm:@quintinshaw/pi-dynamic-workflows@3.4.1",
    "npm:pi-tool-display@0.5.0",
    "npm:pi-mcp-adapter@2.15.0"
  ]
}
```

In a repo checkout, paths in [`.pi/settings.json`](.pi/settings.json) resolve relative to `.pi`.

```json
{
  "extensions": ["extensions/pi-workbench.ts"],
  "skills": ["skills"],
  "prompts": ["prompts"],
  "themes": ["themes"]
}
```

Current resources:

- `/pi-status`: shows the personal setup status and provider lanes.
- `/rtk`: controls RTK command rewriting for the current Pi session.
- `/docker:*`: manages local Docker, Podman, or Nerdctl containers through the local Docker extension.
- `/mcp`: configures and uses MCP servers through `pi-mcp-adapter`.
- `/workflows`: runs and manages Claude Code–style multi-agent workflows.
- `/ultracode` and `/effort`: control standing workflow orchestration effort.
- `/tool-display`: controls compact tool rendering and diff display.
- Playwright MCP: repo-managed lazy MCP server pinned in `.pi/mcp.json`.
- `plan` skill: ordered tasks, vertical slices, acceptance criteria, checkpoints, and verification.
- `review` skill: findings-first review across correctness, readability, architecture, security, and performance.
- `provider-smoke` prompt: small read-only prompt for comparing providers.

## Checks

```bash
npm run install:check
npm run check
npm run audit
npm run doctor
```

`install:check` validates the no-clone global install path in a temporary Pi agent directory. `check` validates local config, confirms the Pi binary version, and fails if sensitive Pi runtime paths are tracked by Git. `audit` blocks moderate-or-higher npm advisories. The root `brace-expansion` override keeps Pi's dependency tree on the patched `5.0.8` release. `doctor` also reports optional auth/model state, including whether `~/.pi/agent/models.json` and `OPENROUTER_API_KEY` are present, without printing secret values.

## Enterprise Readiness

This repo is intentionally a thin setup layer around upstream Pi. It should stay easy to audit, rebase, and operate in company worktrees.

Enterprise controls live in:

- [Security policy](SECURITY.md)
- [Architecture boundaries](docs/architecture.md)
- [Enterprise readiness checklist](docs/enterprise-readiness.md)
- [Code ownership](.github/CODEOWNERS)
- [Dependabot updates for root npm and GitHub Actions](.github/dependabot.yml)
- [CI](.github/workflows/ci.yml)

Sensitive local state is ignored by default:

- `.env` and `.env.*`
- `.pi/sessions/`
- `.pi/npm/`
- `.pi/workflows/`
- `.pi/agent/auth.json`
- `.pi/agent/models.json`

Before using this setup in a company repository, require PR review, require CI on `main`, keep Dependabot enabled for tracked dependency manifests, review Pi package pin bumps intentionally, and run Pi inside an appropriately isolated environment whenever the worktree or task is not fully trusted.
