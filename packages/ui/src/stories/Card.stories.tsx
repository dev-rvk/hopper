import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/card";

const meta = {
  title: "Primitives/Card",
  component: Card,
  render: (args) => (
    <Card {...args} className="max-w-xs">
      <CardHeader>
        <CardTitle>Inspect the mill</CardTitle>
        <CardDescription>Maintenance</CardDescription>
      </CardHeader>
      <CardContent>Check the hopper gate before the next shift.</CardContent>
      <CardFooter>
        <Badge variant="secondary">In progress</Badge>
      </CardFooter>
    </Card>
  ),
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };
