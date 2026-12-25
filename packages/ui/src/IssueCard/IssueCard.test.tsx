import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { IssueCardProps } from "../props";
import { IssueCard } from "./IssueCard";

const issue: IssueCardProps["issue"] = {
  number: 7,
  title: "Check the gate",
  type: "bug",
  priority: "high",
  labels: ["intake"],
};

it("opens from the keyboard and includes type and priority in its accessible name", async () => {
  const user = userEvent.setup();
  const open = vi.fn();
  render(<IssueCard issue={issue} onOpen={open} />);
  const card = screen.getByRole("button", { name: /Check the gate.*Bug.*HOP-7.*High priority/ });
  await user.tab();
  expect(document.activeElement).toBe(card);
  await user.keyboard("{Enter} ");
  expect(open).toHaveBeenCalledTimes(2);
});

it("disables opening and dragging during a request", async () => {
  const user = userEvent.setup();
  const open = vi.fn();
  render(<IssueCard issue={issue} onOpen={open} onDragStart={vi.fn()} disabled />);
  const card = screen.getByRole("button");
  await user.click(card);
  expect(open).not.toHaveBeenCalled();
  expect(card.draggable).toBe(false);
});
