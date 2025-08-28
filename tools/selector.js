import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";

export const clickElement = tool({
    name: 'click_element',
    description: 'Clicks on a DOM element specified by a CSS selector with retry logic',
    parameters: z.object({
        selector: z.string().describe('CSS selector of the element to click'),
        retries: z.number().optional().default(3).describe('Number of retry attempts'),
        timeout: z.number().optional().default(5000).describe('Timeout in ms to wait for element'),
    }),
    async execute(input) {
        const maxRetries = input.retries ?? 3;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                console.log(`Click attempt ${attempt}/${maxRetries} on selector "${input.selector}"`);

                // Wait for the element to be available
                await page.waitForSelector(input.selector, { timeout: input.timeout });

                // Scroll into view first (safer)
                await page.$eval(input.selector, el => el.scrollIntoView({ block: "center" }));

                // Click the element
                await page.click(input.selector);

                console.log(`Successfully clicked element "${input.selector}"`);
                return `Successfully clicked element "${input.selector}"`;

            } catch (error) {
                console.error(`Click attempt ${attempt} failed:`, error);

                if (attempt === maxRetries) {
                    throw new Error(
                        `Failed to click element "${input.selector}" after ${maxRetries} attempts: ${error instanceof Error ? error.message : String(error)}`
                    );
                }

                // Small wait before retry
                await page.waitForTimeout(1000);
            }
        }
    },
});
