import { cloneElement, type HTMLAttributes, useId } from "react";
import type { FieldProps } from "../props";
import styles from "./Field.module.css";

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const control: HTMLAttributes<HTMLElement> = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": hint || error ? `${id}-help` : undefined,
  };

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, control)}
      {(hint || error) && (
        <div id={control["aria-describedby"]}>
          {hint}
          {error && <div role="alert">{error}</div>}
        </div>
      )}
    </div>
  );
}
