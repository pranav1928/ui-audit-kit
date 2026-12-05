# UI Audit Kit

A lightweight MIT-licensed Playwright toolkit for identifying responsive layout defects in web applications. Version 0.3.0 is available on [npm](https://www.npmjs.com/package/ui-audit-kit). Version 0.3.1 prepares a corrected CLI entry point.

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

## Configured interaction checks

```js
import { auditInteractions } from './src/interactions.mjs';
const results = await auditInteractions(page, [
  { action: 'click', selector: '#open-time-picker' },
  { action: 'fill', selector: '#start-time', value: '09:30' }
], [375, 768]);
```

Supported actions: click, fill, select and focus. Each step must match one visible element. Steps run sequentially on the same page; viewport changes can affect subsequent steps. Use only authorized disposable test environments because clicks and input changes may trigger application side effects. The library does not guarantee that interactions are non-mutating. See `node examples/time-picker.mjs`.

## Release preparation

Run `npm run pack:check` to inspect package contents. Version 0.3.0 is published. Its npm CLI entry was removed during publication; use the source checkout instructions above until the corrected release is verified.

## Limitations

Heuristics can yield false positives and false negatives. This is not accessibility certification. The tool checks rendered DOM geometry, not automatic discovery of interaction flows, cross-browser behavior, nested frames or shadow DOM. Native date/time picker internals are not audited. Only the initial page is scanned; authenticated navigation is not built into the CLI.

## Development

Run npm test after installing Chromium. See [CONTRIBUTING.md](CONTRIBUTING.md). CI runs browser tests on GitHub Actions. CI also verifies installation and invocation of the packaged CLI.

## License

[MIT](LICENSE)
