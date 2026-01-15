#!/usr/bin/env node

const { chromium } = require('playwright');

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length < 4 || args.length > 5) {
    console.log('Usage: screenshot.js URL filename paperwidth*paperheight|paperformat wait [zoom]');
    console.log('  paper (pdf output) examples: "5in*7.5in", "10cm*20cm", "A4", "Letter"');
    console.log('  image (png/jpg output) examples: "1920px" entire page, window width 1920px');
    console.log('                                   "800px*600px" window, clipped to 800x600');
    console.log('  wait: time to wait in milliseconds before taking screenshot');
    console.log('  zoom: optional zoom factor (e.g., 1, 2, 0.5)');
    process.exit(1);
}

const address = args[0];
const output = args[1];
const sizeArg = args[2];
const wait = parseInt(args[3]) || 200;
const zoomFactor = args[4] ? parseFloat(args[4]) : 1;

console.log('URL:', address);
console.log('Output:', output);
console.log('Size:', sizeArg);
console.log('Wait:', wait, 'ms');
console.log('Zoom:', zoomFactor);

(async () => {
    const browser = await chromium.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const context = await browser.newContext({
        deviceScaleFactor: zoomFactor
    });

    const page = await context.newPage();

    // Set viewport size
    let viewportWidth = 1920;
    let viewportHeight = 1080;
    let clipRect = null;

    if (sizeArg.endsWith('px')) {
        const size = sizeArg.split('*');
        if (size.length === 2) {
            // Fixed viewport and clip: "800px*600px"
            viewportWidth = parseInt(size[0], 10);
            viewportHeight = parseInt(size[1], 10);
            clipRect = { x: 0, y: 0, width: viewportWidth, height: viewportHeight };
        } else {
            // Full page with specified width: "1920px"
            viewportWidth = parseInt(size[0], 10);
            viewportHeight = Math.floor(viewportWidth * 3 / 4);
        }
    }

    await page.setViewportSize({ width: viewportWidth, height: viewportHeight });

    try {
        // Navigate to the URL
        await page.goto(address, {
            waitUntil: 'networkidle',
            timeout: 30000
        });

        // Wait the specified time
        await page.waitForTimeout(wait);

        // Take screenshot or generate PDF
        if (output.toLowerCase().endsWith('.pdf')) {
            // PDF generation
            const pdfOptions = { path: output };

            // Parse paper size
            if (sizeArg.includes('*')) {
                const [width, height] = sizeArg.split('*');
                pdfOptions.width = width;
                pdfOptions.height = height;
                pdfOptions.margin = { top: 0, right: 0, bottom: 0, left: 0 };
            } else {
                // Standard format (A4, Letter, etc.)
                pdfOptions.format = sizeArg;
                pdfOptions.margin = { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' };
            }

            await page.pdf(pdfOptions);
            console.log('PDF saved to:', output);
        } else {
            // Screenshot (PNG/JPG)
            const screenshotOptions = { path: output };

            if (clipRect) {
                // Clipped screenshot
                screenshotOptions.clip = clipRect;
            } else {
                // Full page screenshot
                screenshotOptions.fullPage = true;
            }

            await page.screenshot(screenshotOptions);
            console.log('Screenshot saved to:', output);
        }

        await browser.close();
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        await browser.close();
        process.exit(1);
    }
})();
