import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "../components/separator";

export default { title: "Primitives/Separator", component: Separator } satisfies Meta<
  typeof Separator
>;
type Story = StoryObj<typeof Separator>;

export const Horizontal: Story = {};
export const Vertical: Story = {
  args: { orientation: "vertical" },
  decorators: [
    (Story) => (
      <div className="flex h-8 gap-3 items-center">
        HOP-1
        <Story />
        In review
      </div>
    ),
  ],
};
