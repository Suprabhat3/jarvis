import { tool } from '@openai/agents';
import { page } from '../utils/browser.js';
import z from 'zod';

export const openURL = tool({
    name: 'open_url',
    description: 'Opens a given URL in the browser',
    parameters: z.object({
        url: z.string().describe('The URL to open'),
    }),
    async execute(input) {
        await page.goto(input.url, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle');
        await page.setViewportSize({ width: 1920, height: 1080 });
        await page.waitForTimeout(1000);
        console.log(`Opened ${input.url}`);
        return `Opened ${input.url}`;
    },
});