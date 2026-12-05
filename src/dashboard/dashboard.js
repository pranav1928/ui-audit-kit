const $=id=>document.getElementById(id);
let result;
function node(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;}
function renderRows(){
 $('rows').replaceChildren();
 const filter=$('filter').value;
 for(const f of result.findings.filter(f=>!filter||String(f.width)===filter)){
  const tr=node('tr'),cell=node('td');cell.append(node('strong',f.rule),node('code',f.element),node('p',f.detail));
  tr.append(node('td',f.width+'px'),cell,node('td',f.suggestion));$('rows').append(tr);
 }
}
function download(name,type,data){const url=URL.createObjectURL(new Blob([data],{type}));const a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('filter').addEventListener('change',renderRows);
$('json').onclick=()=>download('audit-report.json','application/json',JSON.stringify({url:result.url,widths:result.widths,findings:result.findings},null,2));
$('html').onclick=()=>download('audit-report.html','text/html',result.htmlReport);
$('audit').addEventListener('submit',async e=>{
 e.preventDefault();const widths=[...document.querySelectorAll('input[name=width]:checked')].map(el=>Number(el.value));
 if(!widths.length){$('status').textContent='Select at least one screen size.';return;}
 $('start').disabled=true;$('results').hidden=true;$('status').textContent='Audit running: loading and inspecting selected viewports…';
 try{
  const response=await fetch('/api/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:$('url').value,widths})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Audit failed');
  result=data;$('total').textContent=data.findings.length;$('screens').textContent=data.widths.length;$('rules').textContent=new Set(data.findings.map(f=>f.rule)).size;
  $('filter').replaceChildren(new Option('All widths',''),...data.widths.map(w=>new Option(w+'px',w)));
  $('shots').replaceChildren();for(const shot of data.screenshots){const fig=node('figure'),img=node('img');img.src=shot.image;img.alt='Audit screenshot at '+shot.width+' pixels';fig.append(img,node('figcaption',shot.width+'px viewport'));$('shots').append(fig);}
  renderRows();$('results').hidden=false;$('status').textContent='Audit complete. Review findings below.';
 }catch(e){$('status').textContent='Audit failed: '+e.message;}finally{$('start').disabled=false;}
});
