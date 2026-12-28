/* Original-file photo viewer. Legacy galleries remain in place; no image pixels modified. */
(()=>{'use strict';
const pictures=[...document.querySelectorAll('img[data-hq-photo]')];
if(!pictures.length)return;
const list=[],index=new Map();
const syncSize=img=>{if(img.naturalWidth>0){img.style.setProperty('--hq-width',img.naturalWidth+'px')}};
for(const img of pictures){
 const url=img.src;if(!index.has(url)){index.set(url,list.length);list.push({url,img});}
 let control=img.closest('a,button');
 if(!control){control=document.createElement('a');control.href=url;control.target='_blank';control.rel='noopener';img.before(control);control.append(img);}
 if(control.tagName==='A'&&control.href!==url&&!control.hasAttribute('data-photo'))continue;
 control.classList.add('hq-photo-trigger');control.dataset.hqIndex=String(index.get(url));
 if(!control.hasAttribute('aria-label'))control.setAttribute('aria-label',(img.alt||'写真')+'（拡大・原寸表示）');
 if(img.complete)syncSize(img);else img.addEventListener('load',()=>syncSize(img),{once:true});
}
const dialog=document.createElement('dialog');dialog.id='hq-viewer';dialog.setAttribute('aria-label','写真の高画質表示');
dialog.innerHTML='<div class="hq-bar"><div class="hq-detail" aria-live="polite"></div><button type="button" class="hq-close">閉じる ×</button></div><div class="hq-stage"><img alt=""></div><div class="hq-bar"><button type="button" class="hq-prev">← 前へ</button><button type="button" class="hq-zoom" aria-pressed="false">100%表示</button><a class="hq-open" target="_blank" rel="noopener">画像を開く ↗</a><a class="hq-save" download>画像を保存</a><button type="button" class="hq-next">次へ →</button></div>';
document.body.append(dialog);
const view=dialog.querySelector('.hq-stage img'),stage=dialog.querySelector('.hq-stage'),detail=dialog.querySelector('.hq-detail'),closeBtn=dialog.querySelector('.hq-close'),prev=dialog.querySelector('.hq-prev'),next=dialog.querySelector('.hq-next'),zoom=dialog.querySelector('.hq-zoom'),open=dialog.querySelector('.hq-open'),save=dialog.querySelector('.hq-save');
let current=0,opener=null,previousOverflow='';
function info(){const size=view.naturalWidth?view.naturalWidth+' × '+view.naturalHeight+' px':'';const low=view.naturalWidth>0&&Math.max(view.naturalWidth,view.naturalHeight)<1000?' · 現存する小さな画像':'';detail.textContent=(current+1)+' / '+list.length+(size?' · '+size:'')+low+(view.alt?' · '+view.alt:'');stage.style.setProperty('--hq-native-width',view.naturalWidth+'px');stage.style.setProperty('--hq-native-height',view.naturalHeight+'px');zoom.disabled=!view.naturalWidth;}
function fit(){stage.classList.remove('hq-native');zoom.textContent='100%表示';zoom.setAttribute('aria-pressed','false');stage.scrollTop=0;stage.scrollLeft=0}
function show(n){current=Math.max(0,Math.min(list.length-1,n));const p=list[current];fit();view.alt=p.img.alt||'写真';view.src=p.url;open.href=p.url;save.href=p.url;save.download=decodeURIComponent(p.url.split('/').pop().split('?')[0]);prev.disabled=current===0;next.disabled=current===list.length-1;info()}
view.addEventListener('load',info);view.addEventListener('error',()=>{detail.textContent='写真を読み込めませんでした。画像を開くボタンから再試行してください。';zoom.disabled=true});
function launch(n,control){if(!dialog.showModal){window.open(list[n].url,'_blank','noopener');return;}opener=control;show(n);if(!dialog.open){previousOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';closeBtn.focus();}}
document.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const control=e.target.closest?.('[data-hq-index]');if(!control)return;e.preventDefault();e.stopImmediatePropagation();launch(Number(control.dataset.hqIndex),control)},true);
closeBtn.onclick=()=>dialog.close();prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);
zoom.onclick=()=>{if(stage.classList.contains('hq-native'))fit();else{stage.classList.add('hq-native');zoom.textContent='画面に合わせる';zoom.setAttribute('aria-pressed','true')}};
dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;opener?.focus();view.removeAttribute('src')});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'&&!stage.classList.contains('hq-native')){e.preventDefault();e.stopPropagation();show(current-1)}if(e.key==='ArrowRight'&&!stage.classList.contains('hq-native')){e.preventDefault();e.stopPropagation();show(current+1)}});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
})();
