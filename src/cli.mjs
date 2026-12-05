#!/usr/bin/env node
import { chromium } from 'playwright';
import { auditPage } from './audit.mjs';
import { renderReport } from './report.mjs';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
async function main() {
  const { values, positionals } = parseArgs({allowPositionals:true,options:{widths:{type:'string',default:'375,768,1440'},out:{type:'string',default:'.'},help:{type:'boolean',short:'h'}}});
  if (values.help || !positionals.length) { console.log('Usage: ui-audit-kit <URL> [--widths 375,768,1440] [--out directory]'); return values.help ? 0 : 2; }
  if (positionals.length !== 1) throw new Error('Provide exactly one URL');
  const target = new URL(positionals[0]);
  if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) throw new Error('HTTP(S) URL without embedded credentials required');
  const widths = values.widths.split(',').map(Number);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const response = await page.goto(target.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    if (!response?.ok()) throw new Error('Navigation failed: ' + response?.status());
    const findings = await auditPage(page,widths);
    const result = { url: target.origin + target.pathname, findings };
    await mkdir(values.out,{recursive:true});
    await writeFile(join(values.out,'audit-report.json'), JSON.stringify(result,null,2));
    await writeFile(join(values.out,'audit-report.html'), renderReport(result));
    console.log(findings.length + ' findings; reports saved to '+values.out);
    return findings.length ? 1 : 0;
  } finally { await browser.close(); }
}
try { process.exitCode = await main(); } catch (error) { console.error(error.message); process.exitCode = 2; }
