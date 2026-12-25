import type { Meta } from "@storybook/react-vite";
import { useId } from "react";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "../components/field";
import { Input } from "../components/input";

function Example({ disabled, invalid }: { disabled?: boolean; invalid?: boolean }) {
  const id = useId();
  return (
    <FieldGroup className="max-w-xs">
      <Field data-disabled={disabled} data-invalid={invalid}>
        <FieldLabel htmlFor={id}>Title</FieldLabel>
        <Input id={id} disabled={disabled} aria-invalid={invalid} aria-describedby={`${id}-help`} />
        {invalid ? (
          <FieldError id={`${id}-help`}>Enter a title.</FieldError>
        ) : (
          <FieldDescription id={`${id}-help`}>Use up to 200 characters.</FieldDescription>
        )}
      </Field>
    </FieldGroup>
  );
}

export default { title: "Primitives/Field", component: Field } satisfies Meta<typeof Field>;
export const Default = () => <Example />;
export const Disabled = () => <Example disabled />;
export const Invalid = () => <Example invalid />;
