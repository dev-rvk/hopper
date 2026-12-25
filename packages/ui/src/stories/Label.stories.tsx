import type { Meta } from "@storybook/react-vite";
import { useId } from "react";
import { Field, FieldGroup } from "../components/field";
import { Input } from "../components/input";
import { Label } from "../components/label";

export default { title: "Primitives/Label", component: Label } satisfies Meta<typeof Label>;

function Example({ disabled }: { disabled?: boolean }) {
  const id = useId();
  return (
    <FieldGroup className="max-w-xs">
      <Field data-disabled={disabled}>
        <Label htmlFor={id}>Title</Label>
        <Input disabled={disabled} id={id} />
      </Field>
    </FieldGroup>
  );
}

export const Default = () => <Example />;
export const Disabled = () => <Example disabled />;
