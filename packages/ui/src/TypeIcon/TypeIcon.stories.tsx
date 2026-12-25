import type { Meta, StoryObj } from "@storybook/react-vite";
import { TypeIcon } from "./TypeIcon";

export default { title: "Components/Type icon", component: TypeIcon } satisfies Meta<
  typeof TypeIcon
>;
type Story = StoryObj<typeof TypeIcon>;

export const Task: Story = { args: { type: "task" } };
export const Bug: Story = { args: { type: "bug" } };
export const StoryIssue: Story = { name: "Story", args: { type: "story" } };
