import { cn } from "./lib/utils";

export default { title: "Foundations/Tokens" };

const colours = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "border",
  "input",
  "ring",
  "task",
  "bug",
  "story",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
];

export function Colours() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {colours.map((name) => (
        <li key={name} className="flex items-center gap-3 text-sm">
          <span
            className="size-8 shrink-0 rounded-md border"
            style={{ backgroundColor: `var(--${name})` }}
          />
          {name}
        </li>
      ))}
    </ul>
  );
}

const sizes = [
  "text-xs",
  "text-sm",
  "text-base",
  "text-lg",
  "text-xl",
  "text-2xl",
  "text-3xl",
  "text-4xl",
];

export function Typography() {
  return (
    <ul className="flex flex-col gap-4">
      {sizes.map((size) => (
        <li key={size} className="flex items-baseline gap-3">
          <span className="w-20 shrink-0 text-sm text-chart-3">{size}</span>
          <span className={size}>Hopper issue board</span>
        </li>
      ))}
    </ul>
  );
}

const radii = [
  "rounded-sm",
  "rounded-md",
  "rounded-lg",
  "rounded-xl",
  "rounded-2xl",
  "rounded-3xl",
  "rounded-4xl",
];

export function Radii() {
  return (
    <ul className="flex flex-wrap gap-6">
      {radii.map((radius) => (
        <li key={radius} className="flex flex-col items-center gap-2 text-sm">
          <div className={cn("size-20 bg-primary", radius)} />
          {radius}
        </li>
      ))}
    </ul>
  );
}

const spacing = [1, 2, 3, 4, 5, 6, 8];

export function Spacing() {
  return (
    <ul className="flex flex-col gap-3">
      {spacing.map((step) => (
        <li key={step} className="flex items-center gap-3 text-sm">
          <span className="w-16">gap-{step}</span>
          <span className="h-5 bg-primary" style={{ width: `calc(var(--spacing) * ${step})` }} />
        </li>
      ))}
    </ul>
  );
}
