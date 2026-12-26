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
