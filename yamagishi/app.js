"use strict";
const titles=['総論','山岸姓の全国分布','名字と家紋','伊豆以前の祖系','工藤氏から伊豆・狩野氏へ','加賀・福田庄と中世山岸氏','加賀から越後・黒滝への仮説','越後・弥彦の黒滝城主山岸氏','米沢随従と新潟残留','新潟から東京へ'];
const $=id=>document.getElementById(id), src=n=>'assets/page-'+String(n).padStart(2,'0')+'.webp';
const nav=$('mainNav'), nt=$('navToggle');
function menu(open){nav.classList.toggle('open',open);nt.setAttribute('aria-expanded',String(open));nt.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く')}
nt.addEventListener('click',()=>menu(!nav.classList.contains('open')));nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu(false)));
let page=1;function showPage(n){page=Math.max(1,Math.min(10,n));$('bookImage').src=src(page);$('bookImage').alt=titles[page-1]+'の歴史解説図';$('bookZoom').dataset.zoom=page;$('bookTitle').textContent=titles[page-1];$('pageCount').textContent=page+' / 10';$('pageSelect').value=page;$('bookPrev').disabled=page===1;$('bookNext').disabled=page===10}
$('bookPrev').onclick=()=>showPage(page-1);$('bookNext').onclick=()=>showPage(page+1);$('pageSelect').onchange=e=>showPage(Number(e.target.value));showPage(1);
let start=null,swiped=false;
$('bookZoom').addEventListener('touchstart',e=>{start=e.changedTouches[0].clientX;swiped=false},{passive:true});
$('bookZoom').addEventListener('touchend',e=>{if(start!==null){let d=e.changedTouches[0].clientX-start;if(Math.abs(d)>55){showPage(page+(d<0?1:-1));swiped=true;setTimeout(()=>swiped=false,400)}start=null}},{passive:true});
const dialog=$('lightbox');let active=1,crest=false,returnTo=null;
const crestNames=['丸に向かい鳩','向かい鳩の意匠例','向かい鳩の別図'],crestExt=['gif','webp','gif'];
function showLight(){const path=crest?'assets/crest-'+active+'.'+crestExt[active-1]:src(active),name=crest?crestNames[active-1]:titles[active-1];$('lbImg').src=path;$('lbImg').alt=name;$('lbCaption').textContent=name;$('lbDownload').href=path;$('lbPrev').disabled=active===1;$('lbNext').disabled=active===(crest?3:10)}
function openLight(btn){if(swiped&&btn.id==='bookZoom')return;returnTo=btn;crest=Boolean(btn.dataset.crest);active=Number(btn.dataset.crest||btn.dataset.zoom);showLight();dialog.showModal();$('lbClose').focus()}
function step(d){active=Math.max(1,Math.min(crest?3:10,active+d));showLight()}
document.querySelectorAll('[data-zoom],[data-crest]').forEach(btn=>btn.addEventListener('click',()=>openLight(btn)));
$('lbClose').onclick=()=>dialog.close();$('lbPrev').onclick=()=>step(-1);$('lbNext').onclick=()=>step(1);dialog.addEventListener('close',()=>returnTo?.focus());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.addEventListener('keydown',e=>{if(dialog.open){if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='ArrowRight'){e.preventDefault();step(1)}}else if(e.key==='Escape'){menu(false)}});
