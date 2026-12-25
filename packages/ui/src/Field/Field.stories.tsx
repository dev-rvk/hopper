import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "./Field";

const meta = {
  title: "Components/Field",
  component: Field,
  args: { label: "Title", children: <input /> },
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Text: Story = {};
export const Hint: Story = { args: { label: "Labels", hint: "Separate labels with commas." } };
export const Invalid: Story = { args: { error: "Enter a title." } };
export const Multiline: Story = { args: { label: "Description", children: <textarea rows={4} /> } };
export const Select: Story = {
  args: {
    label: "Priority",
    children: (
      <select defaultValue="Medium">
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>
    ),
  },
};
