const param=(key,label,lo,hi,step,initial)=>({key,label,lo,hi,step,initial});
const functions=(a,list)=>list.forEach(([f,c,n,w,d])=>a.func(f,c,n,w,d));
const square=(s,side,x,y,title,xl="x",yl="y")=>axes(s,side,x,y,xl,yl,title,{equal:true});
reg("scalar",2,"标量分岔与相线","调节 r 比较平衡根的数目、稳定性和分支的接触方式。","左图绘出向量场函数，实心圆表示吸引根，空心圆表示排斥根，半实圆表示单侧吸引的重根。右图横轴为参数，纵轴为平衡位置，绿色实线与橙色虚线分别表示吸引和排斥分支。初图取超临界叉形族。", [param("r","参数 r",-1.6,1.6,.01,.65)],["超临界叉形","鞍结","跨临界","次临界叉形","二次非完美分岔"],(s,{r},m,t)=>{
 const ymax=m===2||m===4?1.85:1.55;
 const ff=(x,u)=>[u*x-x**3,u-x*x,u*x-x*x,u*x+x**3,.18+u*x-x*x][m],a=axes(s,0,[-2,2],[-2,2],"x","f(x)","向量场与平衡点",{labelY:25}), b=axes(s,1,[-1.65,1.65],[-ymax,ymax],"r","x*","参数分支");
 const rr=m===0?(r>0?[-sqrt(r),0,sqrt(r)]:[0]):
          m===1?(r<0?[]:r===0?[0]:[-sqrt(r),sqrt(r)]):
          m===2?(r===0?[0]:[min(0,r),max(0,r)]):
          m===3?(r<0?[-sqrt(-r),0,sqrt(-r)]:[0]):
          [(r-sqrt(r*r+.72))/2,(r+sqrt(r*r+.72))/2];
 a.func(x=>ff(x,r));
 const cuts=[-2,...rr,2];
 for(let i=1;i<cuts.length;i++){
   const l=cuts[i-1],h=cuts[i],n=max(1,Math.round((h-l)/.30));
   const span=(h-l)/n;
   for(let j=0;j<n;j++){
     const x=l+(j+.5)*span,d=.055*Math.sign(ff(x,r));
     if(span>.24)a.arrow([x-d,0],[x+d,0],gray);
   }
 }
 eqPoints(a,rr,x=>ff(x,r));
 b.line([[r,-ymax],[r,ymax]],gray,1,"3 4");
 const branch=(pts,stable)=>{let seg=[],st=null;for(const [u,x] of pts){const q=stable(u,x);if(q!==st&&seg.length){b.line(seg,q?orange:green,2,q?'5 3':'');seg=seg.slice(-1)}seg.push([u,x]);st=q}b.line(seg,st?green:orange,2,st?'':'5 3')};
 const xx=grid(-1.55,1.55,240),uu=grid(-1.65,1.65,220);const stab=(u,x)=>(ff(x+1e-5,u)-ff(x-1e-5,u))<0;
 if([0,2,3].includes(m))branch(uu.map(u=>[u,0]),stab);
 if(m===0||m===1||m===3)branch(xx.map(x=>[(m===3?-1:1)*x*x,x]),stab);
 if(m===2)branch(uu.map(u=>[u,u]),stab);if(m===4)for(const sg of [-1,1])branch(uu.map(u=>[u,(u+sg*sqrt(u*u+.72))/2]),stab);
 rr.forEach(x=>b.dot([r,x],blue));const sol=ode((_,[x])=>[ff(x,r)],[.45],.016,350,2);
 const x=sol[Math.floor((sol.length-1)*t)][0];
 if(rr.every(z=>abs(x-z)>.1))a.dot([x,0],blue,3);
 else if(t<1)a.dot([x,0],blue,7,"none");
 s.note="r = "+fmt(r)+(rr.length?"，平衡根 x* = "+rr.map(x=>fmt(x,3)).join("，"):"，平衡集 ∅")+"。";
});
reg("cusp",2,"尖点平衡面","改变线性系数 r，比较三次平衡曲面、折叠边界及固定参数截面。","左图对方程 x′=h+rx−x³ 以 (r,h,x) 描出 h=x³−rx，折叠轨迹为 r=3x²、h=−2x³。右图在给定 r 处沿 h 方向读出平衡分支与折点。",[param("r","截面 r",-.8,1.5,.02,.9)],[],(s,{r},m,t)=>{
 const z=proj(s,0,[[-1,1.5],[-2.4,2.4],[-1.35,1.35]],["r","h","x"],"三次平衡曲面");
 const f=(u,x)=>{let h=x**3-u*x;return abs(h)<=2.4?[u,h,x]:null};
 z.surface([{u:grid(-1,1.5,16),v:grid(-1.35,1.35,29),fn:f,c:(u,x)=>COLORSURF[3*x*x>u?0:1]}]);z.line(grid(-.70,.70,150).map(x=>[3*x*x,-2*x**3,x]),purple,2);
 z.line(grid(-1.33,1.33,160).map(x=>f(r,x)).filter(Boolean),ink,2);z.axes3();
 const b=axes(s,1,[-2,2],[-1.4,1.4],"h","x*","固定 r 的平衡分支");for(const [i,c] of [[-1,green],[1,orange]]){let pts=[];for(const x of grid(-1.4,1.4,250)){if(i*(r-3*x*x)>=0)pts.push([x**3-r*x,x]);else{b.line(pts,c,2,i===1?'5 3':'');pts=[]}}b.line(pts,c,2,i===1?'5 3':'')}if(r>=0)for(const x of [-sqrt(r/3),sqrt(r/3)])b.dot([x**3-r*x,x],purple);const x=-1.2+2.4*t;b.dot([x**3-r*x,x],blue);s.note=r>0?"两折点间距 Δh = "+fmt(4*(r/3)**1.5,3):"截面上的平衡位置随 h 单调增加。"
});
reg("budworm",2,"虫群增长与滞后","拖动由虫口密度和容量参数化的平衡曲面，沿固定容量截取折叠分支。","左图将正平衡 r=x/[(1+x²)(1−x/k)] 描为 (k,r,x) 曲面；固定 k 时，绿色支上 r 随 x 递增，平衡吸引。橙色支上 r 随 x 递减，平衡排斥。右图在选定的 k 处截取分支，k > 3√3 时两个折点标出滞后阈值。交互图可切换到自然增长与捕食曲线。",[param("r","增长率 r",.24,.8,.005,.54),param("k","容量 k",5,14,.1,10)],["三维平衡曲面","增长与捕食"],(s,{r,k},m,t)=>{
 const f=x=>r*x*(1-x/k)-x*x/(1+x*x),a=m?axes(s,0,[0,k],[0,2.2],"x","速率","增长与捕食"):null,b=axes(s,1,[.2,.9],[0,k],"r","x*","平衡分支与参数截面");
 const eq=roots(f,0,k);
 if(m){a.func(x=>r*x*(1-x/k),green);a.func(x=>x*x/(1+x*x),orange)}else{
 const z=proj(s,0,[[5,14],[.2,.9],[0,12]],["k","r","x"],"正平衡曲面及容量截线");
 const rate=(u,x)=>x/((1+x*x)*(1-x/u));z.surface([{u:grid(5,14,24),v:grid(.001,.92,65),fn:(u,v)=>{const x=u*v,rr=rate(u,x);return rr>=.2&&rr<=.9&&x<=12?[u,rr,x]:null},c:(u,v)=>{const x=u*v;return COLORSURF[rate(u,x+.0001)>rate(u,x-.0001)?2:1]}}]);
 let seg=[];for(const x of grid(.001,k*.95,350)){const rr=rate(k,x);if(rr<.2||rr>.9||x>12){z.line(seg,ink,1.8);seg=[]}else seg.push([k,rr,x])}z.line(seg,ink,1.8);for(const x of eq)if(x>.01)z.dot([k,r,x],purple,3);z.axes3()}
 if(m)for(const x of eq)a.dot([x,r*x*(1-x/k)],blue);
 const g=x=>x/((1+x*x)*(1-x/k)),der=x=>1-x*x+2*x**3/k;
 const turns=roots(der,0,k).filter(u=>u>1e-6&&u<k-1e-6);if(abs(k-3*sqrt(3))<1e-7&&!turns.length)turns.push(sqrt(3));
 const cuts=[0,...turns,k-.001];for(let j=0;j<cuts.length-1;j++){const left=cuts[j],right=cuts[j+1],isStable=der((left+right)/2)>0;b.line(grid(left,right,160).map(x=>[g(x),x]),isStable?green:orange,2,isStable?'':'5 3')}
 b.line([[.2,0],[.9,0]],orange,1.5,'5 3');b.line([[r,0],[r,k]],gray,1,'5 3');for(const x of turns)b.dot([g(x),x],purple,3.5);for(const x of eq){const stable=x>0&&der(x)>0;b.dot([r,x],stable?green:orange,3.1,stable?green:"white")}const cursorX=.1+(min(k-.3,7)-.1)*t;if(t<.9999)b.dot([g(cursorX),cursorX],blue,3);const q=ode((_,[x])=>[f(x)],[.4],.085,1000);let v=q[Math.floor((q.length-1)*t)][0];if(m)a.dot([v,r*v*(1-v/k)],purple,3);s.note="平衡密度 x* = "+eq.map(x=>fmt(x,3)).join("，");
});
reg("circle",3,"圆周相流与通过时间","比较圆周上的匀速、非匀速、二次谐波与带等待解的圆周方程。","左图在单位圆上按角速度绘出方向，右图显示角度提升随时间的变化。初图取 θ′=a−sin θ。a 接近 1 时，θ=π/2 邻域的运动减慢。",[param("a","驱动／转速 a",.1,2,.01,1.08),param("w0","零相位的等待时间",0,3,.1,1.3),param("w1","半圈处的等待时间",0,3,.1,.7)],["非匀速转动","二次谐波 sin(2θ)","匀速转动","平方根场与等待"],(s,{a,w0,w1},m,t)=>{
 const f=x=>[a-sin(x),sin(2*x),a,sqrt(abs(sin(x)))][m], A=square(s,0,[-1.25,1.25],[-1.25,1.25],"圆周上的方向","cos θ","sin θ");
 const eq=m===1?[0,PI/2,PI,3*PI/2]:m===3?[0,PI]:
          m===0&&a<1?[Math.asin(a),PI-Math.asin(a)]:m===0&&a===1?[PI/2]:[];
 const point=q=>[cos(q),sin(q)];
 A.line(ring(1),gray,1);
 const cuts=eq.length?[...eq,eq[0]+TAU]:[0,TAU];
 for(let i=1;i<cuts.length;i++){
   const l=cuts[i-1],width=cuts[i]-l,n=max(1,Math.round(16*width/TAU));
   for(let j=0;j<n;j++){
     const q=l+(j+.5)*width/n,d=min(.05,width/(4*n))*Math.sign(f(q));
     A.arrow(point(q-d),point(q+d),blue,5);
   }
 }
 eq.forEach((q,j)=>{
   if(m===3||m===0&&a===1)A.dot(point(q),purple,3.8);
   else{
     const stable=m===1?j%2===1:j===0;
     A.dot(point(q),stable?green:orange,4,stable?green:"white");
   }
 });
 let path,step=.02;if(m===3){
 const table=saved("sqrtCircleInv",()=>{const N=2400,ds=PI/N,theta=u=>PI*(1-cos(u))/2,dt=u=>(u<1e-10||u>PI-1e-10)?sqrt(PI):.5*PI*sin(u)/sqrt(sin(theta(u)));
 const times=[0],angles=[0];let sum=0;for(let i=1;i<=N;i++){const u=i*ds;sum+=ds*(dt(u-ds)+dt(u))/2;times.push(sum);angles.push(theta(u))}return {times,angles,H:sum}});
 function invert(v){let l=0,h=table.times.length-1;while(h-l>1){const j=(l+h)>>1;if(table.times[j]<=v)l=j;else h=j}return table.angles[l]+(v-table.times[l])/(table.times[h]-table.times[l])*(table.angles[h]-table.angles[l])}
 path=grid(0,16,800).map(v=>{let j=0;while(true){let w=j%2?w1:w0;if(v<=w)return j*PI;v-=w;if(v<table.H)return j*PI+invert(v);v-=table.H;j++}})}else path=ode((_,[x])=>[f(x)],[m===1?.35:0],step,800).map(q=>q[0]);
 const b=axes(s,1,[0,16],[0,max(2,Math.ceil(max(...path)/2)*2)],"t","θ̃","角度的连续提升",{labelY:25});trajectory(b,path.map((x,i)=>[i*step,x]),blue,t);
 const th=path[Math.round((path.length-1)*t)];
 if(eq.some(q=>abs(sin((th-q)/2))<.052))A.dot(point(th),blue,7,"none");
 else A.dot(point(th),eq.length?blue:orange,4);
 const angle="当前提升角 θ̃ ≈ "+fmt(th,3)+"。";
 s.note=m===0&&a>1?"完整一周 T = 2π/√(a²−1) ≈ "+fmt(TAU/sqrt(a*a-1),3):
        m===1?"θ′=sin(2θ)，0 与 π 排斥，±π/2 吸引。"+angle:
        m===3?"θ′=√|sin θ|，在 0 与 π 分别等待 "+fmt(w0)+"、"+fmt(w1)+"，其间由分离积分反演。":angle;
});
reg("locking",3,"相位锁定与拍","沿失谐参数读取相位差或两频叠加的包络。","左图为相差方程 φ′=Δ−K sin φ 的速度，平衡根给出锁定相差。右图为相位提升的时间轨迹。交互图的双频模式将两个余弦信号之和及其包络绘在共同时间轴上。",[param("delta","失谐 Δ",.05,1.8,.01,.72),param("k","耦合 K",.2,1.5,.02,1)],["相位锁定","双频拍"],(s,{delta,k},m,t)=>{
 const a=axes(s,0,m?[0,28]:[-PI,PI],m?[-2.2,2.2]:[-2,3],m?"t":"φ",m?"A":"φ′",m?"叠加信号与包络":"相差速度与锁定根");if(m){a.func(x=>cos((1+delta/2)*x)+cos((1-delta/2)*x),blue,900);for(const sg of [-1,1])a.func(x=>sg*2*abs(cos(delta*x/2)),orange,400,1.3,"4 3");const b=axes(s,1,[0,28],[-1.2,1.2],"t","A","组成信号");for(const sg of [-1,1])trajectory(b,grid(0,28,800).map(x=>[x,cos((1+sg*delta/2)*x)]),sg<0?green:orange,t);s.note="拍周期 2π/Δ = "+fmt(TAU/delta,3);return}
 const f=x=>delta-k*sin(x);a.func(f);eqPoints(a,roots(f,-PI,PI),f);const path=ode((_,[x])=>[f(x)],[0],.03,1000);const b=axes(s,1,[0,30],[0,max(2,Math.ceil(path.at(-1)[0]))],"t","φ̃","相差提升");trajectory(b,path.map(([x],i)=>[i*.03,x]),green,t);s.note=abs(delta-k)<1e-9?"临界半稳定锁相差 φ*=π/2。":delta<k?"稳定锁相差 φ* = "+fmt(Math.asin(delta/k),3):"滑移平均角速度 = "+fmt(sqrt(delta*delta-k*k),3);
});
reg("inertia",3,"圆柱上的阻尼驱动摆","拖动圆柱比较角度周期识别与角速度；调整驱动和阻尼。","左图把 (cos θ,sin θ,ω) 画在圆柱面上，右图在实值角与角速度构成的平面上画出同一解的提升轨道。系统为 θ′=ω，ω′=I−sin θ−γω，初值 (0,1.8)。",[param("I","驱动 I",0,1.6,.01,.83),param("g","阻尼 γ",.15,1.5,.01,.42)],[],(s,{I,g},m,t)=>{
 const q=saved("pend"+I+","+g,()=>ode((_,[x,v])=>[v,I-sin(x)-g*v],[0,1.8],.022,1100));const zz=max(2.4,...q.map(p=>abs(p[1]))), z=proj(s,0,[[-1.1,1.1],[-1.1,1.1],[-zz,zz]],["cos θ","sin θ","ω"],"圆柱上的角速度");for(const h of [-zz,0,zz])z.line(ring(1).map(([x,y])=>[x,y,h]),pale,1);for(const th of grid(0,TAU,8))z.line([[-zz],[zz]].map(([v])=>[cos(th),sin(th),v]),pale,.7);const part=q.slice(0,1+Math.round((q.length-1)*t)).map(([x,v])=>[cos(x),sin(x),v]);z.line(part,blue);z.dot(part.at(-1),orange);z.axes3();const a=axes(s,1,[min(-1,...q.map(z=>z[0])),max(3,...q.map(z=>z[0]))],[-zz,zz],"θ̃","ω","角度提升平面");trajectory(a,q,blue,t);s.note="时间窗 0 ≤ t ≤ 24.2，初始角速度 ω(0)=1.8。"
});

