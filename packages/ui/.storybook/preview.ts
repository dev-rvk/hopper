import type { Preview } from "@storybook/react-vite";
import "../src/tokens.css";

export default {
  tags: ["autodocs"],
  parameters: {
    options: { storySort: { order: ["Foundations", "Components"] } },
  },
} satisfies Preview;
