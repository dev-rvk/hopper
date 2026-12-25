import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "../components/input";
import { NativeSelect, NativeSelectOption } from "../components/native-select";
import { Textarea } from "../components/textarea";
import { Field } from "./Field";

const meta = {
  title: "Components/Field",
  component: Field,
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
  args: { label: "Title", children: <Input /> },
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Text: Story = {};
export const Hint: Story = { args: { label: "Labels", hint: "Separate labels with commas." } };
export const Disabled: Story = { args: { disabled: true } };
export const Invalid: Story = { args: { error: "Enter a title." } };
export const Multiline: Story = { args: { label: "Description", children: <Textarea rows={4} /> } };
export const Select: Story = {
  args: {
    label: "Priority",
    children: (
      <NativeSelect defaultValue="Medium">
        <NativeSelectOption>Low</NativeSelectOption>
        <NativeSelectOption>Medium</NativeSelectOption>
        <NativeSelectOption>High</NativeSelectOption>
      </NativeSelect>
    ),
  },
};
