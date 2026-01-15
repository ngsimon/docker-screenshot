A web screenshot container using [Playwright](https://playwright.dev/) with Chromium.

Originally based on a [PhantomJS container](https://github.com/ubermuda/docker-phantomjs), now modernized with Playwright for better performance and modern web standards support.

## Features

- Modern Chromium browser via Playwright
- Support for screenshots (PNG/JPG) and PDF generation
- Configurable viewport sizes and zoom levels
- Full page or clipped screenshots
- Custom wait times for dynamic content

## Quick Start

Run the following command:

    $ docker run --rm -v $PWD:/srv your-username/docker-screenshot https://google.com test.png 1920px 2000 1

Arguments:
- `https://google.com` - URL to capture
- `test.png` - output filename (supports .png, .jpg, .pdf)
- `1920px` - viewport width (or format for PDF)
- `2000` - time to wait in milliseconds before capture
- `1` - zoom factor (optional)

## Local Build

    $ git clone git@github.com:ngsimon/docker-screenshot.git
    $ cd docker-screenshot
    $ docker build -t screenshot .

## Usage Examples

### Full Page Screenshot

Capture entire page with 1920px width:

    $ docker run --rm -v $PWD:/srv screenshot https://example.com screenshot.png 1920px 2000

### Clipped Screenshot

Capture fixed 800x600 viewport:

    $ docker run --rm -v $PWD:/srv screenshot https://example.com screenshot.png 800px*600px 2000

### With Zoom Factor

Capture with 2x zoom (higher resolution):

    $ docker run --rm -v $PWD:/srv screenshot https://example.com screenshot.png 1920px 2000 2

### Generate PDF

Generate A4 PDF:

    $ docker run --rm -v $PWD:/srv screenshot https://example.com document.pdf A4 2000

Custom PDF size (5 inches by 7.5 inches):

    $ docker run --rm -v $PWD:/srv screenshot https://example.com document.pdf 5in*7.5in 2000

## Command Arguments

1. **URL** (required) - The web page to capture
2. **Filename** (required) - Output file (.png, .jpg, or .pdf)
3. **Size** (required):
   - For images: `1920px` (full page) or `800px*600px` (clipped)
   - For PDFs: `A4`, `Letter`, or custom like `5in*7.5in`
4. **Wait** (required) - Milliseconds to wait before capture (e.g., 2000 for 2 seconds)
5. **Zoom** (optional) - Zoom factor, defaults to 1 (e.g., 2 for 2x, 0.5 for 0.5x)

## Technical Details

- Base: Node.js 20 on Debian Bookworm
- Browser: Chromium (latest via Playwright)
- Output directory: `/srv` (bind mount your desired output directory here)

## Migration from PhantomJS

This project was migrated from PhantomJS to Playwright. The command-line interface remains compatible, but you now benefit from:

- Active maintenance and security updates
- Support for modern JavaScript and web standards
- Better performance and reliability
- Up-to-date Chromium rendering engine

## Credits

Based on the original project: https://github.com/ubermuda/docker-screenshot
Modified sources: https://github.com/ngsimon/docker-screenshot
