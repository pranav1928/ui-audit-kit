import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { auditPage } from './audit.mjs';
import { renderReport } from './report.mjs';

export const fixes = {
 'page-overflow':'Inspect fixed widths and horizontal overflow; use responsive max-width and border-box sizing.',
 'control-outside-viewport':'Constrain controls to available viewport width and allow flex/grid children to shrink.',
 'control-outside-form':'Use width:100%, max-width:100% and box-sizing:border-box where appropriate.',
 'missing-label-candidate':'Associate a visible label with the input using for/id, or provide an appropriate accessible name.',
 'small-target-candidate':'Increase target dimensions or spacing; review applicable accessibility exceptions.',
 'clipped-text-candidate':'Allow wrapping or increase available space; avoid hiding essential text.'
};
export function validateRequest(body) {
 const url = new URL(body.url);
 if (!['http:','https:'].includes(url.protocol) || url.username || url.password ||
     !['localhost','127.0.0.1','[::1]'].includes(url.hostname)) throw new Error('Dashboard accepts localhost HTTP(S) URLs without credentials only.');
 const widths = body.widths;
 if (!Array.isArray(widths) || widths.length < 1 || widths.length > 6 || widths.some(w=>!Number.isInteger(w)||w<240||w>1920)) throw new Error('Choose 1–6 integer widths between 240 and 1920.');
 return {url:url.href,widths:[...new Set(widths)]};
}
export async function runAudit(input) {
 const {url,widths}=validateRequest(input);
 const target=new URL(url);
 const browser=await chromium.launch();
 try {
  const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:false});
  // Only same-origin HTTP resources; no external or redirected network targets.
  await context.route('**/*',route=>{
   try { const u=new URL(route.request().url()); return u.origin===target.origin && ['http:','https:'].includes(u.protocol) ? route.continue() : route.abort(); } catch {return route.abort();}
  });
  if (typeof context.routeWebSocket==='function') await context.routeWebSocket('**/*',ws=>ws.close());
  const page=await context.newPage();
  page.setDefaultTimeout(10000);
  const findings=[],screenshots=[];
  for(const width of widths){
   await page.setViewportSize({width,height:900});
   const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:15000});
   if(!response?.ok()) throw new Error('Target returned HTTP '+response?.status());
   const rows=await Promise.race([auditPage(page,[width]),new Promise((_,reject)=>{const t=setTimeout(()=>reject(new Error('Layout scan timed out')),15000);t.unref();})]);
   findings.push(...rows.map(f=>({...f,suggestion:fixes[f.rule]??'Review the element manually.'})));
   const selectors=[...new Set(rows.map(f=>f.element))];
   await page.evaluate(selectors=>{
    for(const selector of selectors){try{const el=document.querySelector(selector);if(el)el.style.setProperty('outline','3px solid #dc2626','important');}catch{}}
   },selectors);
   const png=await page.screenshot({type:'png',timeout:10000,animations:'disabled'});
   screenshots.push({width,image:'data:image/png;base64,'+png.toString('base64')});
  }
  return {url:target.origin+target.pathname,widths,findings,screenshots};
 } finally {await browser.close();}
}
export function createDashboard({audit=runAudit}={}) {
 let busy=false;
 return createServer(async(req,res)=>{
  const send=(status,type,body)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"});res.end(body);};
  const host=req.headers.host??'';
  if(!/^127\.0\.0\.1:\d+$/.test(host)) return send(403,'text/plain','Invalid host');
  try {
   if(req.method==='GET' && ['/','/dashboard.js','/dashboard.css'].includes(req.url)){
    const file=req.url==='/'?'dashboard.html':req.url.slice(1);
    const type=file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript; charset=utf-8':'text/css; charset=utf-8';
    return send(200,type,await readFile(new URL('./dashboard/'+file,import.meta.url)));
   }
   if(req.method==='POST' && req.url==='/api/audit'){
    if(req.headers.origin!=='http://'+host || req.headers['content-type']!=='application/json') return send(403,'text/plain','Invalid request origin or content type');
    if(busy)return send(409,'application/json',JSON.stringify({error:'An audit is already running.'}));
    busy=true;
    try {
     let body='';for await(const chunk of req){body+=chunk;if(body.length>8192)throw new Error('Request too large');}
     const input=JSON.parse(body);validateRequest(input);
     const result=await audit(input);
     return send(200,'application/json',JSON.stringify({...result,htmlReport:renderReport(result)}));
    }catch(e){return send(400,'application/json',JSON.stringify({error:String(e.message).slice(0,300)}));}
    finally{busy=false;}
   }
   return send(404,'text/plain','Not found');
  }catch{if(!res.headersSent)send(500,'text/plain','Dashboard error');}
 });
}
