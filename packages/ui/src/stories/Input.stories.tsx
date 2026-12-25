import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "../components/input";

const meta = {
  title: "Primitives/Input",
  component: Input,
  args: { "aria-label": "Title" },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "Inspect the mill" } };
export const Disabled: Story = { args: { disabled: true } };
export const Invalid: Story = { args: { "aria-invalid": true } };
