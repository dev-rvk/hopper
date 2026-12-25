import type { Meta, StoryObj } from "@storybook/react-vite";
import { PriorityIcon } from "./PriorityIcon";

export default { title: "Components/Priority icon", component: PriorityIcon } satisfies Meta<
  typeof PriorityIcon
>;
type Story = StoryObj<typeof PriorityIcon>;

export const Low: Story = { args: { priority: "low" } };
export const Medium: Story = { args: { priority: "medium" } };
export const High: Story = { args: { priority: "high" } };
