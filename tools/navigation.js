// tools/navigation.js - Navigation tools
import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";

export const openUrl = tool({
    name: 'open_url',
    description: 'Opens a URL in the browser with retry logic and wait conditions',
    parameters: z.object({
        url: z.string().describe('URL to navigate to'),
        waitUntil: z.enum(['load', 'domcontentloaded', 'networkidle', 'commit']).optional().default('load'),
        timeout: z.number().optional().default(30000).describe('Timeout in milliseconds'),
        retries: z.number().optional().default(3)
    }),
    async execute(input) {
        const maxRetries = input.retries || 3;
        
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                console.log(`Navigation attempt ${attempt}/${maxRetries} to ${input.url}`);
                
                await page.goto(input.url, {
                    waitUntil: input.waitUntil,
                    timeout: input.timeout
                });
                
                console.log(`Successfully navigated to ${input.url}`);
                return `Successfully opened ${input.url}`;
                
            } catch (error) {
                console.error(`Navigation attempt ${attempt} failed:`, error);
                
                if (attempt === maxRetries) {
                    throw new Error(`Failed to navigate after ${maxRetries} attempts: ${error.message}`);
                }
                
                await page.waitForTimeout(2000);
            }
        }
    }
});

export const goBack = tool({
    name: 'go_back',
    description: 'Navigate back in browser history',
    parameters: z.object({
        waitUntil: z.enum(['load', 'domcontentloaded', 'networkidle', 'commit']).optional().default('load'),
        timeout: z.number().optional().default(30000)
    }),
    async execute(input) {
        await page.goBack({ 
            waitUntil: input.waitUntil, 
            timeout: input.timeout 
        });
        return 'Navigated back';
    }
});

export const goForward = tool({
    name: 'go_forward',
    description: 'Navigate forward in browser history',
    parameters: z.object({
        waitUntil: z.enum(['load', 'domcontentloaded', 'networkidle', 'commit']).optional().default('load'),
        timeout: z.number().optional().default(30000)
    }),
    async execute(input) {
        await page.goForward({ 
            waitUntil: input.waitUntil, 
            timeout: input.timeout 
        });
        return 'Navigated forward';
    }
});

export const refresh = tool({
    name: 'refresh',
    description: 'Refresh the current page',
    parameters: z.object({
        waitUntil: z.enum(['load', 'domcontentloaded', 'networkidle', 'commit']).optional().default('load'),
        timeout: z.number().optional().default(30000)
    }),
    async execute(input) {
        await page.reload({ 
            waitUntil: input.waitUntil, 
            timeout: input.timeout 
        });
        return 'Page refreshed';
    }
});