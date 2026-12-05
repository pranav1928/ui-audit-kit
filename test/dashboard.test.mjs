import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createDashboard, validateRequest } from '../src/dashboard.mjs';
import { once } from 'node:events';
test('dashboard validates localhost targets',()=>{
 assert.throws(()=>validateRequest({url:'https://example.com',widths:[375]}),/localhost/);
 assert.throws(()=>validateRequest({url:'http://localhost:8080',widths:[]}),/widths/);
 assert.equal(validateRequest({url:'http://localhost:8080',widths:[375]}).widths[0],375);
});
test('dashboard renders results, filters, preview and mobile layout',async()=>{
 const server=createDashboard({audit:async({url,widths})=>({url,widths,findings:[{width:375,rule:'page-overflow',element:'html',detail:'Overflow',suggestion:'Use max-width'}],screenshots:[{width:375,image:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='}]})});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:375,height:900},reducedMotion:'reduce'});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.getByRole('button',{name:'Start audit'}).click();
  await page.locator('#results').waitFor({state:'visible'});
  assert.equal(await page.locator('#total').textContent(),'1');
  await page.locator('#search').fill('nonexistent');
  assert.match(await page.locator('#shown').textContent(),/Showing 0/);
  await page.locator('#search').fill('');
  await page.locator('.shot').click();
  assert.equal(await page.locator('#preview').evaluate(el=>el.open),true);
  await page.getByRole('button',{name:'Close ×'}).click();
  await page.getByRole('button',{name:'Dark mode'}).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 } finally {await browser.close();await new Promise(r=>server.close(r));}
});
