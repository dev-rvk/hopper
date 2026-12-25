import type { Preview } from "@storybook/react-vite";
import "../src/styles/globals.css";

export default {
  tags: ["autodocs"],
  parameters: {
    options: { storySort: { order: ["Foundations", "Components", "Primitives"] } },
  },
} satisfies Preview;
