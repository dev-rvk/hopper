import type { TypeIconProps } from "../props";
import styles from "./TypeIcon.module.css";

const names = { task: "Task", bug: "Bug", story: "Story" };
const marks = {
  task: "M10.5 10l3 3 6-6",
  bug: "M15 5.5v5 M15 14v.2",
  story: "M12 14V6h6v8l-3-2z",
};

export function TypeIcon({ type }: TypeIconProps) {
  return (
    <svg
      className={styles[type]}
      width="24"
      height="20"
      viewBox="0 0 24 20"
      role="img"
      aria-label={names[type]}
    >
      <title>{names[type]}</title>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M1 6 6 1h15q2 0 2 2v14q0 2-2 2H6l-5-5z M7.5 10a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 1 1 3.5 0"
      />
      <path
        d={marks[type]}
        fill="none"
        stroke="var(--surface)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
