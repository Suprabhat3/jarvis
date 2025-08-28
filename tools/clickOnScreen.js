import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";

export const clickOnScreen = tool({
    name: 'click_on_screen',
    description: 'Clicks on the screen with specified coordinates with retry logic',
    parameters: z.object({
        x: z.number().describe('x axis on the screen where we need to click'),
        y: z.number().describe('Y axis on the screen where we need to click'),
        retries: z.number().optional().default(3).describe('Number of retry attempts'),
    }),
    async execute(input) {
        const maxRetries = input.retries || 3;
        
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                console.log(`Click attempt ${attempt}/${maxRetries} at coordinates (${input.x}, ${input.y})`);
                
                // Ensure coordinates are within bounds
                const x = Math.max(0, Math.min(1920, Math.round(input.x)));
                const y = Math.max(0, Math.min(1080, Math.round(input.y)));
                
                if (x !== input.x || y !== input.y) {
                    console.log(`Adjusted coordinates from (${input.x}, ${input.y}) to (${x}, ${y})`);
                }

                // Move mouse to position first (more human-like)
                await page.mouse.move(x, y);
                await page.waitForTimeout(100);
                
                // Click
                await page.mouse.click(x, y);
                await page.waitForTimeout(500); // Wait for any animations/transitions
                
                console.log(`Successfully clicked at coordinates (${x}, ${y})`);
                return `Successfully clicked at coordinates (${x}, ${y})`;
                
            } catch (error) {
                console.error(`Click attempt ${attempt} failed:`, error);
                
                if (attempt === maxRetries) {
                    throw new Error(`Failed to click after ${maxRetries} attempts: ${error.message}`);
                }
                
                // Wait before retry
                await page.waitForTimeout(1000);
            }
        }
    },
});