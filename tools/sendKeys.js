import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";

export const sendKeys = tool({
    name: 'send_keys',
    description: 'Types text at the current cursor position or focused element',
    parameters: z.object({
        text: z.string().describe('The text to type'),
        selector: z.string().nullable().optional().describe('Optional CSS selector to focus on before typing'),
    }),
    async execute(input) {
        if (input.selector) {
            await page.focus(input.selector);
        }
        await page.keyboard.type(input.text);
        console.log(`Typed: "${input.text}"${input.selector ? ` in element: ${input.selector}` : ''}`);
        return `Typed: "${input.text}"${input.selector ? ` in element: ${input.selector}` : ''}`;
    },
});