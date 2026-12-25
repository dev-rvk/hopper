import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "../components/textarea";

const meta = {
  title: "Primitives/Textarea",
  component: Textarea,
  args: { "aria-label": "Description" },
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = {
  args: { defaultValue: "Check the hopper gate before the next shift." },
};
export const Disabled: Story = { args: { disabled: true } };
export const Invalid: Story = { args: { "aria-invalid": true } };
