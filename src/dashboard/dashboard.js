const $=id=>document.getElementById(id);
let result;
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function status(state,message){$('statusbox').dataset.state=state;$('status').textContent=message;}
function renderRows(){
 if(!result)return;
 const width=$('filter').value,rule=$('rulefilter').value,q=$('search').value.trim().toLowerCase();
 const rows=result.findings.filter(f=>(!width||String(f.width)===width)&&(!rule||f.rule===rule)&&(!q||[f.rule,f.element,f.detail,f.suggestion].join(' ').toLowerCase().includes(q)));
 $('rows').replaceChildren();$('shown').textContent='Showing '+rows.length+' of '+result.findings.length+' findings';
 for(const f of rows){const tr=node('tr'),cell=node('td');cell.append(node('span',f.rule,'rulepill'),node('code',f.element),node('p',f.detail));tr.append(node('td',f.width+'px'),cell,node('td',f.suggestion));$('rows').append(tr);}
 if(!rows.length){const tr=node('tr'),td=node('td','No findings match this view.');td.colSpan=3;tr.append(td);$('rows').append(tr);}
}
function download(name,type,data){const url=URL.createObjectURL(new Blob([data],{type}));const a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
for(const id of ['filter','rulefilter'])$(id).addEventListener('change',renderRows);
$('search').addEventListener('input',renderRows);
$('json').onclick=()=>download('audit-report.json','application/json',JSON.stringify({url:result.url,widths:result.widths,findings:result.findings},null,2));
$('html').onclick=()=>download('audit-report.html','text/html',result.htmlReport);
$('theme').onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';$('theme').textContent=dark?'Light mode':'Dark mode';$('theme').setAttribute('aria-pressed',String(dark));};
$('closepreview').onclick=()=>$('preview').close();
for(const a of document.querySelectorAll('.navitem'))a.addEventListener('click',()=>{for(const other of document.querySelectorAll('.navitem'))other.classList.toggle('active',other===a);});
$('audit').addEventListener('submit',async e=>{
 e.preventDefault();const widths=[...document.querySelectorAll('input[name=width]:checked')].map(el=>Number(el.value));
 if(!widths.length){status('error','Select at least one screen size.');return;}
 const started=performance.now();$('start').disabled=true;$('results').hidden=true;$('empty').hidden=true;status('running','Audit running — inspecting selected viewports and capturing screenshots…');
 try{
  const response=await fetch('/api/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:$('url').value,widths})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Audit failed');
  result=data;const rules=[...new Set(data.findings.map(f=>f.rule))].sort();
  $('total').textContent=data.findings.length;$('screens').textContent=data.widths.length;$('rules').textContent=rules.length;$('elapsed').textContent=((performance.now()-started)/1000).toFixed(1)+'s elapsed';
  $('filter').replaceChildren(new Option('All widths',''),...data.widths.map(w=>new Option(w+'px',w)));
  $('rulefilter').replaceChildren(new Option('All rules',''),...rules.map(r=>new Option(r,r)));$('search').value='';
  const counts=data.widths.map(w=>data.findings.filter(f=>f.width===w).length),max=Math.max(1,...counts);
  $('breakdown').replaceChildren();data.widths.forEach((w,i)=>{const row=node('div',undefined,'barrow'),bar=node('progress');bar.max=max;bar.value=counts[i];bar.setAttribute('aria-label',w+'px findings');row.append(node('span',w+'px'),bar,node('strong',String(counts[i])));$('breakdown').append(row);});
  $('shots').replaceChildren();for(const shot of data.screenshots){const b=node('button',undefined,'shot'),img=node('img');b.type='button';img.src=shot.image;img.alt='Audit screenshot at '+shot.width+' pixels';b.append(img,node('span',shot.width+'px viewport · View full size'));b.onclick=()=>{$('previewtitle').textContent=shot.width+'px viewport';$('previewimage').src=shot.image;$('previewimage').alt=img.alt;$('preview').showModal();};$('shots').append(b);}
  renderRows();$('results').hidden=false;status('success','Audit complete — '+data.findings.length+' findings across '+data.widths.length+' viewports.');
 }catch(e){status('error','Audit failed: '+e.message);$('empty').hidden=false;}finally{$('start').disabled=false;}
});
