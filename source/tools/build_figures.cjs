/* Rebuild vector figures, mathematical captions and the offline companion. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const here=__dirname,root=path.dirname(here),figdir=path.join(root,"figures"),output=path.join(process.env.EN553691_OUTPUT_DIR?path.resolve(process.env.EN553691_OUTPUT_DIR):path.join(root,"output"),"Interactive_Companion.html");
const read=p=>fs.readFileSync(p,"utf8").replace(/^\uFEFF/,"");
const initial=["plot_engine.js","figures_scalar.js","figure_spectral_sheets.js","figures_plane.js","figures_cycles.js","figures_chaos.js"];
const extra=fs.readdirSync(here).filter(f=>/^figures?_.*\.js$/.test(f)&&!initial.includes(f)).sort();
const source=[...initial,...extra].map(f=>read(path.join(here,f))).join("\n");
const ctx=vm.createContext({console});vm.runInContext(source+"\nglobalThis.Models=modules; globalThis.Render=render;",ctx);
const mods=ctx.Models;
const special={"′":"^{\\prime}","″":"^{\\prime\\prime}","²":"^{2}","³":"^{3}","⁴":"^{4}","⁵":"^{5}","⁶":"^{6}","⁷":"^{7}","⁸":"^{8}","⁹":"^{9}","ⁿ":"^{n}","⁻":"^{-}","₀":"_{0}","₁":"_{1}","₂":"_{2}","₃":"_{3}","ₙ":"_{n}","ᵢ":"_{i}","ⱼ":"_{j}","₊":"_{+}","₋":"_{-}","μ":"\\mu","γ":"\\gamma","Δ":"\\Delta","δ":"\\delta","τ":"\\tau","θ":"\\theta","ω":"\\omega","φ":"\\varphi","π":"\\pi","α":"\\alpha","β":"\\beta","λ":"\\lambda","σ":"\\sigma","ρ":"\\rho","ε":"\\varepsilon","↦":"\\mapsto","→":"\\to","−":"-","≤":"\\le","≥":"\\ge","±":"\\pm","∈":"\\in","√":"\\surd","⌊":"\\lfloor","⌋":"\\rfloor","∞":"\\infty","×":"\\times","⁺":"^{+}","≈":"\\approx","η":"\\eta","ψ":"\\psi","ν":"\\nu","κ":"\\kappa"};
const subs=Object.fromEntries(Array.from("₀₁₂₃₄₅₆₇₈₉ₙᵢⱼ₊₋ₓ").map((v,i)=>[v,Array.from("0123456789nij+-x")[i]]));
const supers=Object.fromEntries(Array.from("⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻ˣᐟ⁄").map((v,i)=>[v,Array.from("0123456789n+-x//")[i]]));
function mathText(s){
 const keys=Object.keys({...special,...subs,...supers}).join("");
 const run=new RegExp("["+keys+"A-Za-z0-9()[\\],./+=*<>|]+(?: +["+keys+"A-Za-z0-9()[\\],./+=*<>|]+)*","gu");
 return s.replace(run,token=>{if(!Array.from(token).some(v=>special[v]||subs[v]||supers[v]||"=<>".includes(v)))return token;
 let converted="";const chars=Array.from(token);for(let i=0;i<chars.length;i++){const v=chars[i];
 if(Object.hasOwn(subs,v)||Object.hasOwn(supers,v)){const map=Object.hasOwn(subs,v)?subs:supers;let group=map[v];while(i+1<chars.length&&Object.hasOwn(map,chars[i+1]))group+=map[chars[++i]];
 converted+=(map===subs?"_{":"^{")+group+"}";continue}
 converted+=Object.hasOwn(special,v)?special[v]+" ":v}
 converted=converted.replace(/(?<![A-Za-z])(cos|sin|log|exp|Re)(?![A-Za-z])/g,"\\operatorname{$1}");
 return "\\("+converted+"\\)"});
}
// TikZ figures retain their own print geometry and captions. Their interactive
// counterparts use the same fig:<id> destination, including S.* in solutions.
const browserFigures=Object.values(mods).filter(m=>!m.tikz);
const wantHTML=process.argv.includes("--html-only");
const onlyPaper=process.argv.includes("--figures-only");
if(wantHTML&&onlyPaper)throw Error("Choose one output type.");
if(!wantHTML&&!onlyPaper){
  fs.mkdirSync(figdir,{recursive:true});
  const captions=browserFigures.map(m=>"\\SetBookCaption{"+m.id+"}{"+mathText(m.cap.replace(/零流线/g,"零倾线"))+"}").join("\n")+"\n";
  const registry=path.join(figdir,"registry.tex");
  if(!fs.existsSync(registry)||read(registry).replace(/\r\n/g,"\n")!==captions)fs.writeFileSync(registry,captions);
}
const realNum={};
const aux=process.env.EN553691_AUX||path.join(root,"main.aux");
if(fs.existsSync(aux))for(const m of read(aux).matchAll(/\\newlabel\{fig:([^}]+)\}\{\{([^}]+)\}/g))realNum[m[1]]=m[2];
const book=[];
for(let ch=1;ch<=11;ch++){
  const f=path.join(root,"chapters","ch"+String(ch).padStart(2,"0")+".tex");
  if(!fs.existsSync(f))continue;
  const data=read(f).replace(/\\input\{[^}]*ch05-velocity\}/g,"\\BookFig{nullcline}").replace(/\\input\{[^}]*ch09-levels\}/g,"\\BookFig{fractal}");
  const chapter=data.match(/\\chapter\{([^}]+)\}/)?.[1]||"";
  let sec=0,idx=0;
  for(const m of data.matchAll(/\\(section|BookFig)\{([^}]+)\}/g)){
    if(m[1]==="section"){sec++;idx=0;continue}
    idx++;
    const id=m[2];
    if(!mods[id])throw Error("Missing interactive module "+id);
    book.push({id,ch,chapter,number:realNum[id]||[ch,sec,idx].join(".")});
  }
  for(const {id} of Object.values(mods).filter(m=>m.tikz&&m.ch===ch)){
    book.push({id,ch,chapter,number:realNum[id]||"?"});
  }
}
if(!book.length)throw Error("No chapter figure references");
const unresolved=book.filter(e=>!realNum[e.id]).map(e=>e.id);const unused=Object.keys(mods).filter(k=>!book.some(e=>e.id===k));console.log("Models",Object.keys(mods).length,"/ book uses",book.length,"/ provisional labels",unresolved.length,"/ awaiting placement",unused.join(","));
const comp=read(path.join(here,"companion_template.html")).replace("/* FIGURE_SOURCES */",()=>source.replace(/零流线/g,"零倾线")).replace("/* BOOK_NAV */",()=>"const BOOK = "+JSON.stringify(book)+";");
if(wantHTML&&(unresolved.length||unused.length)&&!process.argv.includes("--preview"))throw Error("Final HTML requires a numbered placement for every registered figure: "+[...unresolved,...unused].join(","));
if(!onlyPaper){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,comp)}
if(wantHTML)process.exit(0);
const dep=path.resolve(path.dirname(process.execPath),"../node_modules");let playwright;try{playwright=require("playwright")}catch{playwright=require(path.join(dep,"playwright"))}
(async()=>{const args=process.argv.slice(2).filter(a=>!a.startsWith("--"));const selected=args.length?args:browserFigures.map(m=>m.id);
for(const id of selected)if(mods[id]?.tikz)throw Error("The print source of "+id+" is TikZ.");
const exe=process.env.CHROME_BIN||["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe","/usr/bin/chromium","/usr/bin/google-chrome"].find(p=>fs.existsSync(p));const browser=await playwright.chromium.launch({executablePath:exe,headless:true,args:["--disable-gpu"]});const pg=await browser.newPage({viewport:{width:840,height:330}});
try{for(const id of selected){const mod=mods[id];if(!mod)throw Error("Unknown module "+id);const defaults=Object.fromEntries(mod.params.map(p=>[p.key,p.initial]));const result=ctx.Render(id,defaults,0,1);if(/NaN|Infinity/.test(result.svg))throw Error("Non-finite geometry "+id);
await pg.setContent('<html><head><meta charset="utf-8"><style>@page{size:840px 330px;margin:0}*{margin:0;padding:0}body{font-size:0;line-height:0}svg{width:840px;height:330px;display:block}</style></head><body>'+result.svg.replace(/零流线/g,"零倾线")+'</body></html>');await pg.evaluate(()=>document.fonts.ready);
await pg.pdf({path:path.join(figdir,id+".pdf"),printBackground:true,preferCSSPageSize:true,margin:{top:0,left:0,right:0,bottom:0}});console.log(id)}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});

