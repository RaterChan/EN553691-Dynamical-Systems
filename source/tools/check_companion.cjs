/* Offline functional verification, including all registered model variants. */
const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
const here=__dirname,root=path.dirname(here),qa=process.env.EN553691_QA_DIR?path.resolve(process.env.EN553691_QA_DIR):path.join(root,"qa");
const arg=process.argv[2];const file=arg?path.resolve(arg):path.join(process.env.EN553691_OUTPUT_DIR?path.resolve(process.env.EN553691_OUTPUT_DIR):path.join(root,"output"),"Interactive_Companion.html");
const dependencies=path.resolve(path.dirname(process.execPath),"../node_modules");let pw;try{pw=require("playwright")}catch{pw=require(path.join(dependencies,"playwright"))}
(async()=>{const browser=await pw.chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe","/usr/bin/chromium"].find(p=>fs.existsSync(p)),args:["--disable-gpu"]});
try{const context=await browser.newContext({offline:true,viewport:{width:1330,height:900}}),pg=await context.newPage(),errors=[],external=[];
pg.on("pageerror",err=>errors.push(err.message));pg.on("request",req=>{if(/^https?:/.test(req.url()))external.push(req.url())});await pg.goto(pathToFileURL(file).href);await pg.waitForSelector("#plot svg");
const list=await pg.evaluate(()=>BOOK.map(e=>e.id)),report={count:list.length,modes:0,numerical_cases:0,rotation:[],failures:[],inactive_playback:[],offline_requests:external};
const aux=process.env.EN553691_AUX||path.join(root,"main.aux");
if(fs.existsSync(aux)){
  const labels=Object.fromEntries(Array.from(fs.readFileSync(aux,"utf8").matchAll(/\\newlabel\{fig:([^}]+)\}\{\{([^}]+)\}/g),m=>[m[1],m[2]]));
  const entries=await pg.evaluate(()=>BOOK);
  for(const {id,number} of entries)if(number!==labels[id])report.failures.push([id,"figure-number",number,labels[id]]);
  report.figure_numbers=entries.length;
}
if(new Set(list).size!==list.length)report.failures.push(["duplicate-navigation"]);
for(const id of ["dec1","dec2","dec3","dec4"]){
  const anchor=pg.locator('#nav a[href="#'+id+'"]');
  if(!(await anchor.count())){report.failures.push([id,"missing-link"]);continue}
  await anchor.evaluate(a=>a.closest("details").open=true);
  await anchor.click();
  await pg.waitForFunction(id=>location.hash==="#"+id&&current===id,id);
  const ok=await pg.evaluate(id=>{
    const {ch,number}=BOOK.find(e=>e.id===id);
    return d("meta").textContent==="第 "+ch+" 章　/　图 "+number &&
           d("nav").querySelector('[aria-current="true"]').hash==="#"+id;
  },id);
  if(!ok)report.failures.push([id,"navigation-target"]);
}
for(const id of list){let info=await pg.evaluate(id=>{show(id);const m=modules[id],val=Object.fromEntries(m.params.map(p=>[p.key,p.initial])),low=Object.fromEntries(m.params.map(p=>[p.key,p.lo])),high=Object.fromEntries(m.params.map(p=>[p.key,p.hi])),n=Math.max(1,m.modes.length),fail=[],fixed=[],rotatable=[];
function checkGeometry(svg,j,stage){
  for(const m of svg.matchAll(/<(?:circle|ellipse)\b[^>]*?\s(?:r|rx|ry)="([^"]*)"/g)){
    if(!m[1].trim()||!Number.isFinite(Number(m[1]))||Number(m[1])<0){fail.push([j,stage,"invalid radius",m[1]]);break}
  }
}
for(let j=0;j<n;j++){try{const ref=render(id,val,j,.625),first=render(id,val,j,0),end=render(id,val,j,1);checkGeometry(first.svg,j,0);checkGeometry(end.svg,j,1);if(ref.svg===first.svg&&ref.svg===end.svg)fixed.push(j);if(ref.rotatable)rotatable.push(j);
for(const [v,step] of [[low,.37],[high,.75],[val,.625]]){const ans=render(id,v,j,step);checkGeometry(ans.svg,j,step);if(/NaN|Infinity|undefined/.test(ans.svg)||!ans.svg.includes("<path")||!ans.note||/NaN|Infinity|undefined/.test(ans.note))fail.push([j,step,String(ans.note).slice(0,80)])}
}catch(e){fail.push([j,e.message])}}
return {n,fail,fixed,rotatable};
},id);report.modes+=info.n;report.numerical_cases+=info.n*5;report.failures.push(...info.fail.map(a=>[id,...a]));report.inactive_playback.push(...info.fixed.map(a=>[id,a]));
if(info.rotatable.length){const menu=pg.locator("#model");if(await menu.count())await menu.selectOption(String(info.rotatable[0]));await pg.waitForTimeout(35);const chart=pg.locator("#plot"),before=await chart.innerHTML();await chart.focus();await pg.keyboard.press("ArrowLeft");await pg.waitForTimeout(45);if(before===(await chart.innerHTML()))report.failures.push([id,"rotation"]);await chart.scrollIntoViewIfNeeded();const box=await chart.boundingBox(),previous=await chart.innerHTML();const x=box.x+box.width*.30,y=box.y+box.height*.45;await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x+22,y+12,{steps:3});await pg.mouse.up();await pg.waitForTimeout(45);if(previous===(await chart.innerHTML()))report.failures.push([id,"pointer rotation"]);report.rotation.push(id)}
if(await pg.locator("#model").count()){const menu=pg.locator("#model");if(info.n>1)await menu.selectOption("1");await pg.waitForTimeout(25)}
const slider=pg.locator("#fields input").first();if(await slider.count()){await slider.focus();await pg.keyboard.press("ArrowRight");await pg.waitForTimeout(25)}
await pg.locator("#reset").click();if(await pg.locator("#progress").inputValue()!=="100")report.failures.push([id,"reset"]);console.log(id,info.n,info.fail.length)}
await pg.locator("#play").click();await pg.waitForTimeout(280);if(await pg.locator("#play").innerText()!=="暂停")report.failures.push(["play"]);await pg.locator("#play").click();const pos=await pg.locator("#progress").inputValue();await pg.waitForTimeout(160);if(pos!==await pg.locator("#progress").inputValue()||pos==="100")report.failures.push(["pause"]);await pg.locator("#reset").click();
for(const a of errors)report.failures.push(["page",a]);if(external.length)report.failures.push(["external",...external]);const nav=await pg.locator("#nav a").count();if(nav!==report.count)report.failures.push(["nav-count",nav]);
if(report.inactive_playback.length)report.failures.push(["inactive-playback",...report.inactive_playback]);
fs.mkdirSync(qa,{recursive:true});fs.writeFileSync(path.join(qa,"companion_validation.json"),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(report.failures.length)process.exitCode=1;
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});

