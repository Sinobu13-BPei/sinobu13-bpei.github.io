/* Automated radiology atlas viewport and interaction audit. Run with: node qa-r2.mjs */
import assert from "node:assert/strict";
import fs from "node:fs";
import {chromium} from "playwright";
const ROOT="http://127.0.0.1:4173/medical-intelligence/radiology-physicians/chiba/";
fs.mkdirSync("medical-intelligence/radiology-physicians/chiba/qa-artifacts",{recursive:true});
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
let failures=[];
for(const width of [1440,768,375]){
  const page=await browser.newPage({viewport:{width,height:880},deviceScaleFactor:1});
  const errors=[];
  page.on("pageerror",e=>errors.push(String(e.message||e)));
  try{
    await page.goto(ROOT,{waitUntil:"domcontentloaded",timeout:45000});
    await page.waitForFunction(()=>document.querySelectorAll("#hospital-body tr").length===15,{timeout:25000});
    await page.waitForSelector("#viz-heatmap table",{timeout:25000});
    await page.waitForTimeout(450);
    const v=await page.evaluate(()=>({
      scroll:document.documentElement.scrollWidth,
      inner:innerWidth,
      title:document.title,
      hospitals:document.querySelectorAll("#hospital-body tr").length,
      homepageLinks:document.querySelectorAll("#hospital-body th a.hospital-direct-link").length,
      navLinks:[...document.querySelectorAll(".nav a")].every(x=>x.hash&&document.querySelector(x.hash)),
      tableColumns:document.querySelectorAll("#viz-heatmap tbody tr").length,
      charts:!!window.Chart ? ["viz-doctors-share","viz-tech-share","viz-density-bar","viz-radar","viz-scatter","viz-branch-polar"].filter(id=>!!window.Chart.getChart(id)).length : 0
    }));
    assert.ok(v.title.includes("千葉県"),"incorrect title");
    assert.equal(v.hospitals,15,"all hospitals rendered");
    assert.equal(v.homepageLinks,15,"each hospital name must link official homepage");
    assert.equal(v.tableColumns,9,"heatmap nine regions");
    assert.equal(v.navLinks,true,"all navigation targets exist");
    assert.ok(v.scroll<=v.inner+3,"horizontal overflow "+v.scroll+"/"+v.inner);
    assert.equal(v.charts,6,"all six new charts must render");
    assert.equal(errors.length,0,"browser errors "+errors.join("; "));
    await page.locator("#hospital-search").fill("国保多古中央病院");
    assert.equal(await page.locator("#hospital-body tr").count(),1,"search filters hospital");
    assert.equal(await page.locator("#hospital-body a.hospital-direct-link").getAttribute("href"),"https://takochu.jp/","Tako homepage link");
    await page.locator("#hospital-reset").click();
    assert.equal(await page.locator("#hospital-body tr").count(),15,"reset restores all hospital rows");
    await page.selectOption("#viz-plot-mode","bubble");
    assert.equal(await page.evaluate(()=>window.Chart.getChart("viz-scatter")?.config.type),"bubble","bubble mode");
    await page.selectOption("#viz-plot-mode","scatter");
    assert.equal(await page.evaluate(()=>window.Chart.getChart("viz-scatter")?.config.type),"scatter","scatter restored");
    await page.screenshot({path:"medical-intelligence/radiology-physicians/chiba/qa-artifacts/radiology-"+width+".png",fullPage:true});
    console.log("PASS",width,JSON.stringify(v));
  }catch(e){failures.push(width+": "+String(e));console.error("FAIL",width,String(e));}
  await page.close();
}
await browser.close();
if(failures.length)process.exitCode=1;
