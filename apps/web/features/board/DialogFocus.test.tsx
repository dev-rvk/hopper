import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { api } from "./api";
import { Board } from "./Board";
import type { Issue } from "./types";

const issue: Issue = {
  number: 3,
  title: "Check the gate",
  description: "",
  status: "todo",
  type: "task",
  priority: "medium",
  labels: [],
  createdAt: "",
  updatedAt: "",
};

afterEach(() => {
  vi.restoreAllMocks();
});

async function openCard() {
  vi.spyOn(api, "list").mockResolvedValue([issue]);
  const user = userEvent.setup();
  render(<Board />);
  const card = await screen.findByRole("button", { name: /HOP-3/ });
  await user.click(card);
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Title")));
  return { user, card };
}

it("ignores outside clicks and returns focus to the card on Escape or Cancel", async () => {
  const { user, card } = await openCard();
  const overlay = document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]');
  if (!overlay) throw new Error("Missing dialog overlay");
  await user.click(overlay);
  expect(screen.getByRole("dialog")).toBeTruthy();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(card);
  await user.keyboard("{Enter}");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(card);
});

it("blocks dismissal while saving and focuses the board heading after a move", async () => {
  const pending = Promise.withResolvers<Issue>();
  vi.spyOn(api, "update").mockReturnValue(pending.promise);
  const { user } = await openCard();
  await user.selectOptions(screen.getByLabelText("Status"), "done");
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  await user.keyboard("{Escape}");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Cancel" }).disabled).toBe(true);
  pending.resolve({ ...issue, status: "done" });
  await waitFor(() =>
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Board" })),
  );
});

it("focuses the board heading after deletion", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  vi.spyOn(api, "delete").mockResolvedValue();
  const { user } = await openCard();
  await user.click(screen.getByRole("button", { name: "Delete issue" }));
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Board" }));
});

it("asks before Escape or Cancel discards changes", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  const { user } = await openCard();
  const description = () => screen.getByLabelText<HTMLTextAreaElement>("Description");
  await user.type(description(), "Latch is loose");
  await user.keyboard("{Escape}");
  expect(confirm).toHaveBeenLastCalledWith("Discard your changes?");
  expect(description().value).toBe("Latch is loose");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(description().value).toBe("Latch is loose");
  confirm.mockReturnValue(true);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});
