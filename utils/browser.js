import { chromium } from 'playwright';

async function initBrowser() {
    const browser = await chromium.launch({
        headless: false,
        chromiumSandbox: true,
        env: {},
        args: ['--disable-extensions', '--disable-file-system'],
    });

    return await browser.newPage();
}

export const page = await initBrowser();