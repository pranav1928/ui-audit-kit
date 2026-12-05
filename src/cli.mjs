import { chromium } from 'playwright';
import { auditPage } from './audit.mjs';
import { writeFile } from 'node:fs/promises';
const url = process.argv[2];
if (!url) { console.error('Usage: npm run audit -- https://example.com'); process.exit(2); }
const target = new URL(url);
if (!['http:', 'https:'].includes(target.protocol)) throw new Error('HTTP(S) URL required');
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const response = await page.goto(target.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
  if (!response?.ok()) throw new Error('Navigation failed: ' + response?.status());
  const findings = await auditPage(page);
  await writeFile('audit-report.json', JSON.stringify({ url: target.href, findings }, null, 2));
  console.log(findings.length + ' findings; see audit-report.json');
  if (findings.length) process.exitCode = 1;
} finally { await browser.close(); }
