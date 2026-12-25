import { PriorityIcon } from "../PriorityIcon/PriorityIcon";
import type { IssueCardProps } from "../props";
import { Tag } from "../Tag/Tag";
import { TypeIcon } from "../TypeIcon/TypeIcon";
import styles from "./IssueCard.module.css";

export function IssueCard({ issue, onOpen, onDragStart, onDragEnd, disabled }: IssueCardProps) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: Some browsers cannot start native drags from a button.
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className={styles.card}
      draggable={Boolean(onDragStart && !disabled)}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", `HOP-${issue.number}`);
        event.dataTransfer.effectAllowed = "move";
        onDragStart?.();
      }}
      onDragEnd={onDragEnd}
      onClick={disabled ? undefined : onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!disabled && !event.repeat) onOpen();
        }
      }}
    >
      <div>{issue.title}</div>
      {issue.labels.length > 0 && (
        <div className={styles.labels}>
          {issue.labels.map((label) => (
            <Tag key={label}>{label}</Tag>
          ))}
        </div>
      )}
      <div className={styles.footer}>
        <TypeIcon type={issue.type} />
        <span>HOP-{issue.number}</span>
        <PriorityIcon priority={issue.priority} />
      </div>
    </div>
  );
}
