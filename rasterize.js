'use strict';

const DEFAULT_WAIT_MS = 200;
const DEFAULT_VIEWPORT = Object.freeze({ width: 600, height: 600 });
const ZERO_MARGIN = Object.freeze({ top: '0px', right: '0px', bottom: '0px', left: '0px' });
const FORMAT_MARGIN = Object.freeze({ top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' });

function usage() {
  return [
    'Usage: rasterize.js URL filename paperwidth*paperheight|paperformat wait [zoom]',
    '  paper (pdf output) examples: "5in*7.5in", "10cm*20cm", "A4", "Letter"',
    '  image (png/jpg output) examples: "1920px" entire page, window width 1920px 1',
    '                                   "800px*600px" window, clipped to 800x600',
  ].join('\n');
}

function parseInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return parsed || fallback;
}

function parseZoom(value) {
  if (value === undefined) {
    return 1;
  }

  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function isPdfOutput(output) {
  return output.toLowerCase().endsWith('.pdf');
}

function buildRenderPlan(output, sizeSpec) {
  const viewport = { ...DEFAULT_VIEWPORT };

  if (isPdfOutput(output)) {
    const parts = sizeSpec.split('*');
    const pdfOptions = {
      path: output,
      printBackground: true,
    };

    if (parts.length === 2) {
      pdfOptions.width = parts[0];
      pdfOptions.height = parts[1];
      pdfOptions.margin = { ...ZERO_MARGIN };
    } else {
      pdfOptions.format = sizeSpec;
      pdfOptions.margin = { ...FORMAT_MARGIN };
    }

    return {
      kind: 'pdf',
      viewport,
      pdfOptions,
    };
  }

  const screenshotOptions = {
    path: output,
    fullPage: true,
  };

  if (sizeSpec.endsWith('px')) {
    const parts = sizeSpec.split('*');
    const width = Number.parseInt(parts[0], 10);

    if (parts.length === 2) {
      const height = Number.parseInt(parts[1], 10);
      viewport.width = width;
      viewport.height = height;
      delete screenshotOptions.fullPage;
      screenshotOptions.clip = { x: 0, y: 0, width, height };
    } else {
      viewport.width = width;
      viewport.height = Number.parseInt(width * 3 / 4, 10);
    }
  }

  return {
    kind: 'image',
    viewport,
    screenshotOptions,
  };
}

function parseArguments(args) {
  if (args.length < 4 || args.length > 5) {
    throw new Error(usage());
  }

  const [address, output, sizeSpec, wait, zoom] = args;
  return {
    address,
    output,
    waitMs: parseInteger(wait, DEFAULT_WAIT_MS),
    zoom: parseZoom(zoom),
    renderPlan: buildRenderPlan(output, sizeSpec),
  };
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, ms));
  });
}

async function applyZoom(page, zoom) {
  if (zoom === 1) {
    return;
  }

  await page.evaluate((factor) => {
    document.documentElement.style.zoom = String(factor);
  }, zoom);
}

async function runScreenshot(options, playwright, wait = delay) {
  const runtime = playwright || require('playwright');
  const browser = await runtime.chromium.launch();

  try {
    const context = await browser.newContext({ viewport: options.renderPlan.viewport });
    const page = await context.newPage();

    await page.goto(options.address, { waitUntil: 'load' });
    await applyZoom(page, options.zoom);
    await wait(options.waitMs);

    if (options.renderPlan.kind === 'pdf') {
      await page.emulateMedia({ media: 'screen' });
      await page.pdf(options.renderPlan.pdfOptions);
    } else {
      await page.screenshot(options.renderPlan.screenshotOptions);
    }
  } finally {
    await browser.close();
  }
}

async function main(argv = process.argv.slice(2)) {
  let options;

  try {
    options = parseArguments(argv);
  } catch (error) {
    console.log(error.message);
    process.exitCode = 1;
    return;
  }

  console.log(`Wait: ${options.waitMs} ms`);
  if (argv.length > 4) {
    console.log('zoomFactor:', argv[4]);
  }

  try {
    await runScreenshot(options);
  } catch (error) {
    console.error('Unable to load the address!');
    console.error(error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  DEFAULT_VIEWPORT,
  DEFAULT_WAIT_MS,
  applyZoom,
  buildRenderPlan,
  main,
  parseArguments,
  runScreenshot,
  usage,
};
