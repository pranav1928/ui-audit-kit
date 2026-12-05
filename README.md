# UI Audit Kit

An early-stage, MIT-licensed Playwright toolkit for finding responsive layout defects in web applications.

## Quick start

Requires Node.js 22 or newer.

```sh
git clone https://github.com/pranav1928/ui-audit-kit.git
cd ui-audit-kit
npm install
npx playwright install chromium
npm run audit -- https://example.com
```

Audit only websites you own or have permission to test. The CLI opens the page and checks widths of 375, 768 and 1440 pixels. Findings are saved to `audit-report.json`. Exit code 1 indicates findings or an execution failure; 2 indicates a missing URL.

## Current checks

- Horizontal page overflow
- Interactive controls outside the viewport
- Small interactive target candidates at mobile widths

These are heuristic checks, not a WCAG compliance certification. Intentional offscreen elements may trigger false positives. The tool does not currently interact with menus, authenticate, scan multiple pages, or audit date picker behavior.

## Development

```sh
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md). Automated browser tests are configured in GitHub Actions. This is an initial development version, not yet published to npm.

## Roadmap

Improve element identification and false-positive handling; add configurable viewport sizes, form checks, text clipping and HTML reports; publish a package after verification.

## License

[MIT](LICENSE)
