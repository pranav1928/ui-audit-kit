import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { auditPage } from '../src/audit.mjs';
import { renderReport } from '../src/report.mjs';
test('detects form overflow, missing label and clipped text', async () => {
 const browser = await chromium.launch();
 try {
  const page = await browser.newPage();
  await page.setContent('<form style="width:100px"><input id="time" type="time" style="width:180px"><button style="width:40px;white-space:nowrap;overflow:hidden">Very long button text</button></form>');
  const findings = await auditPage(page,[375]);
  for (const rule of ['control-outside-form','missing-label-candidate','clipped-text-candidate']) assert.ok(findings.some(f => f.rule === rule),rule);
 } finally { await browser.close(); }
});
test('invalid viewport rejected before browser interaction', async () => {
 await assert.rejects(auditPage(null,[0]),/Widths/);
});
test('report escapes untrusted HTML', () => {
 const html = renderReport({url:'<script>alert(1)</script>',findings:[{width:375,rule:'test',element:'<img src=x onerror=alert(1)>',detail:'&'}]});
 assert.ok(!html.includes('<script>'));
 assert.ok(!html.includes('<img'));
 assert.ok(html.includes('&lt;script&gt;'));
 assert.ok(html.includes('&amp;'));
});
