/* Rebuild the two print figures or render each registered view for inspection. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const modules = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'figure_spectral_sheets.js'),'utf8'), {
  modules,
  reg: (id,ch,title,desc,cap,params,modes,draw) => { modules[id]={title,params,modes,draw}; },
  param: (key,label,lo,hi,step,initial) => ({key,label,lo,hi,step,initial}),
  fmt: (value,digits=2) => +value.toFixed(digits)
});
const paths = require.resolve.paths('playwright') || [];
paths.push(path.resolve(path.dirname(process.execPath),'../node_modules'));
const pw=require(require.resolve('playwright',{paths}));
async function make(){
  const choices=[process.env.CHROME_BIN,'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'];
  const executablePath=choices.find(file=>file && fs.existsSync(file));
  const browser=await pw.chromium.launch({headless:true,executablePath,args:['--disable-gpu']});
  try{
    const page=await browser.newPage({viewport:{width:800,height:340},deviceScaleFactor:1.5});
    const qa=process.argv[2]&&path.resolve(process.argv[2]);
    if(qa) fs.mkdirSync(qa,{recursive:true});
    const dir=path.join(root,'figures');
    fs.mkdirSync(dir,{recursive:true});
    for(const [id,model] of Object.entries(modules)){
      const values=Object.fromEntries(model.params.map(p=>[p.key,p.initial]));
      for(const [mode] of model.modes.entries()){
        if(mode && !qa)continue;
        const scene={camera:[-.7,.43]};model.draw(scene,values,mode,1);
        const svg=scene.svg();if(/NaN|Infinity|undefined/.test(svg))throw Error(id+'/'+mode);
        await page.setContent('<!doctype html><meta charset="utf-8"><style>@page{size:800px 340px;margin:0}html,body,svg{display:block;margin:0;width:800px;height:340px}text{font-family:Arial,"Microsoft YaHei","Noto Sans CJK SC",sans-serif}</style>'+svg);
        await page.evaluate(()=>document.fonts.ready);
        if(mode===0)await page.pdf({path:path.join(dir,id+'.pdf'),preferCSSPageSize:true,printBackground:true});
        if(qa)await page.screenshot({path:path.join(qa,id+'-'+mode+'.png')});
      }
    }
  } finally {await browser.close();}
}
make().catch(e=>{console.error(e);process.exitCode=1;});