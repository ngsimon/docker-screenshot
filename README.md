A Playwright-based Docker container for rendering screenshots and PDFs from a URL.

The command-line interface remains compatible with the original PhantomJS-based image:

```sh
docker run --rm -v "$PWD:/srv" lifenz/docker-screenshot https://google.com test.png 1920px 2000 1
```

Arguments:

```text
URL output paperwidth*paperheight|paperformat wait [zoom]
```

- `output`: file name to save under `/srv`, usually from a bind mount.
- `paperwidth*paperheight|paperformat`: image size or PDF paper size.
- `wait`: time to wait after page load, in milliseconds.
- `zoom`: optional page zoom factor.

Image examples:

```sh
docker run --rm -v "$PWD:/srv" screenshot https://google.com full.png 1920px 2000 1
docker run --rm -v "$PWD:/srv" screenshot https://google.com clipped.png '800px*600px' 2000 1
```

PDF examples:

```sh
docker run --rm -v "$PWD:/srv" screenshot https://google.com page.pdf A4 2000
docker run --rm -v "$PWD:/srv" screenshot https://google.com custom.pdf '5in*7.5in' 2000
```

## Local Build

```sh
docker build -t screenshot .
```

## Local Usage

The container writes screenshots to `/srv`, so bind mount the directory where you want output files created:

```sh
docker run --rm -v "$PWD:/srv" screenshot https://google.com test.png 1920px 2000 1
```

## Development

Install dependencies and run the unit tests:

```sh
npm install
npm test
```

The Docker image is based on the official Playwright Noble image and pins the Playwright package to the matching version.
