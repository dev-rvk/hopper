import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { Button } from "../components/button";

const meta = {
  title: "Primitives/Button",
  component: Button,
  args: { children: "Create issue" },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: (
      <>
        <Plus data-icon="inline-start" />
        Create issue
      </>
    ),
  },
};
export const Secondary: Story = { args: { variant: "secondary", children: "Retry" } };
export const Outline: Story = { args: { variant: "outline", children: "Cancel" } };
export const Destructive: Story = { args: { variant: "destructive", children: "Delete issue" } };
export const Ghost: Story = { args: { variant: "ghost", children: "Cancel" } };
export const Link: Story = { args: { variant: "link", children: "Show details" } };
export const Disabled: Story = { args: { disabled: true } };
export const Icon: Story = {
  args: { size: "icon", "aria-label": "Create issue", children: <Plus data-icon="inline-start" /> },
};
