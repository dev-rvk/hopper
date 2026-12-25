import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "./Tag";

export default { title: "Components/Tag", component: Tag } satisfies Meta<typeof Tag>;

export const Default: StoryObj<typeof Tag> = { args: { children: "maintenance" } };
