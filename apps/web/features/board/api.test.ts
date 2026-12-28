import { afterEach, expect, it, vi } from "vitest";
import { ApiError, api } from "./api";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("keeps the server's validation message and field", async () => {
  const error = { message: "Enter a title.", field: "title" };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error }, { status: 400 })));
  await expect(api.create({ title: "" })).rejects.toMatchObject(error);
});

it("reports a readable error when the server does not return JSON", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html/>", { status: 500 })));
  await expect(api.list()).rejects.toBeInstanceOf(ApiError);
});

it("treats deleting a missing issue as success", async () => {
  const error = { message: "Issue not found. Refresh the board and try again." };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error }, { status: 404 })));
  await expect(api.delete(1)).resolves.toBeUndefined();
});

it("reports other failures when deleting an issue", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
  await expect(api.delete(1)).rejects.toBeInstanceOf(ApiError);
});

it("sends the version that was read when deleting an issue", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetchMock);
  await api.delete(1, "2026-01-01T00:00:00Z");
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/issues/1",
    expect.objectContaining({
      method: "DELETE",
      headers: expect.objectContaining({ "If-Match": '"2026-01-01T00:00:00Z"' }),
    }),
  );
});
