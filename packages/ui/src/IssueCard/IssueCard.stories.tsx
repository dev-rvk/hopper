import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import type { IssueCardProps } from "../props";
import { IssueCard } from "./IssueCard";

const issue: IssueCardProps["issue"] = {
  number: 12,
  title: "Calibrate the grain scale",
  type: "task",
  priority: "medium",
  labels: ["maintenance", "mill"],
};

const meta = {
  title: "Components/Issue card",
  component: IssueCard,
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
  args: { issue, onOpen: fn(), onDragStart: fn() },
} satisfies Meta<typeof IssueCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const WithoutLabels: Story = { args: { issue: { ...issue, labels: [] } } };
export const LongTitle: Story = {
  args: {
    issue: {
      ...issue,
      title:
        "Compare the moisture readings for each intake with the previous delivery and report any differences to the mill operator before the next shift",
    },
  },
};
export const ManyLabels: Story = {
  args: {
    issue: {
      ...issue,
      labels: [
        "maintenance",
        "intake",
        "safety",
        "grain",
        "scale",
        "mill",
        "shift",
        "inspection",
        "report",
        "delivery",
      ],
    },
  },
};
