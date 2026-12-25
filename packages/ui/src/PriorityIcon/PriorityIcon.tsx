import { ChevronDown, ChevronsUp, Equal } from "lucide-react";
import { cn } from "../lib/utils";
import type { PriorityIconProps } from "../props";

const priorities = {
  high: { icon: ChevronsUp, name: "High priority", colour: "text-bug" },
  medium: { icon: Equal, name: "Medium priority", colour: "text-chart-3" },
  low: { icon: ChevronDown, name: "Low priority", colour: "text-task" },
};

export function PriorityIcon({ priority }: PriorityIconProps) {
  const { icon: Icon, name, colour } = priorities[priority];
  return (
    <Icon className={cn("size-5", colour)} role="img" aria-label={name}>
      <title>{name}</title>
    </Icon>
  );
}
