import type { CreateIssue, ErrorResponse, Issue, IssueFields, UpdateIssue } from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly field?: keyof IssueFields,
    readonly status?: number,
  ) {
    super(message);
  }
}

export function requestError(error: unknown) {
  return error instanceof ApiError ? error : new ApiError("Could not reach Hopper. Try again.");
}

type UpdateOptions = { version?: string; signal?: AbortSignal };

async function request(
  path: string,
  method: string,
  fields?: UpdateIssue,
  { version, signal }: UpdateOptions = {},
) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (version) headers["If-Match"] = `"${version}"`;
  const response = await fetch(`/api/issues${path}`, {
    method,
    headers,
    body: JSON.stringify(fields),
    signal,
  });
  if (!response.ok) {
    const data: ErrorResponse | null = await response.json().catch(() => null);
    throw new ApiError(
      data?.error?.message || "Hopper could not complete the request. Try again.",
      data?.error?.field,
      response.status,
    );
  }
  return response;
}

export const api = {
  async list(): Promise<Issue[]> {
    return (await request("", "GET")).json();
  },
  async create(fields: CreateIssue): Promise<Issue> {
    return (await request("", "POST", fields)).json();
  },
  async update(number: number, fields: UpdateIssue, options?: UpdateOptions): Promise<Issue> {
    return (await request(`/${number}`, "PATCH", fields, options)).json();
  },
  async delete(number: number, version?: string) {
    try {
      await request(`/${number}`, "DELETE", undefined, { version });
    } catch (error) {
      // The issue is already gone, for example after a delete in another tab.
      if (!(error instanceof ApiError && error.status === 404)) throw error;
    }
  },
};
