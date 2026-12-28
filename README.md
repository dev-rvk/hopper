# Hopper

Hopper is a local issue board for one person. Create an issue, then drag its card between To do, In progress, In review and Done. To move a card with the keyboard, open it, change its status and save. If the server does not answer a dragged move within ten seconds, the card returns to its column and the board shows "Could not reach Hopper. Try again." The server may still have saved the move, so reload the page to check. Each column lists higher priorities first and breaks ties by issue number, lowest first. If you change a field and then press Escape or select Cancel, Hopper asks before it discards your changes. If you delete an issue that is already gone, for example one deleted in another tab, Hopper closes the dialog and removes the card. If the issue changed after you opened it, for example in another tab, Hopper refuses the save and keeps your text in the dialog. Copy your text, then reload the page. Hopper also refuses to delete an issue that changed after you opened it. The issue stays and the dialog stays open.

![The Hopper issue board](docs/images/board.png)

## Prerequisites

For containers, install Docker with Docker Compose. For local development, use Node.js 24.24.0, pnpm 10.29.3 and Go 1.27.1. The workspace includes SQLite through its Go driver.

## Quick start with Compose

Run the following command from the repository root.

```sh
docker compose up --build -d
```

Open [Hopper](http://127.0.0.1:4646). To include the static [Storybook](http://127.0.0.1:6006), run `docker compose --profile design up --build -d`. Stop both services with `docker compose --profile design down`. The named volume retains issues when the containers stop.

## Quick start for development

From the repository root, install dependencies before starting Next.js. Next.js does not download Go modules.

```sh
pnpm bootstrap
pnpm dev
```

Open [Hopper](http://127.0.0.1:4646). Run `pnpm storybook` in a second terminal to browse the components. Stop the development server before running the standalone server on the same port.

## Commands

| Command                | Purpose                                                                  |
| ---------------------- | ------------------------------------------------------------------------ |
| `pnpm bootstrap`       | Installs dependencies from the frozen lockfile and downloads Go modules. |
| `pnpm dev`             | Runs Next.js in development on port 4646.                                |
| `pnpm build`           | Builds the standalone app and compiles the Go routes.                    |
| `pnpm start`           | Copies static assets and runs the standalone build on port 4646.         |
| `pnpm test`            | Runs Vitest and the Go tests, including temporary SQLite databases.      |
| `pnpm lint`            | Checks formatting and lint rules with Biome, gofmt and go vet.           |
| `pnpm typecheck`       | Checks TypeScript in the design system and app.                          |
| `pnpm format`          | Applies Biome fixes and formats Go source files.                         |
| `pnpm check`           | Runs lint, type checking and tests.                                      |
| `pnpm storybook`       | Runs Storybook on port 6006.                                             |
| `pnpm build:storybook` | Writes the static site to `packages/ui/storybook-static`.                |

## Architecture

![The browser loads a Next.js page and calls Go routes. The HTTP and SQLite adapters depend on the issue domain. The page and Storybook use the same UI components.](docs/images/architecture.svg)

The browser fetches issues after loading the static page. In development, each Go route runs in a separate process. The standalone build combines them in one executable. SQLite stores all issue data so both configurations share the same behaviour.

| Folder                      | Responsibility                                                                    |
| --------------------------- | --------------------------------------------------------------------------------- |
| `apps/web/app`              | Contains the page, layout and Go route entry points.                              |
| `apps/web/features/board`   | Contains the board, issue form, API client, board logic and tests.                |
| `apps/web/internal/issue`   | Defines the service, validation rules and store interface.                        |
| `apps/web/internal/httpapi` | Decodes requests and maps results to HTTP responses.                              |
| `apps/web/internal/sqlite`  | Implements the store and embeds the database schema.                              |
| `apps/web/internal/app`     | Opens the database on first use and connects the adapters to the service.         |
| `packages/ui`               | Contains design tokens, reusable components, stories and Storybook configuration. |
| `docs/images`               | Contains the board image and the Graphviz diagram source and output.              |

## Design system

The app and Storybook share the light theme in `packages/ui/src/styles/globals.css`. It combines the shadcn/ui Base Maia preset (`b7Br7G7Ci`) with Mist neutrals, Emerald accents, medium radii and three issue type colours. The stylesheet loads Inter from Fontsource. Icons come from Lucide, apart from the Hopper mark. Tailwind CSS compiles the same stylesheet through PostCSS in Next.js and through the Vite plugin in Storybook.

To add a component, run the following command from the repository root, replacing `<name>` with the registry name.

```sh
pnpm dlx shadcn@latest add -c apps/web <name>
```

The two `components.json` files direct shared components to `packages/ui/src/components`. Import them from `@hopper/ui/components/<name>`. Keep generated files intact and compose Hopper components in their own folders under `packages/ui/src`. Add stories outside the generated directory and check the result with `pnpm storybook`. Use `--dry-run` to preview changes and `--diff` to review updates.

## HTTP API

Use `localhost` (case-insensitive) or `127.0.0.1` as the host. Set `Content-Type: application/json` on all writes, including DELETE. POST and PATCH take one JSON object. The body limit is 1 MiB.

| Request                       | Response                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| `GET /api/issues`             | Returns 200 with an array of issues, or `[]` on an empty board.                      |
| `POST /api/issues`            | Returns 201 with the created issue.                                                  |
| `PATCH /api/issues/{number}`  | Returns 200 with the updated issue. Only supplied fields change, in one transaction. |
| `DELETE /api/issues/{number}` | Returns 204 with no response body.                                                   |

For example, the following request creates a task with the default status and priority.

```sh
curl -H 'Content-Type: application/json' \
  -d '{"title":"Check the mill feed","labels":["maintenance"]}' \
  http://127.0.0.1:4646/api/issues
```

| Field         | Values and defaults                                                                                                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | A title needs a visible character and 1 to 200 Unicode code points after trimming.                                                                                                    |
| `description` | The description allows up to 20,000 code points and defaults to an empty string.                                                                                                      |
| `type`        | Choose `task` (default), `bug` or `story`.                                                                                                                                            |
| `status`      | Choose `todo` (default), `in-progress`, `in-review` or `done`.                                                                                                                        |
| `priority`    | Choose `low`, `medium` (default) or `high`.                                                                                                                                           |
| `labels`      | Use up to ten distinct labels of 1 to 30 code points, with a visible character and no commas. Hopper trims and lowercases them and keeps first occurrences in order. Default is `[]`. |

To avoid overwriting a newer change, send the `updatedAt` value that you read in a quoted `If-Match` header on PATCH or DELETE, such as `If-Match: "2026-01-01T00:00:00.123Z"`. Hopper returns 412 and changes nothing if the issue has changed since. A PATCH or DELETE without this header is not checked.

The API ignores other input fields. Each response issue includes a database-assigned `number` (displayed as `HOP-1` for number 1) and UTC timestamps `createdAt` and `updatedAt` in RFC 3339 format. A PATCH changes `updatedAt` only when it changes a field value. Deleted numbers are never reused.

Errors contain a message and, when applicable, the field to correct.

```json
{ "error": { "message": "Enter a title of 1 to 200 characters.", "field": "title" } }
```

The API returns 400 for invalid input, 403 for a disallowed host, 404 for an unknown issue, 412 for an outdated `If-Match` value, 413 for an oversized body, 415 for the wrong media type and 500 for internal errors. The server logs internal details.

## Configuration

Both `pnpm dev` and `pnpm start` use `apps/web/data/hopper.db` by default. Set `HOPPER_DB` to choose another file. Relative paths resolve from `apps/web`. The first request creates the parent directory and applies the schema. If Hopper cannot open the database, the next request tries again. Compose sets `HOPPER_DB=/data/hopper.db` inside the `hopper-data` volume.

If native file watching is unavailable, run `WATCHPACK_POLLING=1000 pnpm dev` to poll for changes.

## Limits

Hopper is a single-user tool for local use only. It has no sign-in. Keep it bound to the loopback interface. Go routes (`route.go`) are an experimental Next.js feature and are not recommended for production.
