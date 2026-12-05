import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { auditInteractions } from '../src/interactions.mjs';

test('detects a custom time picker that overflows its form after opening', async () => {
 const browser = await chromium.launch();
 try {
   const page = await browser.newPage();
   await page.setContent('<form style="width:160px"><button id="open" type="button" onclick="document.getElementById(\'picker\').hidden=false">Time</button><div id="picker" hidden><label for="time">Start time</label><input id="time" type="time" style="width:300px;height:44px"></div></form>');
   const results = await auditInteractions(page,[{action:'click',selector:'#open'},{action:'fill',selector:'#time',value:'09:30'}],[375]);
   assert.equal(results.length,2);
   assert.ok(results[0].findings.some(f=>f.rule==='control-outside-form'));
   assert.equal(await page.locator('#time').inputValue(),'09:30');
 } finally { await browser.close(); }
});
test('validates all steps before interacting', async () => {
 await assert.rejects(auditInteractions(null,[{action:'click',selector:'#ok'},{action:'unknown',selector:'#bad'}]),/Invalid interaction/);
});
test('rejects ambiguous selector', async () => {
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage();
  await page.setContent('<button>One</button><button>Two</button>');
  await assert.rejects(auditInteractions(page,[{action:'click',selector:'button'}],[375]),/exactly one/);
 } finally { await browser.close(); }
});
