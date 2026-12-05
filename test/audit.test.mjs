import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { auditPage } from '../src/audit.mjs';
test('detects horizontal overflow and offscreen controls', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent('<button style="margin-left:500px">Submit</button>');
    const findings = await auditPage(page, [375]);
    assert.ok(findings.some(f => f.rule === 'page-overflow'));
    assert.ok(findings.some(f => f.rule === 'control-outside-viewport'));
  } finally { await browser.close(); }
});
test('fits a simple accessible-size button', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent('<button style="width:100px;height:44px">Submit</button>');
    assert.deepEqual(await auditPage(page, [375]), []);
  } finally { await browser.close(); }
});
