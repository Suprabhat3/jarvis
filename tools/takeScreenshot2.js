import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";
import { generateObject } from 'ai';
import { google } from "@ai-sdk/google";

export const takeScreenShot = tool({
    name: 'take_screenshot',
    description: 'Takes a screenshot and finds click coordinates for specified element',
    parameters: z.object({
        element: z.string().describe('Description of the element to locate'),
    }),
    async execute(input) {
        try {
            if (!page) {
                throw new Error('Browser page not initialized');
            }

            // // First try DOM-based detection for better accuracy
            // const domResult = await this.findElementWithDOM(input.element);
            // if (domResult) {
            //     console.log('Element found via DOM:', domResult);
            //     return domResult;
            // }

            // Fallback to AI vision
            const base64Image = await page.screenshot({
                encoding: 'base64',
                type: 'jpeg',
            });

            const { object } = await generateObject({
                model: google("gemini-2.0-flash-lite"),
                messages: [
                    {
                        role: "system",
                        content: `
                        You are a precise UI element locator analyzing a 1280x720 pixel screenshot.
                        
                        Your task:
                        1. Find EXACTLY the element: "${input.element}"
                        2. Return the CENTER coordinates of the clickable area
                        3. Coordinates must be integers within bounds: x (0-1280), y (0-720)
                        4. Target the center of buttons/links for optimal clicking
                        5. Be very careful not to confuse similar elements (Sign Up vs Sign In)
                        6. For navigation menus, look in the left sidebar
                        7. For forms, look in the main content area
                        
                        CRITICAL RULES:
                        - Return exact pixel coordinates where a mouse click should occur
                        - Double-check the element text matches exactly
                        - Ensure coordinates are in the center of the clickable area
                        - Verify the element is actually visible and clickable
                        
                        Response format: {"action": "click", "coordinates": {"x": integer, "y": integer}, "reason": "detailed explanation of element location and why these coordinates are correct"}
                        `
                    },
                    {
                        role: "user",
                        content: [
                            { 
                                type: "text", 
                                text: `Locate the CENTER coordinates for clicking: "${input.element}". Be extremely precise and return integer coordinates.` 
                            },
                            { type: "image", image: base64Image }
                        ]
                    }
                ],
                schema: z.object({
                    action: z.literal('click'),
                    coordinates: z.object({ 
                        x: z.number().int().min(0).max(1280), 
                        y: z.number().int().min(0).max(720) 
                    }),
                    reason: z.string().describe('Detailed explanation of element location and coordinate selection')
                })
            });

            const response = object;

            // Validate coordinates
            if (!response.coordinates || 
                typeof response.coordinates.x !== 'number' || 
                typeof response.coordinates.y !== 'number' ||
                response.coordinates.x < 0 || 
                response.coordinates.x > 1280 ||
                response.coordinates.y < 0 || 
                response.coordinates.y > 720) {
                throw new Error(`Invalid coordinates returned: x=${response.coordinates?.x}, y=${response.coordinates?.y}`);
            }

            // Add visual debugging marker if enabled
            if (process.env.DEBUG_COORDINATES === 'true') {
                await this.addDebugMarker(response.coordinates);
            }

            console.log('Element located via AI vision:', response);
            return response;

        } catch (error) {
            console.error('Screenshot tool error:', error);
            return {
                error: `Failed to locate element "${input.element}": ${error.message}`,
                element: input.element,
                suggestion: "Try being more specific with the element description or check if the element is visible on the page"
            };
        }
    },

    // DOM-based element detection for better accuracy
    async findElementWithDOM(elementDescription) {
        try {
            const elements = await page.evaluate((desc) => {
                const selectors = [
                    'button', 'a', 'input[type="submit"]', 'input[type="button"]',
                    '[role="button"]', '.btn', '.button', '[onclick]'
                ];
                
                const allElements = [];
                selectors.forEach(selector => {
                    const els = Array.from(document.querySelectorAll(selector));
                    allElements.push(...els);
                });

                return allElements.map(el => {
                    const rect = el.getBoundingClientRect();
                    const isVisible = rect.width > 0 && rect.height > 0 && 
                                    el.offsetParent !== null && 
                                    window.getComputedStyle(el).visibility !== 'hidden';
                    
                    return {
                        text: el.textContent?.trim() || el.value || el.alt || '',
                        type: el.tagName.toLowerCase(),
                        className: el.className,
                        id: el.id,
                        rect: {
                            left: Math.round(rect.left),
                            top: Math.round(rect.top),
                            width: Math.round(rect.width),
                            height: Math.round(rect.height),
                            centerX: Math.round(rect.left + rect.width / 2),
                            centerY: Math.round(rect.top + rect.height / 2)
                        },
                        visible: isVisible
                    };
                }).filter(el => el.visible && el.text);
            }, elementDescription);

            // Find best match
            const desc = elementDescription.toLowerCase();
            const candidates = elements.filter(el => {
                const text = el.text.toLowerCase();
                return text.includes(desc) || 
                       desc.includes(text) ||
                       (desc.includes('sign up') && text.includes('sign up')) ||
                       (desc.includes('signup') && text.includes('signup'));
            });

            if (candidates.length > 0) {
                // Sort by text similarity and take the best match
                const bestMatch = candidates.sort((a, b) => {
                    const aScore = this.calculateTextSimilarity(a.text.toLowerCase(), desc);
                    const bScore = this.calculateTextSimilarity(b.text.toLowerCase(), desc);
                    return bScore - aScore;
                })[0];

                return {
                    action: "click",
                    coordinates: {
                        x: bestMatch.rect.centerX,
                        y: bestMatch.rect.centerY
                    },
                    reason: `Found element via DOM: "${bestMatch.text}" at center coordinates`
                };
            }

            return null;
        } catch (error) {
            console.log('DOM detection failed:', error);
            return null;
        }
    },

    // Calculate text similarity score
    calculateTextSimilarity(text1, text2) {
        const words1 = text1.split(/\s+/);
        const words2 = text2.split(/\s+/);
        let matches = 0;
        
        words1.forEach(word1 => {
            if (words2.some(word2 => word1.includes(word2) || word2.includes(word1))) {
                matches++;
            }
        });
        
        return matches / Math.max(words1.length, words2.length);
    },

    // Add visual debugging marker
    async addDebugMarker(coordinates) {
        try {
            await page.evaluate((coords) => {
                // Remove existing markers
                const existingMarkers = document.querySelectorAll('.debug-click-marker');
                existingMarkers.forEach(marker => marker.remove());

                // Add new marker
                const marker = document.createElement('div');
                marker.className = 'debug-click-marker';
                marker.style.cssText = `
                    position: fixed;
                    left: ${coords.x - 5}px;
                    top: ${coords.y - 5}px;
                    width: 10px;
                    height: 10px;
                    background-color: red;
                    border: 2px solid white;
                    border-radius: 50%;
                    z-index: 999999;
                    pointer-events: none;
                `;
                document.body.appendChild(marker);

                // Add coordinates text
                const label = document.createElement('div');
                label.className = 'debug-click-marker';
                label.style.cssText = `
                    position: fixed;
                    left: ${coords.x + 10}px;
                    top: ${coords.y - 10}px;
                    background: rgba(0,0,0,0.8);
                    color: white;
                    padding: 2px 6px;
                    font-size: 12px;
                    border-radius: 3px;
                    z-index: 999999;
                    pointer-events: none;
                `;
                label.textContent = `(${coords.x}, ${coords.y})`;
                document.body.appendChild(label);
            }, coordinates);

            await page.waitForTimeout(2000); // Show marker for 2 seconds
        } catch (error) {
            console.log('Debug marker failed:', error);
        }
    }
});