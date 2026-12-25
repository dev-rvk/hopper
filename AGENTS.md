# Working on Hopper

Use Node.js 24.24.0, pnpm 10.29.3 and Go 1.27.1. Run commands at the repository root.

## Commands

- `pnpm bootstrap` installs locked packages and downloads Go modules.
- `pnpm dev` starts the app on port 4646.
- `pnpm storybook` starts Storybook on port 6006.
- `pnpm check` runs `pnpm lint`, `pnpm typecheck` and `pnpm test`.
- `pnpm format` applies Biome fixes and formats Go code.
- `pnpm build` builds the standalone app. Use `pnpm start` to run it.
- `pnpm build:storybook` builds the static component documentation.

## Code ownership

- Keep the static page and thin Go routes in `apps/web/app`.
- Put browser requests, screen components and board logic in `apps/web/features/board`.
- Keep the shared Tailwind theme in `packages/ui/src/styles/globals.css`. Next.js and Storybook both load this stylesheet.
- Add shadcn/ui components with `pnpm dlx shadcn@latest add -c apps/web <name>`. Keep generated files in `packages/ui/src/components` unchanged and review updates with `--diff`.
- Compose Hopper components in `packages/ui/src/<Name>`. Keep stories outside the generated directory so that Biome checks them.
- Keep business rules and the store interface in `apps/web/internal/issue`.
- Use `internal/httpapi` for HTTP, `internal/sqlite` for persistence and `internal/app` for wiring.
- Keep application state in SQLite. Development runs each Go route in a separate process, so handlers cannot share in-memory state.

## Changes

- Get approval before adding dependencies and pin exact versions.
- For a bug fix, first write a regression test and verify that it fails before the fix.
- Never change or delete tests to make them pass.
- Run `pnpm check` before handing over changes.
- Update the README when behaviour changes.
