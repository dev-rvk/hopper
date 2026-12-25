import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlert, Info } from "lucide-react";
import { Alert, AlertTitle } from "../components/alert";

const meta = {
  title: "Primitives/Alert",
  component: Alert,
} satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <Info />
        <AlertTitle>Issues are sorted by priority.</AlertTitle>
      </>
    ),
  },
};
export const Destructive: Story = {
  args: {
    variant: "destructive",
    children: (
      <>
        <CircleAlert />
        <AlertTitle>Could not reach Hopper. Try again.</AlertTitle>
      </>
    ),
  },
};
