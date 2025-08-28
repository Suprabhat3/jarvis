// tools/interaction.js - Interaction tools
import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";

export const clickOnScreen = tool({
    name: 'click_on_screen',
    description: 'Clicks on the screen at specified coordinates with retry logic',
    parameters: z.object({
        x: z.number().describe('x coordinate on the screen'),
        y: z.number().describe('y coordinate on the screen'),
        retries: z.number().nullable().default(3),
        button: z.enum(['left', 'right', 'middle']).nullable().default('left'),
        clickCount: z.number().nullable().default(1).describe('Number of clicks (1 for single, 2 for double)'),
        delay: z.number().nullable().default(0).describe('Delay between clicks in ms for multiple clicks')
    }),
    async execute(input) {
        const maxRetries = input.retries || 3;
        const button = input.button || 'left';
        const clickCount = input.clickCount || 1;
        const delay = input.delay || 0;
        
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
                await page.mouse.click(x, y, { 
                    button,
                    clickCount,
                    delay
                });
                await page.waitForTimeout(500);
                
                console.log(`Successfully clicked at coordinates (${x}, ${y})`);
                return `Successfully clicked at coordinates (${x}, ${y})`;
                
            } catch (error) {
                console.error(`Click attempt ${attempt} failed:`, error);
                
                if (attempt === maxRetries) {
                    throw new Error(`Failed to click after ${maxRetries} attempts: ${error.message}`);
                }
                
                await page.waitForTimeout(1000);
            }
        }
    }
});

export const type = tool({
    name: 'type',
    description: 'Types text into an input field using CSS selector',
    parameters: z.object({
        selector: z.string().describe('CSS selector for the input field'),
        text: z.string().describe('Text to type'),
        clear: z.boolean().nullable().default(true).describe('Clear field before typing'),
        delay: z.number().nullable().default(50).describe('Delay between keystrokes in ms'),
        timeout: z.number().nullable().default(5000)
    }),
    async execute(input) {
        const clear = input.clear ?? true;
        const delay = input.delay || 50;
        const timeout = input.timeout || 5000;
        
        try {
            const locator = page.locator(input.selector);
            
            if (clear) {
                await locator.clear({ timeout });
            }
            
            await locator.type(input.text, { 
                delay,
                timeout 
            });
            
            return `Successfully typed "${input.text}" into ${input.selector}`;
            
        } catch (error) {
            throw new Error(`Failed to type: ${error.message}`);
        }
    }
});