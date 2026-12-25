import type { Meta, StoryObj } from "@storybook/react-vite";
import { NativeSelect, NativeSelectOption } from "../components/native-select";

const meta = {
  title: "Primitives/Native select",
  component: NativeSelect,
  args: {
    "aria-label": "Priority",
    defaultValue: "Medium",
    children: (
      <>
        <NativeSelectOption>Low</NativeSelectOption>
        <NativeSelectOption>Medium</NativeSelectOption>
        <NativeSelectOption>High</NativeSelectOption>
      </>
    ),
  },
} satisfies Meta<typeof NativeSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };
export const Disabled: Story = { args: { disabled: true } };
export const Invalid: Story = { args: { "aria-invalid": true } };
