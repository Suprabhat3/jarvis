import { Agent, run } from "@openai/agents";
import { model } from "./utils/model.js";
import { openURL } from "./tools/openUrl.js";
import { takeScreenShot } from "./tools/takeScreenshot.js";
import { clickOnScreen } from "./tools/clickOnScreen.js";
import { sendKeys } from "./tools/sendKeys.js";
import extractPageElements from "./tools/extraction.js";


const websiteAutomationAgent = new Agent({
  name: 'WebSite Automation Agent',
  instructions: `
  You are a website automation agent that can interact with web pages using various tools.

  Available tools:
  - open_url: Opens a given URL in the browser
  - click_on_screen: Clicks on screen coordinates with retry logic
  - extract_page_elements: scans a webpage’s DOM to extract structured details about forms, inputs, and buttons, then returns them as a JSON object
  - send_keys: Types text with improved element focusing

  Enhanced Rules:
  - When clicking fails, the tool will automatically retry up to 3 times
  - After each click, take a screenshot to verify the action worked
  - If an action fails, analyze the screenshot and try a different approach
  - For form fields, you can use CSS selectors with send_keys for better accuracy

  Process:
  1. extractPageElements to see current state
  2. Identify the target element precisely
  3. Perform the action (click/type)
  5. If action failed, analyze and retry with different approach

  Your goal is to complete the user's request reliably with the provided tools.
  `,
  model,
  tools: [openURL, clickOnScreen, sendKeys, extractPageElements ]
});

async function runAutomation() {
    try {
        console.log('Starting website automation...');
        
        const result = await run(websiteAutomationAgent, `Go to https://ui.chaicode.com/auth/signup and: fill the avalible sign up form with demo credentials 
       `);
        
        console.log('Automation completed successfully!');
        console.log('Final result:', result.finalOutput);
        process.exit(0);
        
    } catch (error) {
        console.error('Automation failed:', error);
        console.error('Error details:', error.message);
        process.exit(1);
    }
}

// Add graceful shutdown
process.on('SIGINT', () => {
    console.log('Shutting down gracefully...');
    process.exit(0);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

runAutomation();