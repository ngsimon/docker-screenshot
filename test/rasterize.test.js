'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const {
  DEFAULT_WAIT_MS,
  buildRenderPlan,
  parseArguments,
  runScreenshot,
} = require('../rasterize');

test('buildRenderPlan creates a fixed-size clipped screenshot plan', () => {
  assert.deepEqual(buildRenderPlan('page.png', '800px*600px'), {
    kind: 'image',
    viewport: { width: 800, height: 600 },
    screenshotOptions: {
      path: 'page.png',
      clip: { x: 0, y: 0, width: 800, height: 600 },
    },
  });
});

test('buildRenderPlan creates a full-page width-only screenshot plan', () => {
  assert.deepEqual(buildRenderPlan('page.jpg', '1920px'), {
    kind: 'image',
    viewport: { width: 1920, height: 1440 },
    screenshotOptions: {
      path: 'page.jpg',
      fullPage: true,
    },
  });
});

test('buildRenderPlan preserves PDF custom paper dimensions', () => {
  assert.deepEqual(buildRenderPlan('page.pdf', '5in*7.5in'), {
    kind: 'pdf',
    viewport: { width: 600, height: 600 },
    pdfOptions: {
      path: 'page.pdf',
      printBackground: true,
      width: '5in',
      height: '7.5in',
      margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
    },
  });
});

test('buildRenderPlan preserves PDF named formats', () => {
  assert.deepEqual(buildRenderPlan('page.pdf', 'A4'), {
    kind: 'pdf',
    viewport: { width: 600, height: 600 },
    pdfOptions: {
      path: 'page.pdf',
      printBackground: true,
      format: 'A4',
      margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
    },
  });
});

test('parseArguments keeps the original positional CLI contract', () => {
  assert.deepEqual(
    parseArguments(['https://example.com', 'example.png', '1024px', '1000', '1.5']),
    {
      address: 'https://example.com',
      output: 'example.png',
      waitMs: 1000,
      zoom: 1.5,
      renderPlan: {
        kind: 'image',
        viewport: { width: 1024, height: 768 },
        screenshotOptions: {
          path: 'example.png',
          fullPage: true,
        },
      },
    },
  );
});

test('parseArguments falls back to PhantomJS-compatible wait and zoom defaults', () => {
  const parsed = parseArguments(['https://example.com', 'example.png', '1024px', 'not-a-number']);

  assert.equal(parsed.waitMs, DEFAULT_WAIT_MS);
  assert.equal(parsed.zoom, 1);
});

test('parseArguments rejects invalid arity with usage text', () => {
  assert.throws(
    () => parseArguments(['https://example.com', 'example.png']),
    /Usage: rasterize\.js URL filename/,
  );
});

test('runScreenshot drives Playwright for image output', async () => {
  const calls = [];
  const page = {
    async goto(url, options) {
      calls.push(['goto', url, options]);
    },
    async evaluate(callback, zoom) {
      calls.push(['evaluate', typeof callback, zoom]);
    },
    async screenshot(options) {
      calls.push(['screenshot', options]);
    },
  };
  const browser = {
    async newContext(options) {
      calls.push(['newContext', options]);
      return {
        async newPage() {
          calls.push(['newPage']);
          return page;
        },
      };
    },
    async close() {
      calls.push(['close']);
    },
  };
  const playwright = {
    chromium: {
      async launch() {
        calls.push(['launch']);
        return browser;
      },
    },
  };

  await runScreenshot(
    parseArguments(['https://example.com', 'example.png', '800px*600px', '50', '2']),
    playwright,
    async (ms) => calls.push(['delay', ms]),
  );

  assert.deepEqual(calls, [
    ['launch'],
    ['newContext', { viewport: { width: 800, height: 600 } }],
    ['newPage'],
    ['goto', 'https://example.com', { waitUntil: 'load' }],
    ['evaluate', 'function', 2],
    ['delay', 50],
    ['screenshot', { path: 'example.png', clip: { x: 0, y: 0, width: 800, height: 600 } }],
    ['close'],
  ]);
});

test('runScreenshot drives Playwright for PDF output', async () => {
  const calls = [];
  const page = {
    async goto(url, options) {
      calls.push(['goto', url, options]);
    },
    async emulateMedia(options) {
      calls.push(['emulateMedia', options]);
    },
    async pdf(options) {
      calls.push(['pdf', options]);
    },
  };
  const browser = {
    async newContext(options) {
      calls.push(['newContext', options]);
      return {
        async newPage() {
          calls.push(['newPage']);
          return page;
        },
      };
    },
    async close() {
      calls.push(['close']);
    },
  };
  const playwright = {
    chromium: {
      async launch() {
        calls.push(['launch']);
        return browser;
      },
    },
  };

  await runScreenshot(
    parseArguments(['https://example.com', 'example.pdf', 'A4', '25']),
    playwright,
    async (ms) => calls.push(['delay', ms]),
  );

  assert.deepEqual(calls, [
    ['launch'],
    ['newContext', { viewport: { width: 600, height: 600 } }],
    ['newPage'],
    ['goto', 'https://example.com', { waitUntil: 'load' }],
    ['delay', 25],
    ['emulateMedia', { media: 'screen' }],
    ['pdf', {
      path: 'example.pdf',
      printBackground: true,
      format: 'A4',
      margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
    }],
    ['close'],
  ]);
});
