# UI Audit Kit

A lightweight MIT-licensed Playwright toolkit for identifying responsive layout defects in web applications. Version 0.2.0 is an unpublished development version.

## Quick start

Requires Node.js 22+.

```sh
git clone https://github.com/pranav1928/ui-audit-kit.git
cd ui-audit-kit
npm install
npx playwright install chromium
npm run audit -- https://example.com --widths 375,768,1440 --out reports
```

Only audit websites you own or have permission to test. Reports contain the target origin and path, selectors and rule descriptions; do not commit confidential reports.

## Checks

- Horizontal page overflow
- Interactive controls outside viewport or form
- Small interactive targets at mobile widths
- Missing form label candidates
- Clipped text in buttons, labels and elements marked with data-audit-text

Outputs JSON and self-contained HTML reports. Exit codes: 0 no findings, 1 findings, 2 usage or execution error. Viewports must be integers from 240 to 3840 CSS pixels.

## Programmatic use

```js
import { auditPage } from './src/audit.mjs';
const findings = await auditPage(page, [375, 768]);
```

The supplied Playwright page must already be loaded. The function changes its viewport.

## Limitations

Heuristics can yield false positives and false negatives. This is not accessibility certification. The tool checks rendered DOM geometry, not interaction flows, cross-browser behavior, nested frames or shadow DOM. Native date/time picker internals are not audited. Only the initial page is scanned; authenticated navigation is not built into the CLI.

## Development

Run npm test after installing Chromium. See [CONTRIBUTING.md](CONTRIBUTING.md). CI runs browser tests on GitHub Actions. The npm package is intentionally private until release readiness is reviewed.

## License

[MIT](LICENSE)
