// tools/extraction.js - Data extraction tools
import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";

const extractPageElements = tool({
  name: "extract_page_elements",
  description:
    "Extracts structured information from the DOM, focusing on forms, inputs, and buttons relevant to the task.",
  parameters: z.object({
    focusArea: z
      .string()
      .nullable()
      .default("form")
      .describe(
        "Specific section of the page to inspect, e.g. 'form', 'inputs', 'buttons'"
      ),
  }),
  async execute({ focusArea = "form" }) {
    const extractedElements = await page.evaluate((focus) => {
      const collectedElements = [];

      const formElements = document.querySelectorAll("form");
      formElements.forEach((form, index) => {
        collectedElements.push({
          tag: "form",
          selector: `form:nth-child(${index + 1})`,
          id: form.id,
          className: form.className,
          action: form.action,
        });
      });

      const inputElements = document.querySelectorAll(
        "input, textarea, select"
      );
      inputElements.forEach((input) => {
        const selectorHints = [];
        if (input.id) selectorHints.push(`#${input.id}`);
        if (input.name) selectorHints.push(`[name="${input.name}"]`);
        if (input.type) selectorHints.push(`input[type="${input.type}"]`);
        if (input.placeholder)
          selectorHints.push(`[placeholder="${input.placeholder}"]`);

        collectedElements.push({
          tag: input.tagName.toLowerCase(),
          type: input.type,
          id: input.id,
          name: input.name,
          className: input.className,
          placeholder: input.placeholder,
          selectors: selectorHints,
          value: input.value,
          required: input.required,
          visible: input.offsetParent !== null,
        });
      });

      const buttonElements = document.querySelectorAll(
        'button, input[type="submit"], input[type="button"]'
      );
      buttonElements.forEach((button) => {
        const selectorHints = [];

        if (button.id) selectorHints.push(`#${button.id}`);
        if (button.className) {
          const classes = button.className.split(" ").filter(Boolean);
          if (classes.length > 0) selectorHints.push(`.${classes.join(".")}`);
        }
        if (button.type) selectorHints.push(`[type="${button.type}"]`);

        collectedElements.push({
          tag: button.tagName.toLowerCase(),
          type: button.type,
          id: button.id,
          className: button.className,
          textContent: button.textContent?.trim(),
          value: button.value,
          selectors: selectorHints,
          visible: button.offsetParent !== null,
        });
      });

      return collectedElements;
    }, focusArea || "form");

    return { elements: extractedElements };
  },
});

export default extractPageElements;
