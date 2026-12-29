/* Progressive enhancement: all research content remains readable without JS. */
(()=>{'use strict';
const root=document.getElementById('priority12');if(!root)return;
const by=id=>document.getElementById(id),norm=v=>(v||'').normalize('NFKC').toLocaleLowerCase('ja-JP').replace(/[\s　]+/g,' ').trim();
const search=by('r5-search'),pref=by('r5-pref-filter'),depth=by('r5-depth'),role=by('r5-role');
const prefs=[...root.querySelectorAll('.r5-pref')],areas=[...root.querySelectorAll('.r5-area')];
const index=new Map(areas.map(a=>[a,norm(a.dataset.prefName+' '+a.dataset.area+' '+a.textContent)]));
function filter(){
 const terms=norm(search.value).split(' ').filter(Boolean);let ac=0,ec=0,fc=0;
 for(const a of areas){
  const entities=[...a.querySelectorAll('.r5-entity')];
  const roleMatch=!role.value||entities.some(e=>e.dataset.role===role.value);
  const match=(!pref.value||a.dataset.pref===pref.value)&&(!depth.value||a.dataset.focus===depth.value)&&roleMatch&&terms.every(t=>index.get(a).includes(t));
  a.hidden=!match;
  for(const e of entities)e.hidden=Boolean(role.value)&&e.dataset.role!==role.value;
  if(match){ac++;ec+=entities.filter(e=>!e.hidden).length;if(a.dataset.focus==='focus')fc++;if(terms.length)a.open=true;}
 }
 for(const p of prefs){const matches=[...p.querySelectorAll('.r5-area')].filter(a=>!a.hidden);p.hidden=matches.length===0;if(matches.length&&(pref.value||terms.length||role.value))p.open=true;}
 by('r5-results').textContent=`${ac} 医療圏・${ec} 役割別掲載枠（うち重点調査 ${fc} 圏）`;
 by('r5-empty').hidden=ac!==0;
}
[search,pref,depth,role].forEach(el=>el.addEventListener(el===search?'input':'change',filter));
by('r5-clear').addEventListener('click',()=>{search.value='';pref.value='';depth.value='';role.value='';filter();});
by('r5-expand').addEventListener('click',()=>{for(const p of prefs)if(!p.hidden)p.open=true;for(const a of areas)if(!a.hidden&&a.dataset.focus==='focus')a.open=true;});
by('r5-collapse').addEventListener('click',()=>{for(const a of areas)a.open=false;for(const p of prefs)p.open=false;});
const escapeCSV=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
function download(rows,name){const blob=new Blob(['\uFEFF'+rows.map(r=>r.map(escapeCSV).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
by('r5-export').addEventListener('click',()=>{
 const rows=[['調査日','都道府県','二次医療圏','調査範囲','役割','施設名','所在地','設置主体・分類','確認できた内容','要確認事項','公式URL','Google Maps','医療圏公式根拠']];
 for(const a of areas.filter(a=>!a.hidden)){
  const es=[...a.querySelectorAll('.r5-entity')].filter(e=>!e.hidden);
  if(!es.length){rows.push(['2026-12-30',a.dataset.prefName,a.dataset.area,'圏域登録・役割別施設は継続調査','','','','','','施設・受入・講師未確認','','',a.dataset.areaSource]);continue;}
  for(const e of es)rows.push(['2026-12-30',a.dataset.prefName,a.dataset.area,a.dataset.focus==='focus'?'重点調査':'追加候補',e.dataset.role,e.dataset.name,e.dataset.city,e.dataset.owner,e.querySelector('.r5-evidence')?.textContent||'',e.querySelector('.r5-gap')?.textContent||'',e.dataset.url,e.dataset.map,a.dataset.areaSource]);
 }
 download(rows,'膵臓MKT_重点12都道府県_医療圏施設候補_Rev5.csv');
});
const se=by('r5-speaker-export');if(se)se.addEventListener('click',()=>{const rows=[['都道府県','講師候補','公開所属','公開役職','講演テーマ案','公開根拠','確認日','交渉状況']];document.querySelectorAll('#seminar12 .r5-speaker-row').forEach(r=>rows.push([r.dataset.pref,r.dataset.name,r.dataset.affiliation,r.dataset.position,r.dataset.topic,r.dataset.url,'2026-12-30','候補・未依頼・承諾未確認']));download(rows,'膵臓MKT_講師候補_Rev5.csv');});
function revealHash(){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch(_){return}if(!id.startsWith('r5-'))return;const target=by(id);if(!target)return;search.value='';pref.value='';depth.value='';role.value='';filter();let p=target;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement;}requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
window.addEventListener('hashchange',revealHash);
let printStates=[],printHidden=[];window.addEventListener('beforeprint',()=>{printStates=[...document.querySelectorAll('.r5 details')].map(d=>[d,d.open]);printHidden=[...document.querySelectorAll('.r5-pref,.r5-area,.r5-entity')].map(e=>[e,e.hidden]);for(const [d] of printStates)d.open=true;for(const [e] of printHidden)e.hidden=false;});window.addEventListener('afterprint',()=>{for(const [d,open] of printStates)d.open=open;for(const [e,hidden] of printHidden)e.hidden=hidden;printStates=[];printHidden=[];filter();});
filter();revealHash();
})();
