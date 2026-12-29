/* Chiba radiology atlas UI 2026-12-30: public professional data only. */
"use strict";
(()=>{
const run=()=>{
 const D=window.CHIBA_RADIOLOGY_DATA;
 if(!D){document.querySelectorAll(".data-pending").forEach(el=>el.textContent="地域データを読み込めませんでした。更新後に再表示してください。");return;}
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=n=>Number(n).toLocaleString("ja-JP",{maximumFractionDigits:1});
 const source=(k,short=false)=>{const z=D.sources[k];return z?`<a class="link" href="${esc(z.url)}" title="${esc(z.label)}／${esc(z.year)}" target="_blank" rel="noopener noreferrer">${short?"公式出典":esc(z.label)} ↗</a>`:'<span class="note">出典未登録</span>'};
 const location=(name,city)=>`<a class="link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(name+" "+city+" 千葉県")}" target="_blank" rel="noopener noreferrer">Googleマップ ↗</a>`;
 const gsi=(lat,lon)=>`<a class="link" href="https://maps.gsi.go.jp/#14/${lat}/${lon}/" target="_blank" rel="noopener noreferrer">地理院地図（医療圏概略）↗</a>`;
 const regionSort=D.regions.slice();
 const table=()=>{
 const sort=$("#region-sort")?.value||"md";
 const r=regionSort.slice();
 if(sort==="area")r.sort((a,b)=>D.regions.indexOf(a)-D.regions.indexOf(b));
 else if(sort==="tech")r.sort((a,b)=>b.tech-a.tech);
 else if(sort==="per")r.sort((a,b)=>b.mdRate-a.mdRate);
 else r.sort((a,b)=>b.md-a.md);
 $("#region-body").innerHTML=r.map(x=>`<tr><th scope="row">${esc(x.name)}</th><td><b>${fmt(x.md)}人</b></td><td>${fmt(x.mdRate)}</td><td>${fmt(x.tech)}人</td><td>${fmt(x.techRate)}</td><td>${gsi(x.lat,x.lon)}</td></tr>`).join("");
 };
 $("#region-sort")?.addEventListener("change",table);
 table();
 const pTypes=[...new Set(D.hospitals.map(x=>x.type))].sort();
 const areas=D.regions.map(x=>x.name);
 function addOptions(id,arr){const el=$("#"+id);if(el)el.insertAdjacentHTML("beforeend",arr.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join(""));}
 addOptions("hospital-area",areas);addOptions("hospital-type",pTypes);addOptions("relation-status",[...new Set(D.connections.map(x=>x.status))]);
 function hospitalTable(){
 const a=$("#hospital-area").value,t=$("#hospital-type").value,q=$("#hospital-search").value.trim().toLowerCase();
 const rows=D.hospitals.filter(h=>(!a||h.area===a)&&(!t||h.type===t)&&(!q||(h.name+h.city+h.role+h.staff+h.ext+h.tech+h.type).toLowerCase().includes(q)));
 $("#hospital-count").textContent=`選定 ${rows.length}件／掲載 ${D.hospitals.length}施設（県内全病院の網羅ではありません）`;
 $("#hospital-body").innerHTML=rows.length?rows.map(h=>`<tr><th class="facilityname" scope="row"><a class="hospital-direct-link" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(h.name)}の公式ホームページを開く">${esc(h.name)} ↗</a><small>${esc(h.city)}／${esc(h.area)}</small><div class="stack"><span class="tag">${esc(h.type)}</span></div></th><td>${esc(h.role)}<br><span class="subtle">${esc(h.staff)}</span></td><td>${esc(h.ext)}</td><td>${esc(h.tech)}<br><span class="subtle">${esc(h.volume)}</span></td><td>${source(h.source,true)}${h.hospitalSource&&h.hospitalSource!==h.source?source(h.hospitalSource,true):""}${location(h.name,h.city)}</td></tr>`).join(""):'<tr><td colspan="5">該当する施設はありません。検索条件を変えてください。</td></tr>';
 }
 for(const k of ["hospital-area","hospital-type","hospital-search"]){const el=$("#"+k);if(el){el.addEventListener("input",hospitalTable);el.addEventListener("change",hospitalTable)}}
 $("#hospital-reset")?.addEventListener("click",()=>{$("#hospital-area").value="";$("#hospital-type").value="";$("#hospital-search").value="";hospitalTable()});
 hospitalTable();
 function relations(){
 const mode=$("#relation-status").value;const rows=D.connections.filter(x=>!mode||x.status===mode);
 $("#relation-count").textContent=`${rows.length}／${D.connections.length}件`;
 $("#relation-body").innerHTML=rows.map(x=>`<tr><th scope="row">${esc(x.from)}</th><td>${esc(x.to)}</td><td><span class="tag ${x.status==="想定"?"plan":x.status==="実証"?"remote":"fact"}">${esc(x.status)}</span> ${esc(x.type)}</td><td>${esc(x.detail)}</td><td>${source(x.source,true)}</td></tr>`).join("");
 }
 $("#relation-status")?.addEventListener("change",relations);
 relations();
 const branchSum=D.branch.reduce((s,x)=>s+x[1],0);
 $("#branch-note").textContent=`支部内訳合計 ${fmt(branchSum)}人／県技師会の公表正会員数 ${fmt(D.metric.members)}人。両数値の差1名を推測で補正していません。技師会員と診療放射線技師従事者の統計母集団は異なります。`;
 $("#studies").innerHTML=D.researchGroups.map(n=>`<span class="study">${esc(n)}</span>`).join("");
 $("#source-list").innerHTML=Object.entries(D.sources).map(([k,s])=>`<article class="source"><strong>${esc(s.label)}</strong><small>${esc(s.year)}／${s.type==="primary"?"公的・団体／病院の一次情報":s.type==="secondary"?"公開統計二次集計":"企業公表情報"}</small><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.url)} ↗</a></article>`).join("");
 const createChart=(sel,config)=>{const c=$(sel);if(!c)return;try{if(window.Chart){new Chart(c,config)}else{c.parentElement.insertAdjacentHTML("beforeend",'<p class="note">グラフの読み込みに失敗しました。表の数値を参照してください。</p>')}}catch(ex){console.warn("Chart rendering",sel,ex)}};
 const mdColors=D.regions.map(x=>x.md===0?"#bd8471":x.mdRate<=2?"#d5a057":"#138ca2");
 createChart("#doctor-chart",{type:"bar",data:{labels:D.regions.map(x=>x.name),datasets:[{label:"放射線科医師・2024",data:D.regions.map(x=>x.md),backgroundColor:mdColors,borderRadius:6,maxBarThickness:38}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:x=>x.parsed.y+"人（2024）"}}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}}});
 createChart("#tech-chart",{type:"bar",data:{labels:D.regions.map(x=>x.name),datasets:[{label:"診療放射線技師・2023常勤換算",data:D.regions.map(x=>x.tech),backgroundColor:"#4b83b9",borderRadius:6,maxBarThickness:38}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:x=>x.parsed.y.toFixed(1)+"人・常勤換算"}}},scales:{y:{beginAtZero:true}}}});
 createChart("#branch-chart",{type:"bar",data:{labels:D.branch.map(x=>x[0]),datasets:[{label:"2025年度末支部所属会員",data:D.branch.map(x=>x[1]),backgroundColor:"#2d93a5",borderRadius:6,maxBarThickness:43}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}}});
 if(window.L){
 try{
  const map=L.map("radiology-map",{scrollWheelZoom:false}).setView([35.58,140.25],8);
  L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",{attribution:'地理院タイル © <a href="https://maps.gsi.go.jp/" target="_blank" rel="noopener noreferrer">国土地理院</a>',maxZoom:18}).addTo(map);
  D.regions.forEach(r=>{
   L.circleMarker([r.lat,r.lon],{radius:Math.max(5,5+r.md/11),color:"#096a80",weight:2,fillColor:r.md===0?"#e0a56b":"#1aa3af",fillOpacity:.68}).addTo(map)
    .bindPopup(`<b>${esc(r.name)}</b><br>2024年 放射線科医師：${fmt(r.md)}人<br>2023年 放射線技師：${fmt(r.tech)}人（常勤換算）<br><small>ピンは医療圏の代表点で施設所在地ではありません</small>`);
  });
  setTimeout(()=>map.invalidateSize(),150);
 }catch(ex){console.warn("Map error",ex);$("#radiology-map").innerHTML='<p class="mapfallback">地図が表示できません。施設表のGoogleマップまたは地理院地図リンクをご利用ください。</p>'}
 }else{$("#radiology-map").innerHTML='<p class="mapfallback">地図ライブラリを読み込めませんでした。施設表のリンクから各地図を開けます。</p>'}
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run,{once:true});else run();
})();
