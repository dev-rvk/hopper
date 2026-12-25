import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../Button/Button";
import { Dialog } from "./Dialog";

function Example({ title }: { title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      {open && (
        <Dialog title={title} onClose={() => setOpen(false)}>
          <p>Delete the issue permanently?</p>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </Dialog>
      )}
    </>
  );
}

export default {
  title: "Components/Dialog",
  component: Dialog,
  render: ({ title }) => <Example title={title} />,
} satisfies Meta<typeof Dialog>;

export const Confirmation: StoryObj<typeof Dialog> = {
  args: { title: "Delete issue" },
};
