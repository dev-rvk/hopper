"use client";

import { cloneElement, type HTMLAttributes, useId } from "react";
import { FieldDescription, FieldError, FieldLabel, Field as FormField } from "../components/field";
import type { FieldProps } from "../props";

export function Field({ label, hint, error, disabled, children }: FieldProps) {
  const id = useId();
  const control: HTMLAttributes<HTMLElement> = {
    id,
    ...(disabled && { disabled }),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": hint || error ? `${id}-help` : undefined,
  };

  return (
    <FormField className="min-w-0 gap-2" data-invalid={Boolean(error)} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {cloneElement(children, control)}
      {(hint || error) && (
        <div id={control["aria-describedby"]} className="flex flex-col gap-1">
          {hint && <FieldDescription>{hint}</FieldDescription>}
          {error && <FieldError>{error}</FieldError>}
        </div>
      )}
    </FormField>
  );
}
