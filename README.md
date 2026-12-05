# UI Audit Kit

[![Tests](https://github.com/pranav1928/ui-audit-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/pranav1928/ui-audit-kit/actions/workflows/ci.yml) [![npm version](https://img.shields.io/npm/v/ui-audit-kit)](https://www.npmjs.com/package/ui-audit-kit) [![npm downloads](https://img.shields.io/npm/dm/ui-audit-kit)](https://www.npmjs.com/package/ui-audit-kit)

A lightweight MIT-licensed Playwright toolkit for identifying responsive layout defects in web applications. See [npm](https://www.npmjs.com/package/ui-audit-kit) for the latest published version.

## Quick start

Requires Node.js 22+.

From a separate project directory:

```sh
npm install ui-audit-kit
npx playwright install chromium
npx ui-audit-kit --help
npx ui-audit-kit https://example.com --out reports
```

On Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution is disabled. Inside the toolkit source checkout, use `npm run audit` rather than `npx ui-audit-kit`.

For source development:

```sh
git clone https://github.com/pranav1928/ui-audit-kit.git
cd ui-audit-kit
npm install
npx playwright install chromium
npm run audit -- https://example.com --widths 375,768,1440 --out reports
```

Only audit websites you own or have permission to test. Reports contain the target origin and path, selectors and rule descriptions; do not commit confidential reports.

## Local dashboard (v0.4.0)

From the source checkout, run `npm run dashboard` and open http://127.0.0.1:4173. Start your own demo or development website separately. The dashboard supports localhost targets only, and blocks external resources, so externally hosted fonts, images or APIs may not render. It provides viewport selection, screenshot previews, filters, suggested fixes and report downloads. Do not expose the dashboard to a network or use it as a hosted multi-user service. Audit trusted local pages only. For npm installations of v0.4.0 or later, run `npx ui-audit-dashboard` from a separate project directory (or `npx.cmd ui-audit-dashboard` on Windows PowerShell). The older npm v0.3.2 does not include the dashboard.

## Reproducible demo

From the repository root, serve the synthetic example using `npx http-server examples -a 127.0.0.1 -p 8080` and audit `http://localhost:8080/responsive-form.html`. The fixture deliberately includes oversize form fields, missing labels and clipped text. Use the CLI or the local dashboard.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), the [development roadmap](docs/roadmap.md) and [security policy](SECURITY.md). Reproducible reports of false positives and missed layout defects are particularly welcome.

## Checks

- Horizontal page overflow
- Interactive controls outside viewport or form
- Small interactive targets at mobile widths
- Missing form label candidates
- Clipped text in buttons, labels and elements marked with data-audit-text

Outputs JSON and self-contained HTML reports. Exit codes: 0 no findings, 1 findings, 2 usage or execution error. Viewports must be integers from 240 to 3840 CSS pixels.

## Programmatic use

```js
import { auditPage } from 'ui-audit-kit';
const findings = await auditPage(page, [375, 768]);
```

The supplied Playwright page must already be loaded. The function changes its viewport.

## Configured interaction checks

```js
import { auditInteractions } from 'ui-audit-kit/interactions';
const results = await auditInteractions(page, [
  { action: 'click', selector: '#open-time-picker' },
  { action: 'fill', selector: '#start-time', value: '09:30' }
], [375, 768]);
```

Supported actions: click, fill, select and focus. Each step must match one visible element. Steps run sequentially on the same page; viewport changes can affect subsequent steps. Use only authorized disposable test environments because clicks and input changes may trigger application side effects. The library does not guarantee that interactions are non-mutating. See `node examples/time-picker.mjs`.

## Release notes

Version 0.3.2 includes a corrected CLI entry point. Installation and CLI help were verified in a separate Windows project directory. Run `npm run pack:check` in the source checkout to inspect package contents.

## Limitations

Heuristics can yield false positives and false negatives. This is not accessibility certification. The tool checks rendered DOM geometry, not automatic discovery of interaction flows, cross-browser behavior, nested frames or shadow DOM. Native date/time picker internals are not audited. Only the initial page is scanned; authenticated navigation is not built into the CLI.

## Development

Run npm test after installing Chromium. See [CONTRIBUTING.md](CONTRIBUTING.md). CI runs browser tests on GitHub Actions. CI also verifies installation and invocation of the packaged CLI.

## License

[MIT](LICENSE)
