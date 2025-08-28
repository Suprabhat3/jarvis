# Jarvis: Website Automation Agent

Jarvis is a Node.js-based automation agent designed to interact with web pages using advanced browser automation tools. It leverages OpenAI's agent framework to reliably perform actions such as navigation, clicking, typing, and extracting page elements.

## Features
- **Open URLs**: Navigate to any web page using the `open_url` tool.
- **Click on Screen**: Click on specific screen coordinates with built-in retry logic for reliability.
- **Extract Page Elements**: Scan and extract structured details about forms, inputs, and buttons from the DOM as JSON.
- **Send Keys**: Type text into form fields with improved element focusing and CSS selector support.
- **Screenshot Verification**: Automatically takes screenshots after actions to verify success and analyze failures.
- **Robust Error Handling**: Retries failed actions, analyzes screenshots, and adapts strategies for reliable automation.

## How It Works
1. **Extract Page Elements**: Scans the current page to understand its structure.
2. **Identify Target Element**: Locates the precise element to interact with.
3. **Perform Action**: Executes the required action (click/type).
4. **Verify and Retry**: Takes a screenshot to verify success; if failed, analyzes and retries with a different approach.

## Project Structure
```
agent.js                # Main automation agent setup and runner
package.json            # Project dependencies and scripts
utils/
  browser.js            # Browser utility functions
  model.js              # Model configuration for OpenAI agent
tools/
  clickOnScreen.js      # Click automation tool
  extraction.js         # DOM extraction tool
  form.js               # Form handling tool
  interaction.js        # General interaction tool
  navigation.js         # Navigation tool
  openUrl.js            # URL opening tool
  selector.js           # CSS selector utility
  sendKeys.js           # Typing automation tool
  takeScreenshot.js     # Screenshot tool
  takeScreenshot2.js    # Alternative screenshot tool
  wait.js               # Wait/timeout utility
```

## Getting Started
1. **Install dependencies**:
   ```bash
   pnpm install
   ```
2. **Run the automation agent**:
   ```bash
   node agent.js
   ```

## Example Usage
The agent is configured to visit a signup page and fill out the form with demo credentials. You can modify the prompt in `agent.js` to automate other workflows.

## Customization
- Add or modify tools in the `tools/` directory to extend functionality.
- Update `agent.js` to change automation instructions or target different websites.

## Requirements
- Node.js (v18+ recommended)
- pnpm (or npm/yarn)


## Author
Suprabhat