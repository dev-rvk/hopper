import type { PriorityIconProps } from "../props";
import styles from "./PriorityIcon.module.css";

const names = { high: "High priority", medium: "Medium priority", low: "Low priority" };
const marks = {
  high: "M4 10l6-5 6 5 M4 15l6-5 6 5",
  medium: "M4 8h12 M4 12h12",
  low: "M4 7l6 5 6-5",
};

export function PriorityIcon({ priority }: PriorityIconProps) {
  return (
    <svg
      className={styles[priority]}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      role="img"
      aria-label={names[priority]}
    >
      <title>{names[priority]}</title>
      <path
        d={marks[priority]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
