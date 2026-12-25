import type { Issue, Status } from "./types";

export const statuses: { value: Status; name: string }[] = [
  { value: "todo", name: "To do" },
  { value: "in-progress", name: "In progress" },
  { value: "in-review", name: "In review" },
  { value: "done", name: "Done" },
];

const priority = { high: 0, medium: 1, low: 2 };

export function columns(issues: Issue[]) {
  return statuses.map(({ value, name }) => ({
    value,
    name,
    cards: issues
      .filter((issue) => issue.status === value)
      .sort((a, b) => priority[a.priority] - priority[b.priority] || a.number - b.number),
  }));
}

export function parseLabels(text: string) {
  return text
    .split(",")
    .map((label) => label.trim())
    .filter(Boolean);
}
