import { useId } from "react";
import type { BoardColumnProps } from "../props";
import styles from "./BoardColumn.module.css";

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
      className={styles.column}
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
      <h2 id={id}>
        {title} <span>{count}</span>
      </h2>
      {children}
    </section>
  );
}
