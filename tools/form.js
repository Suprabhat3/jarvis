// tools/form.js - Form interaction tools
import { tool } from "@openai/agents";
import { page } from "../utils/browser.js";
import z from "zod";

export const fillForm = tool({
    name: 'fill_form',
    description: 'Fill multiple form fields at once',
    parameters: z.object({
        fields: z.array(z.object({
            selector: z.string(),
            value: z.string(),
            type: z.enum(['text', 'select', 'checkbox', 'radio', 'file']).optional().default('text')
        })).describe('Array of form fields to fill')
    }),
    async execute(input) {
        const results = [];
        
        for (const field of input.fields) {
            try {
                const locator = page.locator(field.selector);
                
                switch (field.type) {
                    case 'text':
                        await locator.fill(field.value);
                        break;
                        
                    case 'select':
                        await locator.selectOption(field.value);
                        break;
                        
                    case 'checkbox':
                    case 'radio':
                        const shouldCheck = field.value.toLowerCase() === 'true';
                        await locator.setChecked(shouldCheck);
                        break;
                        
                    case 'file':
                        await locator.setInputFiles(field.value);
                        break;
                }
                
                results.push(`Successfully filled ${field.selector}`);
            } catch (error) {
                results.push(`Failed to fill ${field.selector}: ${error.message}`);
            }
        }
        
        return { results, success: results.length };
    }
});

export const selectOption = tool({
    name: 'select_option',
    description: 'Select option from dropdown',
    parameters: z.object({
        selector: z.string().describe('CSS selector for select element'),
        value: z.string().optional().describe('Option value to select'),
        label: z.string().optional().describe('Option label to select'),
        index: z.number().optional().describe('Option index to select'),
        timeout: z.number().optional().default(5000)
    }),
    async execute(input) {
        try {
            const locator = page.locator(input.selector);
            
            let option;
            if (input.value !== undefined) option = { value: input.value };
            else if (input.label !== undefined) option = { label: input.label };
            else if (input.index !== undefined) option = { index: input.index };
            else throw new Error('Must specify value, label, or index');
            
            await locator.selectOption(option, { timeout: input.timeout });
            return `Successfully selected option in ${input.selector}`;
        } catch (error) {
            throw new Error(`Failed to select option: ${error.message}`);
        }
    }
});

export const uploadFile = tool({
    name: 'upload_file',
    description: 'Upload file to file input',
    parameters: z.object({
        selector: z.string().describe('CSS selector for file input'),
        filePath: z.union([z.string(), z.array(z.string())]).describe('File path(s) to upload'),
        timeout: z.number().optional().default(5000)
    }),
    async execute(input) {
        try {
            const locator = page.locator(input.selector);
            await locator.setInputFiles(input.filePath, { timeout: input.timeout });
            
            const files = Array.isArray(input.filePath) ? input.filePath : [input.filePath];
            return `Successfully uploaded ${files.length} file(s) to ${input.selector}`;
        } catch (error) {
            throw new Error(`Failed to upload file: ${error.message}`);
        }
    }
});