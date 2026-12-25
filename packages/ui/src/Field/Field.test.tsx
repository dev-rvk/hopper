import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Field } from "./Field";

it("associates the label, hint and error with its input", () => {
  render(
    <Field label="Title" hint="Use up to 200 characters." error="Enter a title.">
      <input />
    </Field>,
  );
  const input = screen.getByRole("textbox", {
    name: "Title",
    description: "Use up to 200 characters. Enter a title.",
  });
  expect(input.getAttribute("aria-invalid")).toBe("true");
});
