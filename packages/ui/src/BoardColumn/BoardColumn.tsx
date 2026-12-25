"use client";

import { useId } from "react";
import { Badge } from "../components/badge";
import type { BoardColumnProps } from "../props";

export function BoardColumn({
  title,
  count,
  children,
  dropTarget,
  onDragOver,
  onDragLeave,
  onDrop,
}: BoardColumnProps) {
  const id = useId();
  return (
    <section
      className="flex min-h-64 min-w-0 flex-col gap-3 rounded-3xl bg-muted p-3 data-[target=true]:inset-ring-2 data-[target=true]:inset-ring-primary"
      aria-labelledby={id}
      data-target={dropTarget}
      onDragOver={(event) => {
        if (onDrop) event.preventDefault();
        onDragOver?.();
      }}
      onDragLeave={(event) => {
        if (
          !(
            event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)
          )
        ) {
          onDragLeave?.();
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop?.();
      }}
    >
      <h2 id={id} className="flex items-center gap-2 px-1 py-1 text-sm font-semibold">
        {title}{" "}
        <Badge variant="outline" className="tabular-nums">
          {count}
        </Badge>
      </h2>
      {children}
    </section>
  );
}
