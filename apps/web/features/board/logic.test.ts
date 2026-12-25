import { expect, it } from "vitest";
import { columns, parseLabels } from "./logic";
import type { Issue } from "./types";

function item(
  number: number,
  priority: Issue["priority"],
  status: Issue["status"] = "todo",
): Issue {
  return {
    number,
    priority,
    status,
    type: "task",
    title: "Test",
    description: "",
    labels: [],
    createdAt: "",
    updatedAt: "",
  };
}

it("groups issues by status and orders by descending priority, then ascending number", () => {
  const issues = [
    item(1, "low"),
    item(10, "high"),
    item(4, "medium"),
    item(9, "high"),
    item(2, "high", "done"),
  ];
  const groups = columns(issues).map(({ name, cards }) => [name, cards.map((card) => card.number)]);
  expect(groups).toEqual([
    ["To do", [9, 10, 4, 1]],
    ["In progress", []],
    ["In review", []],
    ["Done", [2]],
  ]);
});

it("splits comma-separated labels and drops blank entries", () => {
  expect(parseLabels("  mill, , control panel ,")).toEqual(["mill", "control panel"]);
  expect(parseLabels("")).toEqual([]);
});
