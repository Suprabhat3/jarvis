import { tool } from "@openai/agents";
import z from "zod";
import { page } from "../utils/browser.js";
import Groq from "groq-sdk";

const groq = new Groq();

export const takeScreenShot = tool({
    name: 'take_screenshot',
    description: 'Takes a screenshot and finds coordinates for specified element and describes what it sees',
    parameters: z.object({
        element: z.string().describe('Description of the element to locate'),
    }),
    async execute(input) {
        try {
            const screenshot = await page.screenshot({ fullPage: true });
            const base64Image = screenshot.toString('base64');
            const chatCompletion = await groq.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are an AI that takes a screenshot of a web page and finds the coordinates of a specified element. 
                        The element is described as: ${input.element}. 
                        The screenshot is provided as a base64 encoded string.
                        The coordinates should be the center of the clickable area.
                        When ask for if element is clicked or not then return {"clicked": true} 
                        Respond with the coordinates of the element in the format: {"x": number, "y": number, "clicked": boolean, "reason": "reason for clicking"}
                        Also, describe what you see in the screenshot, including the layout, any visible text, and the location of the element.`
                    },
                    {
                        role: "user",
                        content: [
                            {
                                type: "image_url",
                                image_url: {
                                    "url": `data:image/png;base64,${base64Image}`
                                }
                            }
                        ]
                    }
                ],
                model: 'meta-llama/llama-4-maverick-17b-128e-instruct', // or 'meta-llama/llama-4-maverick-17b-128e-instruct'
            })
            
            const text = chatCompletion.choices[0].message.content;
            console.log('take_screenshot', text);
            return text
        } catch (error) {
            console.error("Screenshot failed:", error);
            return `Error taking screenshot: ${error.message}`;
        }
    }
});
