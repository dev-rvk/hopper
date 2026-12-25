import type { ButtonHTMLAttributes, ReactElement, ReactNode } from "react";

export type IssueType = "task" | "bug" | "story";
export type Priority = "low" | "medium" | "high";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
}

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: ReactElement;
}

export interface DialogProps {
  title: string;
  onClose: () => void;
  busy?: boolean;
  children: ReactNode;
}

export interface TagProps {
  children: string;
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
  onOpen: () => void;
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
