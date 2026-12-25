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
