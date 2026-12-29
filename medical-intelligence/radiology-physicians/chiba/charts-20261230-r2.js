/* Chiba radiology visualization R2; source years must remain explicit. */
"use strict";
(function(){
  function launch(){
    const d=window.CHIBA_RADIOLOGY_DATA;
    const el=id=>document.getElementById(id);
    if(!d){if(el("viz-status"))el("viz-status").textContent="図表用データが取得できません。";return;}
    const regions=d.regions.slice();
    const num=x=>Number(x).toLocaleString("ja-JP",{maximumFractionDigits:1});
    const sum=(arr,k)=>arr.reduce((a,x)=>a+Number(x[k]),0);
    const mainAreas=new Set(["千葉","東葛南部","東葛北部","印旛"]);
    const central=regions.filter(x=>mainAreas.has(x.name));
    const others=regions.filter(x=>!mainAreas.has(x.name));
    const doctorsMain=sum(central,"md"),doctorsOther=sum(others,"md");
    const techMain=sum(central,"tech"),techOther=sum(others,"tech");
    el("viz-doctor-percentage").textContent=(100*doctorsMain/sum(regions,"md")).toFixed(1)+"%";
    el("viz-tech-percentage").textContent=(100*techMain/sum(regions,"tech")).toFixed(1)+"%";
    el("viz-status").textContent="放射線科医師：2024年実人数／診療放射線技師：2023年常勤換算";
    const colors={blue:"#138da0",orange:"#db9e4a",green:"#49a68a",purple:"#7d6ac1",gray:"#9dabb7"};
    let charts={};
    const create=(id,cfg)=>{
      const cnv=el(id);if(!cnv)return;
      if(!window.Chart){cnv.parentElement.insertAdjacentHTML("beforeend",'<p class="viz-fallback">グラフを読み込めませんでした。下の9医療圏比較表をご利用ください。</p>');return;}
      try{const old=window.Chart.getChart&&window.Chart.getChart(cnv);if(old)old.destroy();charts[id]=new Chart(cnv,cfg);}
      catch(e){cnv.parentElement.insertAdjacentHTML("beforeend",'<p class="viz-fallback">表示できませんでした。表の値をご参照ください。</p>');console.warn("chiba-chart",id,e);}
    };
    const ring=(id,values,unit)=>{
      create(id,{type:"doughnut",data:{labels:["千葉・東葛南北・印旛","残る5医療圏"],datasets:[{data:values,backgroundColor:[colors.blue,colors.gray],borderColor:"#fff",borderWidth:3,hoverOffset:2}]},options:{responsive:true,maintainAspectRatio:false,animation:false,cutout:"65%",plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>ctx.label+" "+num(ctx.parsed)+unit+" ／ "+(100*ctx.parsed/values.reduce((a,b)=>a+b,0)).toFixed(1)+"%"}}}}});
    };
    ring("viz-doctors-share",[doctorsMain,doctorsOther],"人");
    ring("viz-tech-share",[techMain,techOther],"人・常勤換算");
    const density=regions.slice().sort((a,b)=>b.mdRate-a.mdRate);
    create("viz-density-bar",{type:"bar",data:{labels:density.map(x=>x.name),datasets:[{data:density.map(x=>x.mdRate),backgroundColor:density.map(x=>x.mdRate===0?colors.orange:colors.blue),borderRadius:4,maxBarThickness:23}]},options:{indexAxis:"y",responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>num(ctx.parsed.x)+"人／10万人・2024年"}}},scales:{x:{beginAtZero:true,title:{display:true,text:"人／人口10万人（2024年）",font:{size:10}},grid:{color:"#edf2f5"}},y:{ticks:{font:{size:10},autoSkip:false},grid:{display:false}}}}});
    const dmax=Math.max(...regions.map(x=>x.mdRate)),tmax=Math.max(...regions.map(x=>x.techRate));
    create("viz-radar",{type:"radar",data:{labels:regions.map(x=>x.name),datasets:[{label:"放射線科医師：職種内最大＝100",data:regions.map(x=>Math.round(x.mdRate/dmax*100)),borderColor:colors.blue,backgroundColor:"rgba(19,141,160,.13)",pointRadius:3,pointBackgroundColor:colors.blue,borderWidth:2},{label:"診療放射線技師：職種内最大＝100",data:regions.map(x=>Math.round(x.techRate/tmax*100)),borderColor:colors.orange,backgroundColor:"rgba(219,158,74,.12)",pointRadius:3,pointBackgroundColor:colors.orange,borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:true,position:"bottom",labels:{font:{size:10},boxWidth:10}},tooltip:{callbacks:{label:ctx=>ctx.dataset.label+" "+ctx.parsed.r}}},scales:{r:{min:0,max:100,ticks:{stepSize:25,backdropColor:"transparent",font:{size:8}},pointLabels:{font:{size:9}},grid:{color:"#dae6ec"}}}}});
    const scatterMode=el("viz-plot-mode");
    const drawScatter=()=>{
      const bubble=scatterMode&&scatterMode.value==="bubble";
      const points=regions.map(x=>({x:x.techRate,y:x.mdRate,name:x.name,n:x.md,r:Math.max(4,Math.sqrt(x.md)*1.8)}));
      create("viz-scatter",{type:bubble?"bubble":"scatter",data:{datasets:[{data:points,pointRadius:bubble?undefined:6,backgroundColor:points.map(x=>x.n===0?colors.orange:"rgba(19,141,160,.72)"),borderColor:colors.blue}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>ctx.raw.name+"：医師 "+num(ctx.raw.y)+"人/10万（2024）、技師 "+num(ctx.raw.x)+"人/10万（2023）"+(bubble?"、円の大きさは医師実人数を参考":"")}}},scales:{x:{beginAtZero:true,title:{display:true,text:"技師／10万人（2023）",font:{size:10}},grid:{color:"#eaf1f4"}},y:{beginAtZero:true,title:{display:true,text:"医師／10万人（2024）",font:{size:10}},grid:{color:"#eaf1f4"}}}}});
    };
    if(scatterMode)scatterMode.addEventListener("change",drawScatter);
    drawScatter();
    create("viz-branch-polar",{type:"polarArea",data:{labels:d.branch.map(x=>x[0]),datasets:[{data:d.branch.map(x=>x[1]),backgroundColor:[colors.blue,colors.green,colors.orange,colors.purple],borderWidth:2,borderColor:"#fff"}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{position:"bottom",labels:{font:{size:10},boxWidth:11}},tooltip:{callbacks:{label:x=>x.label+" "+num(x.raw)+"会員"}}},scales:{r:{ticks:{display:false},grid:{color:"#dee8ed"}}}}});
    const heat=el("viz-heatmap");
    if(heat){
      const cols=[["md","放射線科医師数"],["mdRate","医師／10万人"],["tech","診療放射線技師（常勤換算）"],["techRate","技師／10万人"]];
      const max=Object.fromEntries(cols.map(([k])=>[k,Math.max(...regions.map(x=>x[k]))]));
      const head="<thead><tr><th scope='col'>医療圏</th>"+cols.map(x=>"<th scope='col'>"+x[1]+"</th>").join("")+"</tr></thead>";
      const rows=regions.map(x=>"<tr><th scope='row'>"+x.name+"</th>"+cols.map(([key])=>{
        const val=Number(x[key]),alpha=(.07+ .35*val/max[key]).toFixed(3),cl=val===0?"viz-cell void":"viz-cell";
        return "<td class='"+cl+"' style='background:rgba(19,141,160,"+alpha+")'>"+num(val)+"</td>";
      }).join("")+"</tr>").join("");
      heat.innerHTML="<table aria-label='放射線科医師2024年・診療放射線技師2023年の医療圏別ヒートマップ'>"+head+"<tbody>"+rows+"</tbody></table>";
    }
    const dl=el("viz-export-csv");
    if(dl)dl.addEventListener("click",()=>{
      const header=["医療圏","放射線科医師2024_人","医師2024_人口10万","診療放射線技師2023_常勤換算","技師2023_人口10万"];
      const lines=[header,...regions.map(x=>[x.name,x.md,x.mdRate,x.tech,x.techRate])];
      const csv="\uFEFF"+lines.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");
      const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download="千葉県_放射線医師技師_9医療圏_20261230.csv";document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1200);
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",launch,{once:true});else launch();
})();
