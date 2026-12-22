"use strict";
const PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,abs,exp,log,min,max,pow,atan2}=Math;
const blue="#155984", orange="#bb572a", green="#178274", gray="#637589", purple="#795a99", ink="#233745", pale="#c4d1d5";
const fmt=(n,d=2)=>Number(n.toFixed(d)).toString(), clamp=(v,a,b)=>max(a,min(b,v));
const grid=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const ring=(r,c=[0,0],n=160)=>grid(0,TAU,n).map(t=>[c[0]+r*cos(t),c[1]+r*sin(t)]);
const escapeXML=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
function pathString(pts){return pts.map((p,i)=>(i?'L':'M')+fmt(p[0],2)+','+fmt(p[1],2)).join('')}
class Scene{
 constructor(){this.items=[];this.clips=0;this.note="";this.camera=[-.70,.43]}
 line(p,c=ink,w=1.6,dash="",fill="none"){if(p.length<2)return;this.items.push('<path d="'+pathString(p)+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linejoin="round" stroke-linecap="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>')}
 dot(p,r=3,c=blue,fill=c){this.items.push('<circle cx="'+fmt(p[0])+'" cy="'+fmt(p[1])+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="1.5"/>')}
 rect(x,y,w,h,fill,c="none"){this.items.push('<rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" fill="'+fill+'" stroke="'+c+'"/>')}
 txt(x,y,s,size=12,anchor='start',color=ink,bold=false){this.items.push('<text x="'+fmt(x)+'" y="'+fmt(y)+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+color+'"'+(bold?' font-weight="600"':'')+'>'+escapeXML(s)+'</text>')}
 startClip(x,y,w,h){const id="cl"+(++this.clips);this.items.push('<defs><clipPath id="'+id+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath></defs><g clip-path="url(#'+id+')">')}
 endClip(){this.items.push("</g>")}
 svg(){return '<svg xmlns="http://www.w3.org/2000/svg" width="840" height="330" viewBox="0 0 840 330" font-family="Arial,Microsoft YaHei,sans-serif" role="img"><rect width="840" height="330" fill="white"/>'+this.items.join("")+'</svg>'}
}
function axes(s,side,rx,ry,xlabel,ylabel,title,{equal=false,xTicks,labelY=ylabel==='h'?26:36}={}){
 const left=side?478:62, right=side?809:393, top=40,bottom=266;
 let w=right-left,h=bottom-top, X=left,Y=top;
 if(equal){let scale=min(w/(rx[1]-rx[0]),h/(ry[1]-ry[0]));const nw=(rx[1]-rx[0])*scale,nh=(ry[1]-ry[0])*scale; X+=(w-nw)/2;Y+=(h-nh)/2;w=nw;h=nh}
 const point=([x,y])=>[X+(x-rx[0])/(rx[1]-rx[0])*w,Y+h-(y-ry[0])/(ry[1]-ry[0])*h];
 const clipped=fn=>{s.startClip(X-.5,Y-.5,w+1,h+1);fn();s.endClip()};
 const line=(pts,c=blue,width=2,dash='')=>{clipped(()=>{let seg=[];for(const p of pts){if(!p||p.some(q=>!Number.isFinite(q)||abs(q)>1e7)){if(seg.length>1)s.line(seg,c,width,dash);seg=[]}else seg.push(point(p))}if(seg.length>1)s.line(seg,c,width,dash)})};
 const dot=(p,c=orange,r=3,fill=c)=>{if(p[0]>=rx[0]&&p[0]<=rx[1]&&p[1]>=ry[0]&&p[1]<=ry[1])s.dot(point(p),r,c,fill)};
 const dots=(ps,c=blue,r=1.25)=>{clipped(()=>{let d='';for(const p of ps)if(p.every(Number.isFinite)&&p[0]>=rx[0]&&p[0]<=rx[1]&&p[1]>=ry[0]&&p[1]<=ry[1]){const [a,b]=point(p);d+='M'+fmt(a,1)+','+fmt(b,1)+'h.01'}s.items.push('<path d="'+d+'" stroke="'+c+'" stroke-width="'+(2*r)+'" stroke-linecap="round"/>')})};
 const ticks=(range,n=4)=>{const base=(range[1]-range[0])/n,mag=10**Math.floor(Math.log10(base));let step=[1,2,2.5,5,10].map(v=>v*mag).sort((a,b)=>abs(a-base)-abs(b-base))[0];return grid(Math.ceil(range[0]/step)*step,Math.floor(range[1]/step)*step,max(1,Math.floor(range[1]/step)-Math.ceil(range[0]/step))).filter((x,i,a)=>i===0||abs(x-a[i-1])>1e-8)};
 s.txt((left+right)/2,21,title,16,'middle',ink,true);
 for(const x of xTicks||ticks(rx)){let [u]=point([x,0]);s.line([[u,Y],[u,Y+h]],abs(x)<1e-8?pale:'#e6ebec',.8);s.txt(u,Y+h+16,fmt(x),11,'middle',gray)}
 for(const y of ticks(ry)){let [,v]=point([0,y]);s.line([[X,v],[X+w,v]],abs(y)<1e-8?pale:'#e6ebec',.8);s.txt(X-6,v+4,fmt(y),11,'end',gray)}
 s.line([[X,Y],[X,Y+h],[X+w,Y+h]],gray,1);s.txt(X+w/2,311,xlabel,14,'middle');s.txt(X-4,labelY,ylabel,13,'end');
 function arrow(p,q,c=gray,size=4){if(p[0]===q[0]&&p[1]===q[1])return;if(q.some((v,i)=>v<[rx,ry][i][0]||v>[rx,ry][i][1]))return;const a=point(p),b=point(q),ang=atan2(b[1]-a[1],b[0]-a[0]);s.line([a,b],c,1);s.line([[b[0]-size*cos(ang-.55),b[1]-size*sin(ang-.55)],b,[b[0]-size*cos(ang+.55),b[1]-size*sin(ang+.55)]],c,1.45)}
 return {scene:s,rx,ry,point,line,dot,dots,arrow,clipped,X,Y,w,h,func:(fn,c=blue,n=200,width=2,dash='')=>line(grid(...rx,n).map(x=>[x,fn(x)]),c,width,dash)};
}
function field(a,f){for(const x of grid(...a.rx,12).slice(1,-1))for(const y of grid(...a.ry,9).slice(1,-1)){const [vx,vy]=f(0,[x,y]);const sx=(a.rx[1]-a.rx[0])/a.w,sy=(a.ry[1]-a.ry[0])/a.h,mag=Math.hypot(vx/sx,vy/sy);if(mag>1e-8){const dx=vx/mag*5,dy=vy/mag*5;a.arrow([x-dx,y-dy],[x+dx,y+dy],pale,2.5)}}}
function ode(f,q,h,n,bound=200){let t=0,path=[q.slice()];function offset(z,k,b){return z.map((x,i)=>x+b*k[i])}for(let i=0;i<n;i++){const a=f(t,q),b=f(t+h/2,offset(q,a,h/2)),c=f(t+h/2,offset(q,b,h/2)),d=f(t+h,offset(q,c,h));q=q.map((x,j)=>x+h*(a[j]+2*b[j]+2*c[j]+d[j])/6);if(q.some(x=>!Number.isFinite(x)||abs(x)>bound))break;t+=h;path.push(q)}return path}
const cache=new Map();function saved(key,fn){if(cache.has(key))return cache.get(key);if(cache.size>65)cache.delete(cache.keys().next().value);const val=fn();cache.set(key,val);return val}
function trajectory(a,q,c=blue,stage=1){let n=clamp(Math.round(stage*(q.length-1)),0,q.length-1);const p=q.slice(0,n+1);a.line(p,c,2);if(n){for(const i of [.25,.67].map(t=>Math.floor(n*t)))if(i+1<p.length)a.arrow(p[i],p[i+1],c,5);a.dot(p[n],c,2.4)}}
function roots(f,a,b,n=300){let out=[],x=a,y=f(x);for(const z of grid(a,b,n).slice(1)){let v=f(z);if(abs(y)<1e-9)out.push(x);if(y*v<0){let l=x,r=z;for(let j=0;j<35;j++){let mid=(l+r)/2;if(f(l)*f(mid)<=0)r=mid;else l=mid}out.push((l+r)/2)}x=z;y=v}if(abs(y)<1e-9)out.push(x);return out.filter((x,i)=>!i||abs(x-out[i-1])>1e-5)}
function proj(s,side,ranges,names,title){
 s.rotatable=true;
 const cx=side?637:214,cy=151, [az,el]=s.camera,scale=80;
 const norm=(v,i)=>2*(v-ranges[i][0])/(ranges[i][1]-ranges[i][0])-1;
 function coords(p){const [x,y,z]=p.map(norm),u=cos(az)*x-sin(az)*y,v=sin(az)*x+cos(az)*y;return [cx+scale*u,cy+scale*(sin(el)*v-cos(el)*z),cos(el)*v+sin(el)*z]}
 const p=q=>coords(q).slice(0,2);
 const line=(q,c=blue,w=1.8,dash='')=>s.line(q.filter(v=>v.every(Number.isFinite)).map(p),c,w,dash);
 s.txt(cx,21,title,16,'middle',ink,true);
 const origin=ranges.map(r=>r[0]);function axes3(){s.txt(cx,311,names.map((n,i)=>n+' ∈ ['+fmt(ranges[i][0])+', '+fmt(ranges[i][1])+']').join('    '),10.3,'middle',gray);for(let k=0;k<3;k++){let q=origin.slice();q[k]=ranges[k][1];line([origin,q],gray,1.2);let u=p(q),v=p(origin);let dx=u[0]-v[0],dy=u[1]-v[1];let length=Math.hypot(dx,dy);s.txt(u[0]+10*dx/length,clamp(u[1]+12*dy/length+4,35,278),names[k],12,dx>5?'start':dx< -5?'end':'middle',ink,true);s.items[s.items.length-1]=s.items.at(-1).replace('<text ','<text paint-order="stroke" stroke="white" stroke-width="3" stroke-linejoin="round" ')}}
 const tick=(axis,val,label,c=gray)=>{const q=origin.slice();q[axis]=val;const u=p(q);s.dot(u,1.4,c);s.txt(u[0]-4,u[1]-4,label,10,"end",c)};
 const surface=(sheets)=>{const faces=[];for(const spec of sheets){let {u,v,fn,c}=spec;for(let i=1;i<u.length;i++)for(let j=1;j<v.length;j++){let corners=[[u[i-1],v[j-1]],[u[i],v[j-1]],[u[i],v[j]],[u[i-1],v[j]]];let pts=corners.map(([a,b])=>fn(a,b));if(pts.some(q=>!q||q.some(x=>!Number.isFinite(x))))continue;let co=pts.map(coords),d=co.reduce((a,b)=>a+b[2],0)/4;faces.push([d,co,c instanceof Function?c((u[i]+u[i-1])/2,(v[j]+v[j-1])/2):c])}}
 faces.sort((a,b)=>a[0]-b[0]);for(const [,poly,col] of faces){const pts=poly.map(q=>q.slice(0,2));s.line([...pts,pts[0]],col[1],.48,"",col[0])}};
 return {line,point:p,axes3,tick,surface,dot:(q,c=blue,r=3)=>s.dot(p(q),r,c)};
}
function eqPoints(a,rs,f){for(const x of rs){const h=1e-4,left=f(x-h),right=f(x+h);if(left*right>0){const [u,v]=a.point([x,0]);a.dot([x,0],purple,4,"white");a.scene.items.push('<path d="M'+u+','+(v-4)+'a4,4 0 0,'+(left>0?'0':'1')+' 0,8Z" fill="'+purple+'"/>')}else{const stable=left>0&&right<0;a.dot([x,0],stable?green:orange,4,stable?green:"white")}}}
const COLORSURF=[[ "#96c7d9","#5894ac"],["#f3bea2","#c07750"],["#bbd9cb","#77aa95"]];
const modules={};
function reg(id,ch,title,desc,cap,params,modes,draw){modules[id]={id,ch,title,desc,cap,params,modes,draw}}
function render(id,values,mode=0,stage=1,camera){const s=new Scene();if(camera)s.camera=camera;modules[id].draw(s,values,mode,stage);return {svg:s.svg(),note:s.note,rotatable:Boolean(s.rotatable)}}

