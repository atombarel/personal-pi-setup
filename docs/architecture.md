# Architecture

This repository is a setup layer for upstream Pi.

## Boundaries

Pi owns:

- terminal interface
- agent loop
- context handling
- tool execution
- sessions
- provider integrations
- OAuth and API-key auth

This repo owns:

- personal defaults
- project-local Pi resources
- no-clone install/update bootstrap
- small extensions
- reusable skills
- provider and model recipes
- shared MCP server pins
- setup checks

## No-Clone Install

The supported machine setup path is:

```bash
curl -fsSL https://raw.githubusercontent.com/atombarel/personal-pi-setup/main/scripts/install-or-update.zsh | zsh
```

The shell bootstrap downloads a temporary GitHub archive for the selected repo ref and runs the Node installer from that snapshot. It does not create or maintain a Git checkout.

The supported toolchain is Node.js `22.22.2` or newer with npm `11.0.0` or newer; CI uses the current Node.js 24 LTS line and pins npm `11.18.0`. The root lockfile and override govern repository installs. Standalone/global Pi installs may follow Pi's dependency-embedded shrinkwrap under npm 11; that upstream transitive advisory is accepted for this setup.

The installer owns these global Pi files:

- `~/.pi/agent/settings.json`, merged with backups
- `~/.pi/agent/mcp.json`, merged with backups from `.pi/mcp.json`
- `~/.pi/agent/extensions/pi-tool-display/config.json`, copied from `templates/tool-display/`
- `~/.pi/agent/personal-pi-setup/`, replaced with repo-managed extensions, skills, prompts, themes, templates, and docs

The tool-display preset does not register a `bash` override. `@sherif-fanous/pi-rtk` owns that tool, avoiding duplicate tool registration while tool-display continues to render the other built-in tools.

The installer does not copy provider credentials, model overrides, session files, or `.env` files. Repo-managed MCP config must stay secret-free; machine-local MCP credentials belong in user-global config or environment-backed secret stores.

## Provider Lanes

### OpenAI Codex

Use Pi's `openai-codex` provider. Authenticate through `/login` in the Pi TUI. This is the default lane because it keeps subscription auth inside Pi.

### GitHub Copilot

Use Pi's `github-copilot` provider. Authenticate through `/login`. Keep it available as a practical fallback and comparison lane.

### OpenRouter

Use Pi's `openrouter` provider with `OPENROUTER_API_KEY` or Pi auth storage. Store custom routing and model overrides in `~/.pi/agent/models.json`; this repo keeps a starter template under `templates/`.

## Extension Policy

Local extensions should stay small:

- guard sensitive operations
- add commands
- inject small context
- improve status display

Avoid extensions that replace core Pi behavior unless the upstream extension point is clearly meant for it.

## Local Integrations

Local Docker support is provided by `.pi/extensions/pi-docker.ts`. It manages local Docker, Podman, or Nerdctl resources from Pi, but it does not sandbox Pi's own tool execution.

MCP support is provided by the pinned `pi-mcp-adapter` Pi package. This repository owns the shared Playwright MCP server pin in `.pi/mcp.json`; the installer merges it into `~/.pi/agent/mcp.json` so no-clone installs and repo checkouts use the same versioned configuration.

Claude Code–style orchestration is provided by the pinned `@quintinshaw/pi-dynamic-workflows` package. The package owns its workflow runtime, subagent lifecycle, worktree isolation, and persisted state under `~/.pi/workflows/`; this repository only owns the package pin and usage guidance.

This repository does not install a general approval layer. Normal Pi tools inherit the Pi process's operating-system permissions; extension-specific confirmations, such as Docker mutation prompts, remain independent.
