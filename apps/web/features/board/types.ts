import type { IssueType, Priority } from "@hopper/ui";

export type Status = "todo" | "in-progress" | "in-review" | "done";

export interface IssueFields {
  title: string;
  description: string;
  type: IssueType;
  status: Status;
  priority: Priority;
  labels: string[];
}

export interface Issue extends IssueFields {
  number: number;
  createdAt: string;
  updatedAt: string;
}

export type CreateIssue = Pick<IssueFields, "title"> & Partial<IssueFields>;
export type UpdateIssue = Partial<IssueFields>;

export interface ErrorResponse {
  error: { message: string; field?: keyof IssueFields };
}
