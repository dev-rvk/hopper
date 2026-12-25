"use client";

import { Badge } from "../components/badge";
import { Card, CardFooter, CardHeader, CardTitle } from "../components/card";
import { PriorityIcon } from "../PriorityIcon/PriorityIcon";
import type { IssueCardProps } from "../props";
import { TypeIcon } from "../TypeIcon/TypeIcon";

export function IssueCard({ issue, onOpen, onDragStart, onDragEnd, disabled }: IssueCardProps) {
  return (
    <Card
      size="sm"
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className="cursor-pointer gap-3 transition-shadow hover:ring-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:cursor-wait"
      draggable={Boolean(onDragStart && !disabled)}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", `HOP-${issue.number}`);
        event.dataTransfer.effectAllowed = "move";
        onDragStart?.();
      }}
      onDragEnd={onDragEnd}
      onClick={disabled ? undefined : (event) => onOpen(event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!disabled && !event.repeat) onOpen(event.currentTarget);
        }
      }}
    >
      <CardHeader>
        <CardTitle className="wrap-anywhere">{issue.title}</CardTitle>
        {issue.labels.length > 0 && (
          <div className="flex min-w-0 flex-wrap gap-1">
            {issue.labels.map((label) => (
              <Badge
                key={label}
                variant="secondary"
                className="h-auto max-w-full wrap-anywhere whitespace-normal"
              >
                {label}
              </Badge>
            ))}
          </div>
        )}
      </CardHeader>
      <CardFooter className="gap-1.5">
        <TypeIcon type={issue.type} />
        <span className="mr-auto text-xs font-medium text-chart-3 tabular-nums">
          HOP-{issue.number}
        </span>
        <PriorityIcon priority={issue.priority} />
      </CardFooter>
    </Card>
  );
}
