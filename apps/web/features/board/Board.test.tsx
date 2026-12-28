import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Board } from "./Board";
import type { Issue } from "./types";

const issue: Issue = {
  number: 1,
  title: "Inspect the mill",
  description: "",
  status: "todo",
  type: "task",
  priority: "medium",
  labels: ["mill"],
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock.mockReset());
  // jsdom does not yet implement the native modal methods.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function showBoard(items = [issue]) {
  fetchMock.mockResolvedValueOnce(Response.json(items));
  render(<Board />);
  return userEvent.setup();
}

it("creates an issue with labels on an empty board", async () => {
  const user = showBoard([]);
  await screen.findByText("No issues yet. Create the first one.");
  await user.click(screen.getByRole("button", { name: "Create issue" }));
  const dialog = within(screen.getByRole("dialog"));
  await user.type(dialog.getByLabelText("Title"), issue.title);
  await user.type(dialog.getByLabelText("Labels"), "mill");
  fetchMock.mockResolvedValueOnce(Response.json(issue, { status: 201 }));
  await user.click(dialog.getByRole("button", { name: "Create issue" }));
  expect(fetchMock).toHaveBeenLastCalledWith(
    "/api/issues",
    expect.objectContaining({ method: "POST" }),
  );
  expect(JSON.parse(String(fetchMock.mock.lastCall?.[1]?.body))).toMatchObject({
    title: issue.title,
    labels: issue.labels,
  });
  expect(await screen.findByRole("button", { name: /Inspect the mill.*HOP-1/ })).toBeTruthy();
});

it("edits a title and moves a card using its status control", async () => {
  const user = showBoard();
  await user.click(await screen.findByText(issue.title));
  await user.type(screen.getByLabelText("Title"), " gate");
  await user.selectOptions(screen.getByLabelText("Status"), "done");
  const changed = { ...issue, title: "Inspect the mill gate", status: "done" };
  fetchMock.mockResolvedValueOnce(Response.json(changed));
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(fetchMock).toHaveBeenLastCalledWith(
    "/api/issues/1",
    expect.objectContaining({ method: "PATCH" }),
  );
  expect(JSON.parse(String(fetchMock.mock.lastCall?.[1]?.body))).toMatchObject({
    title: changed.title,
    status: "done",
  });
  expect(
    within(screen.getByRole("region", { name: /Done/ })).getByText(changed.title),
  ).toBeTruthy();
});

it("keeps draft text and associates a failed save with the invalid field", async () => {
  const user = showBoard();
  await user.click(await screen.findByText(issue.title));
  await user.clear(screen.getByLabelText("Title"));
  await user.type(screen.getByLabelText("Description"), "Keep this text");
  fetchMock.mockResolvedValueOnce(
    Response.json({ error: { field: "title", message: "Enter a title." } }, { status: 400 }),
  );
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(
    await screen.findByRole("textbox", { name: "Title", description: "Enter a title." }),
  ).toBeTruthy();
  expect(screen.getByDisplayValue("Keep this text")).toBeTruthy();
});

it("only deletes after confirmation", async () => {
  const user = showBoard();
  await user.click(await screen.findByText(issue.title));
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  const remove = screen.getByRole("button", { name: "Delete issue" });
  await user.click(remove);
  expect(confirm).toHaveBeenCalledOnce();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await user.click(remove);
  expect(fetchMock).toHaveBeenLastCalledWith(
    "/api/issues/1",
    expect.objectContaining({ method: "DELETE" }),
  );
  expect(await screen.findByText("No issues yet. Create the first one.")).toBeTruthy();
});

it("moves immediately, then restores the card and shows the server message on failure", async () => {
  showBoard();
  const card = await screen.findByRole("button", { name: /HOP-1/ });
  const done = screen.getByRole("region", { name: /Done/ });
  const pending = Promise.withResolvers<Response>();
  fetchMock.mockReturnValueOnce(pending.promise);
  fireEvent.dragStart(card, { dataTransfer: { setData: vi.fn() } });
  fireEvent.dragOver(done);
  fireEvent.drop(done);
  expect(within(done).getByText(issue.title)).toBeTruthy();
  expect(JSON.parse(String(fetchMock.mock.lastCall?.[1]?.body))).toEqual({ status: "done" });
  pending.resolve(
    Response.json({ error: { message: "Move failed. Try again." } }, { status: 500 }),
  );
  expect((await screen.findByRole("alert")).textContent).toBe("Move failed. Try again.");
  expect(within(screen.getByRole("region", { name: /To do/ })).getByText(issue.title)).toBeTruthy();
});

it("prevents duplicate saves and returns focus to the field that needs correction", async () => {
  const user = showBoard();
  await user.click(await screen.findByText(issue.title));
  const pending = Promise.withResolvers<Response>();
  fetchMock.mockReturnValueOnce(pending.promise);
  await user.dblClick(screen.getByRole("button", { name: "Save changes" }));
  expect(fetchMock).toHaveBeenCalledTimes(2);
  pending.resolve(
    Response.json({ error: { field: "labels", message: "Use fewer labels." } }, { status: 400 }),
  );
  await screen.findByRole("alert");
  expect(document.activeElement === screen.getByLabelText("Labels")).toBe(true);
});

it("lets keyboard users focus the scrolling columns on an empty board", async () => {
  const user = showBoard([]);
  await screen.findByText("No issues yet. Create the first one.");
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("region", { name: "Board columns" }));
});

it("sends only the changed status when editing an issue", async () => {
  const item = { ...issue, title: "Inspect\nthe mill" };
  const user = showBoard([item]);
  await user.click(await screen.findByRole("button", { name: /HOP-1/ }));
  await user.selectOptions(screen.getByLabelText("Status"), "done");
  fetchMock.mockResolvedValueOnce(Response.json({ ...item, status: "done" }));
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(JSON.parse(String(fetchMock.mock.lastCall?.[1]?.body))).toEqual({ status: "done" });
});

it("keeps the dialog text when the issue has changed elsewhere", async () => {
  const user = showBoard();
  await user.click(await screen.findByText(issue.title));
  await user.type(screen.getByLabelText("Description"), "Keep this text");
  const message = "This issue has changed. Copy your text, then reload the page.";
  fetchMock.mockResolvedValueOnce(Response.json({ error: { message } }, { status: 412 }));
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(new Headers(fetchMock.mock.lastCall?.[1]?.headers).get("If-Match")).toBe(
    `"${issue.updatedAt}"`,
  );
  expect((await screen.findByRole("alert")).textContent).toBe(message);
  expect(screen.getByRole("dialog")).toBeTruthy();
  expect(screen.getByDisplayValue("Keep this text")).toBeTruthy();
});

it("restores the card and unlocks the board when a move gets no answer in ten seconds", async () => {
  const controller = new AbortController();
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
  showBoard();
  const card = await screen.findByRole("button", { name: /HOP-1/ });
  const done = screen.getByRole("region", { name: /Done/ });
  fetchMock.mockImplementationOnce(
    (_input, init) =>
      new Promise((_resolve, reject) => {
        const signal = init?.signal;
        signal?.addEventListener("abort", () => reject(signal.reason));
      }),
  );
  fireEvent.dragStart(card, { dataTransfer: { setData: vi.fn() } });
  fireEvent.dragOver(done);
  fireEvent.drop(done);
  expect(timeout).toHaveBeenCalledWith(10_000);
  controller.abort(new DOMException("The operation timed out.", "TimeoutError"));
  expect((await screen.findByRole("alert")).textContent).toBe("Could not reach Hopper. Try again.");
  const todo = screen.getByRole("region", { name: /To do/ });
  expect(within(todo).getByText(issue.title)).toBeTruthy();
  expect(screen.getByRole("button", { name: /HOP-1/ }).matches(":disabled")).toBe(false);
  expect(screen.getByRole("button", { name: "Create issue" }).matches(":disabled")).toBe(false);
});

it("keeps the issue when deleting one that has changed elsewhere", async () => {
  const user = showBoard();
  await user.click(await screen.findByText(issue.title));
  vi.spyOn(window, "confirm").mockReturnValue(true);
  const message = "This issue has changed. Copy your text, then reload the page.";
  fetchMock.mockResolvedValueOnce(Response.json({ error: { message } }, { status: 412 }));
  await user.click(screen.getByRole("button", { name: "Delete issue" }));
  expect(new Headers(fetchMock.mock.lastCall?.[1]?.headers).get("If-Match")).toBe(
    `"${issue.updatedAt}"`,
  );
  expect((await screen.findByRole("alert")).textContent).toBe(message);
  expect(screen.getByRole("dialog")).toBeTruthy();
  expect(screen.getByRole("button", { name: /HOP-1/, hidden: true })).toBeTruthy();
});
