import { Bookmark, Bug, Check } from "lucide-react";
import { cn } from "../lib/utils";
import type { TypeIconProps } from "../props";

const types = {
  task: { icon: Check, name: "Task", colour: "bg-task" },
  bug: { icon: Bug, name: "Bug", colour: "bg-bug" },
  story: { icon: Bookmark, name: "Story", colour: "bg-story" },
};

export function TypeIcon({ type }: TypeIconProps) {
  const { icon: Icon, name, colour } = types[type];
  return (
    <Icon
      className={cn("size-5 rounded-sm p-0.5 text-background", colour)}
      role="img"
      aria-label={name}
    >
      <title>{name}</title>
    </Icon>
  );
}
