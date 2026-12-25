import type { ReactElement, ReactNode } from "react";

export type IssueType = "task" | "bug" | "story";
export type Priority = "low" | "medium" | "high";

export interface FieldProps {
  label: string;
  hint?: string;
  disabled?: boolean;
  error?: string;
  children: ReactElement;
}

export interface TypeIconProps {
  type: IssueType;
}

export interface PriorityIconProps {
  priority: Priority;
}

export interface IssueCardProps {
  issue: {
    number: number;
    title: string;
    type: IssueType;
    priority: Priority;
    labels: string[];
  };
  onOpen: (opener: HTMLDivElement) => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  disabled?: boolean;
}

export interface BoardColumnProps {
  title: string;
  count: number;
  children?: ReactNode;
  dropTarget?: boolean;
  onDragOver?: () => void;
  onDragLeave?: () => void;
  onDrop?: () => void;
}
