// tools/wait.js - Wait and timing tools
import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";

export const waitForTimeout = tool({
    name: 'wait_for_timeout',
    description: 'Wait for a specified amount of time',
    parameters: z.object({
        timeout: z.number().describe('Time to wait in milliseconds')
    }),
    async execute(input) {
        await page.waitForTimeout(input.timeout);
        return `Waited for ${input.timeout}ms`;
    }
});

export const waitForElement = tool({
    name: 'wait_for_element',
    description: 'Wait for an element to appear or disappear',
    parameters: z.object({
        selector: z.string().describe('CSS selector to wait for'),
        state: z.enum(['attached', 'detached', 'visible', 'hidden']).nullable().default('visible'),
        timeout: z.number().nullable().default(30000)
    }),
    async execute(input) {
        const state = input.state || 'visible';
        const timeout = input.timeout || 30000;
        
        try {
            const locator = page.locator(input.selector);
            await locator.waitFor({
                state,
                timeout
            });
            return `Element ${input.selector} is now ${state}`;
        } catch (error) {
            throw new Error(`Timeout waiting for element: ${error.message}`);
        }
    }
});