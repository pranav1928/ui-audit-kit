import { chromium } from 'playwright';
import { auditInteractions } from '../src/interactions.mjs';
const browser = await chromium.launch();
try {
 const page = await browser.newPage();
 await page.setContent('<form style="width:180px"><label for="start">Start time</label><input id="start" type="time" style="width:250px;height:40px"></form>');
 const results = await auditInteractions(page,[{action:'fill',selector:'#start',value:'14:30'}],[375,768]);
 console.log(JSON.stringify(results,null,2));
} finally { await browser.close(); }
