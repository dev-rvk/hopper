import type { Meta, StoryObj } from "@storybook/react-vite";
import { Inbox } from "lucide-react";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "../components/empty";

export default { title: "Primitives/Empty", component: Empty } satisfies Meta<typeof Empty>;
type Story = StoryObj<typeof Empty>;

export const Default: Story = {
  args: {
    children: (
      <EmptyHeader>
        <EmptyTitle>No issues yet.</EmptyTitle>
      </EmptyHeader>
    ),
  },
};
export const WithIcon: Story = {
  args: {
    children: (
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox />
        </EmptyMedia>
        <EmptyTitle>No issues yet. Create the first one.</EmptyTitle>
      </EmptyHeader>
    ),
  },
};
