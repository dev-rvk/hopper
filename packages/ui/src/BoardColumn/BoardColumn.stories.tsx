import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { IssueCard } from "../IssueCard/IssueCard";
import { BoardColumn } from "./BoardColumn";

const meta = {
  title: "Components/Board column",
  component: BoardColumn,
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
  args: { title: "In progress", count: 0 },
} satisfies Meta<typeof BoardColumn>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const DropTarget: Story = { args: { dropTarget: true } };
export const WithCard: Story = {
  args: {
    count: 1,
    children: (
      <IssueCard
        issue={{
          number: 4,
          title: "Repair the hopper gate",
          type: "bug",
          priority: "high",
          labels: ["intake"],
        }}
        onOpen={fn()}
      />
    ),
  },
};
