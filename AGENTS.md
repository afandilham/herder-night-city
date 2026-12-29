# NIGHT CITY — Development Guidelines

## Project Context

Isolated Cyberpunk 2077-inspired environment for Herdr Desktop, OpenCode, and Windows Shell / Starship.

## Repository State

- Workspace is scaffold-only: no code, manifests, build/test/lint tooling, or CI yet. Do not assume a package manager or test command; add and document one when code appears.
- Layout (all currently empty): `herdr/{layouts,mods,themes}`, `opencode/themes`, `docs/`, `backups/`.
- Keep custom configs under these folders, not in active app directories.

## Development Principles

1. Follow Specification-Driven Development (SDD).
2. Inspect installed application versions before implementation.
3. Never assume undocumented APIs.
4. Keep all custom configurations isolated.
5. Preserve existing application configurations.
6. Prefer reversible changes.
7. Validate every implementation phase.
8. Avoid unnecessary dependencies.
9. Never expose credentials or API tokens.
10. Document technical limitations.

## Execution Rules

1. **Discovery** — Read official docs and inspect the installed environment. Do not modify active configurations.
2. **Specification** — Write technical specs and implementation plans under `docs/`. Request approval before modifying active application configurations.
3. **Prototype** — Implement and validate components in this workspace only.
4. **Integration** — Integrate only validated configs into active application directories. Back up existing files to `backups/` first.
5. **Validation** — Test real application behavior, not static mockups.

## Resource Management

- Prefer local documentation; avoid unnecessary network requests.
- Avoid installing dependencies without justification.
- Keep implementation incremental and report unsupported functionality honestly.

## Completion

Document created files, modifications, test results, known limitations, and rollback instructions.
