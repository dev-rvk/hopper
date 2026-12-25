import type { TagProps } from "../props";
import styles from "./Tag.module.css";

export function Tag({ children }: TagProps) {
  return <span className={styles.tag}>{children}</span>;
}
