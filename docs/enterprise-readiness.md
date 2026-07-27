# Enterprise Readiness

This project is enterprise-ready when it remains a thin, auditable setup layer around upstream Pi and can be operated without leaking credentials, session data, or provider-specific assumptions.

## Operating Principles

- Keep upstream Pi responsible for the TUI, agent loop, tool execution, provider integrations, context handling, sessions, and auth.
- Keep this repository responsible for defaults, small extensions, skills, prompt templates, provider recipes, and checks.
- Prefer configuration and documented extension points over runtime forks.
- Make safety posture visible in Git, CI, and local checks.

## Current Posture

- Provider auth is delegated to Pi `/login` or environment-backed provider config.
- The supported setup path is a no-clone archive bootstrap that installs repo-managed resources into `~/.pi/agent` and can be rerun for updates.
- The default provider lane is `openai-codex`, preserving Codex subscription auth as a first-class path.
- OpenRouter remains a separate provider lane with `data_collection` denied in the example model overrides that support it.
- No repository-managed approval layer is installed; normal Pi tools inherit the Pi process's operating-system permissions.
- Project packages are pinned in `.pi/settings.json`; install output under `.pi/npm/` is ignored.
- Dynamic workflow journals and completed results are stored outside the repository under `~/.pi/workflows/`; legacy project-local `.pi/workflows/` state is ignored.
- Shared MCP server pins are kept in `.pi/mcp.json`; the installer merges them into `~/.pi/agent/mcp.json`.
- Session transcripts under `.pi/sessions/` are ignored and treated as sensitive.
- CI runs the isolated installer smoke test, configuration validation, Pi version smoke testing, npm audit, and the local doctor.

## Required Controls

Before this setup is used in a company repository:

- Require pull requests for changes to `main`.
- Require the CI workflow to pass before merge.
- Require review from `CODEOWNERS` for configuration, workflow, and extension changes.
- Keep Dependabot enabled for root npm and GitHub Actions updates.
- Keep `npm audit --audit-level=moderate` passing, or document and time-box any accepted advisory.
- Run Pi in a container, virtual machine, or operating-system sandbox for third-party code review, untrusted repositories, and unattended work.
- Grant the Pi process only the filesystem, network, and credential access required for the task.

## Sensitive Data Boundaries

Never commit:

- `.env` or `.env.*`
- `.pi/sessions/`
- `.pi/npm/`
- `.pi/workflows/`
- `.pi/agent/auth.json`
- `.pi/agent/models.json`
- credentialed MCP server config
- provider API keys
- copied terminal output containing secrets
- proprietary session transcripts

Keep enterprise-specific provider definitions in `~/.pi/agent/models.json`, a managed dotfiles store, or a secrets-backed endpoint instead of this repository.

## Change Management

Use this checklist for meaningful changes:

1. Explain whether the change is a Pi configuration change, a local extension change, or documentation only.
2. Verify that it does not replace upstream Pi runtime behavior.
3. Run `npm run install:check`.
4. Run `npm run check`.
5. Run `npm run audit`.
6. Run `npm run doctor`.
7. Review `git diff --check`.
8. Confirm no ignored runtime state was force-added.

## Residual Risks

- Local Pi sessions may still contain sensitive data on disk, even though they are ignored by Git.
- Provider model availability can change outside this repository.
- Third-party Pi packages declared in `.pi/settings.json` are pinned manually and can change behavior on update; review and pin upgrades intentionally.
- Dynamic workflows can multiply model usage and persist complete results; configure budgets and retention appropriate to the repository before unattended runs.
- There is no general approval gate between the model and normal Pi tools, so host-process privileges define the effective safety boundary.
