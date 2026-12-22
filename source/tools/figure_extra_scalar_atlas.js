// The horizontal slider selects a physical parameter inside the domain of each model.
// Formulae and displayed values are defined together so that a static panel has the same
// meaning as its interactive counterpart.
const atlasControl=(key,label,lo,hi,step,initial)=>({key,label,lo,hi,step,initial});
const scalarAtlasNames=["激光泵浦阈值","Logistic 与自催化","Gompertz 增长","水箱耗尽","平方根场的等待","立方根场的双侧离开","有限时间逃逸","分式场的两个折点","双曲正弦跨临界","互为倒数的交叉分支","根式叉形","五次退化叉形","五次饱和与滞后","平均场磁化","四分支构造","三角商与连续延拓","受迫标量振荡","余弦场与数值阶","三角函数与对数的交点","两个实根的自治流","余弦与抛物线交点","正弦场的简单零点","四次零点的单侧吸引","指数折叠","指数排水"];
function atlasScalarModel(n,u,w){
  const r=4*u-2, half=[0,3.2], full=[-2,2];
  switch(n){
    case 0: {
      const p=4*u;
      return {domain:half,f:x=>x*(p/(1+x)-1),eq:p>1?[0,p-1]:[0],label:"激光泵浦 p="+fmt(p)+"，n′=n[p/(1+n)−1]，阈值 p=1。",symbol:"n",fmax:2.8};
    }
    case 1: {
      const K=.5+2*u;
      return {domain:half,f:x=>x*(1-x/K),eq:[0,K],exact:(x,t)=>x===0?0:K/(1+(K/x-1)*exp(-t)),label:"N′=N(1−N/K)，K="+fmt(K)+"；自催化模型经时间与浓度缩放得到同一方程。",symbol:"N",fmax:3};
    }
    case 2: {
      const b=.5+1.5*u;
      return {domain:half,f:x=>x===0?0:-x*log(b*x),eq:[0,1/b],exact:(x,t)=>x===0?0:exp(log(b*x)*exp(-t))/b,label:"N′=−N log(bN)，b="+fmt(b)+"，平衡为 0 与 1/b。",symbol:"N",fmax:4};
    }
    case 3: {
      const C=.5+1.5*u;
      return {domain:half,f:x=>-C*sqrt(max(x,0)),eq:[0],exact:(h,t)=>max(0,sqrt(h)-C*t/2)**2,label:"h′=−C√h，C="+fmt(C)+"；初值 h₀ 的首次耗尽时刻为 2√h₀/C。",symbol:"h",fmax:3.5};
    }
    case 4: return {domain:[0,4],f:x=>sqrt(x),eq:[0],forcedStart:0,exact:(_,t)=>max(t-w,0)**2/4,label:"x′=√x，初值 0；等待 "+fmt(w)+" 后沿正支出发。",fmax:2.4};
    case 5: {
      const sign=u<.5?-1:1;
      return {domain:[-3,3],f:Math.cbrt,eq:[0],forcedStart:0,exact:(_,t)=>sign*((2/3)*max(t-w,0))**1.5,label:"x′=∛x，初值 0，等待 "+fmt(w)+" 后向"+(sign<0?"左":"右")+"离开；u=0.5 分开两种选择。",fmax:1.8};
    }
    case 6: return {domain:full,f:x=>x*x,eq:[0],exact:(x,t)=>x>0&&t>=1/x?NaN:x/(1-t*x),label:"x′=x²；正初值在 t=1/x₀ 逃逸，负初值渐近于零。",fmax:4.4};
    case 7: {
      const v=8*u-4, disc=v*v-4;
      const eq=disc<0?[]:disc===0?[v/2]:[(v-sqrt(disc))/2,(v+sqrt(disc))/2];
      return {domain:[-3,3],f:x=>x===0?NaN:x+1/x-v,eq,cuts:[0],label:"x′=x+1/x−r，r="+fmt(v)+"，定义域分为两个半轴；r=±2 为折点。",fmax:4};
    }
    case 8: return {domain:full,f:x=>r*r-Math.sinh(x)**2,eq:r===0?[0]:[-abs(Math.asinh(r)),abs(Math.asinh(r))],label:"x′=r²−sinh²x，r="+fmt(r)+"，±arsinh r 在 0 处交换稳定性。",fmax:4};
    case 9: {
      const v=.7*(2*u-1),a=(1+v)/(1-v),b=1/a;
      return {domain:[-.25,6],f:x=>(x-a)*(x-b),eq:a===b?[a]:[a,b],label:"x′=(x−a)(x−b)，r="+fmt(v)+"，a=(1+r)/(1−r)，b=1/a。",fmax:6};
    }
    case 10: {
      const v=2*u;
      return {domain:full,f:x=>x*(v-sqrt(1+x*x)),eq:v<=1?[0]:[-sqrt(v*v-1),0,sqrt(v*v-1)],label:"x′=x[r−√(1+x²)]，r="+fmt(v)+"，侧支在 r>1 产生。",fmax:3};
    }
    case 11: {
      return {domain:[-1.5,1.5],f:x=>r*x-x**5,eq:r<=0?[0]:[-(r**.25),0,r**.25],label:"x′=rx−x⁵，r="+fmt(r)+"。r>0 时，外支幅度为 r¹ᐟ⁴。",fmax:3};
    }
    case 12: {
      const v=u-.5,disc=1+4*v,q=[0];
      if(disc>=0)for(const z of [(1+sqrt(disc))/2,(1-sqrt(disc))/2])if(z>0)q.push(-sqrt(z),sqrt(z));
      return {domain:[-1.5,1.5],f:x=>v*x+x**3-x**5,eq:[...new Set(q)],label:"x′=rx+x³−x⁵，r="+fmt(v)+"；折点 r=−1/4，中央叉形 r=0。",fmax:1.8};
    }
    case 13: {
      const T=.25+1.5*u,f=x=>-T*x+Math.tanh(x);
      const eq=[0];
      if(T<1){let a=1e-8,b=1/T;for(let j=0;j<60;j++){let x=(a+b)/2;if(f(x)>0)a=x;else b=x}eq.push(-b,b)}
      return {domain:[-4.1,4.1],f,eq,label:"m′=−Tm+tanh m，T="+fmt(T)+"；T<1 有成对的稳定磁化态。",symbol:"m",fmax:3};
    }
    case 14: {
      const v=2*u-1;
      return {domain:full,f:x=>(x*x-v)*(x*x-2*v),eq:v<0?[]:v===0?[0]:[-sqrt(2*v),-sqrt(v),sqrt(v),sqrt(2*v)],label:"x′=(x²−r)(x²−2r)，r="+fmt(v)+"；正参数时四个简单根交替判稳。",fmax:4};
    }
    case 15: {
      const pole=[-3*PI/4,PI/4],rem=[-PI/4,3*PI/4],ext=u>=.5;
      return {domain:[-PI,PI],f:x=>Math.tan(x+PI/4),eq:ext?rem:[],cuts:ext?pole:pole.concat(rem),holes:ext?[]:rem,label:"x′=(1+sin 2x)/cos 2x。"+(ext?"连续延拓：可去点为排斥平衡。":"原定义域：可去点用空圈标记，极点处分段。")+" u=0.5 为两种定义的切换。",fmax:3};
    }
    case 16: return {domain:[-2,2],f:x=>x,ft:(t,x)=>x-sin(t),eq:[],defaultInitial:.5,exact:(x,t)=>(x-.5)*exp(t)+(sin(t)+cos(t))/2,label:"x′=x−sin t。左图绘当前时刻的速度，x₀=1/2 时解为 (sin t+cos t)/2。",fmax:3};
    case 17: return {domain:[-PI,PI],f:cos,eq:[-PI/2,PI/2],defaultInitial:0,label:"x′=cos x，x₀=0 的基准曲线为 arctan(sinh t)。",fmax:1.3};
    case 18: {
      const f=x=>sin(x)-log(abs(x));
      const root=(a,b)=>{for(let j=0;j<55;j++){const q=(a+b)/2;if(f(q)*f(a)<=0)b=q;else a=q}return(a+b)/2};
      return {domain:[-3.3,3.3],f,eq:[root(-1,-.1),root(1.5,2.7)],cuts:[0],label:"x′=sin x−log|x|；x=0 是定义域端点，左右的平衡分别排斥与吸引。",fmax:3};
    }
    case 19: return {domain:[-2.2,2.2],f:x=>x*x-1,eq:[-1,1],defaultInitial:.5,label:"x′=x²−1，−1 吸引，1 排斥；初值在两平衡之间时沿原坐标递减。",fmax:4};
    case 20: {
      const f=x=>cos(x)-x*x;
      let a=0,b=1;for(let j=0;j<50;j++){const q=(a+b)/2;if(f(q)>0)a=q;else b=q}
      return {domain:[-2,2],f,eq:[-b,b],label:"x′=cos x−x²，负根排斥、正根吸引，两平衡间沿增坐标方向运动。",fmax:3.8};
    }
    case 21: return {domain:[-4,4],f:sin,eq:[-PI,0,PI],label:"x′=sin x，f′(0)=1，原点附近的轨道沿两侧展开。",fmax:1.3};
    case 22: return {domain:[-1.5,1.5],f:x=>x**4,eq:[0],exact:(x,t)=>x===0?0:x>0&&t>=1/(3*x**3)?NaN:x/Math.cbrt(1-3*x**3*t),label:"x′=x⁴，零点两侧均向右，左侧吸引、右侧排斥。",fmax:3.2};
    case 23: {
      const v=2*u,f=x=>v-x-exp(-x),eq=[];
      if(v===1)eq.push(0);
      if(v>1){for(const pair of [[-4,0],[0,4]]){let [a,b]=pair;for(let j=0;j<50;j++){const q=(a+b)/2;if(f(a)*f(q)<=0)b=q;else a=q}eq.push((a+b)/2)}}
      return {domain:[-2,2.5],f,eq,label:"x′=r−x−e⁻ˣ，r="+fmt(v)+"；r=1 时两支在原点折叠。",fmax:3};
    }
    default: {
      const C=.5+1.5*u;
      return {domain:half,f:x=>-C*x,eq:[0],exact:(x,t)=>x*exp(-C*t),label:"h′=−Ch，C="+fmt(C)+"；正水位按指数衰减，由任一时刻的水位可反算初值。",symbol:"h",fmax:4};
    }
  }
}
function atlasIntervals(model){
  return [model.domain[0],...(model.cuts||[]).filter(x=>x>model.domain[0]&&x<model.domain[1]),model.domain[1]].sort((a,b)=>a-b);
}
function atlasOrbit(model,x,T){
  if((model.cuts||[]).some(q=>abs(x-q)<1e-9))return [];
  const [lo,hi]=model.domain, dt=T/600;
  const bounds=[-Infinity,...(model.cuts||[]),...model.eq,Infinity].sort((a,b)=>a-b);
  const lower=bounds.filter(q=>q<x-1e-12).at(-1),upper=bounds.find(q=>q>x+1e-12);
  const stationary=model.eq.some(q=>abs(x-q)<1e-10)&&!model.exact;
  const inComponent=v=>Number.isFinite(v)&&v>=lo&&v<=hi&&v>lower&&v<upper;
  const path=[[0,x]],x0=x;
  for(let j=1;j<=600;j++){
    let y;
    if(model.exact)y=model.exact(x0,j*dt);
    else if(stationary)y=x0;
    else{
      const k1=model.f(x),a=x+dt*k1/2;if(!inComponent(a))break;
      const k2=model.f(a),b=x+dt*k2/2;if(!inComponent(b))break;
      const k3=model.f(b),c=x+dt*k3;if(!inComponent(c))break;
      y=x+dt*(k1+2*k2+2*k3+model.f(c))/6;
      if(!inComponent(y))break;
    }
    if(!Number.isFinite(y)||y<lo||y>hi)break;
    x=y;path.push([j*dt,x]);
  }
  return path;
}
reg("scalaratlas",2,"标量模型的速度与时间轨迹",
  "选择系统，调节参数及初值，比较速度的过零方式与时间轨迹。等待滑块用于具有等待解的两个模型。",
  "初图为激光准静态方程 n′=n[p/(1+n)−1]，取 p=2.6。左图以横轴 n 定位零光子态和正平衡，右图给出同一泵浦下两个初值的时间轨迹。绿色实点和橙色空点标记吸引与排斥平衡，半稳定点用紫色标出。",
  [atlasControl("u","模型参数 u",0,1,.01,.65),atlasControl("v","初值在坐标窗的位置",0,1,.01,.25),atlasControl("w","起步前的等待时间",0,4,.05,1)],
  scalarAtlasNames,(s,P,mode,stage)=>{
    const model=atlasScalarModel(mode,P.u,P.w),[lo,hi]=model.domain,T=6,span=hi-lo;
    let x0=model.forcedStart??(lo+span*P.v);
    if(model.defaultInitial!==undefined){
      const center=model.defaultInitial;
      x0=P.v<=.25?lo+4*P.v*(center-lo):center+(P.v-.25)*(hi-center)/.75;
    }
    const getPath=x=>saved("scAtlas:"+mode+":"+P.u+":"+P.w+":"+x,()=>atlasOrbit(model,x,T));
    const path=getPath(x0),current=path[min(path.length-1,Math.floor(600*stage))],time=current?.[0]??T*stage;
    const f=model.ft?x=>model.ft(time,x):model.f;
    const name=model.symbol||"x";
    const left=axes(s,0,[lo,hi],[-model.fmax,model.fmax],name,name+"′","速度与平衡");
    const right=axes(s,1,[0,T],[lo,hi],"t",name,"时间轨迹");
    const parts=atlasIntervals(model),gap=span*.0001;
    for(let j=1;j<parts.length;j++){
      const a=parts[j-1]+(j>1?gap:0),b=parts[j]-(j<parts.length-1?gap:0);
      left.line(grid(a,b,190).map(x=>[x,f(x)]),blue);
      const marks=[a,...model.eq.filter(x=>x>a&&x<b).sort((x,y)=>x-y),b];
      for(let k=1;k<marks.length;k++){
        const mid=(marks[k-1]+marks[k])/2,sign=Math.sign(f(mid)),h=min(span/18,(marks[k]-marks[k-1])*.25)*sign;
        if(h)left.arrow([mid-h,0],[mid+h,0],ink,4);
      }
    }
    for(const x of model.eq.filter(v=>v>=lo&&v<=hi)){
      const eps=span*1e-5,below=x>lo?Math.sign(f(x-eps)):null,above=x<hi?Math.sign(f(x+eps)):null;
      const incoming=(below===null||below>0)&&(above===null||above<0),out=(below===null||below<0)&&(above===null||above>0);
      left.dot([x,0],incoming?green:out?orange:purple,4,out?"white":incoming?green:purple);
      right.line([[0,x],[T,x]],gray,.75,"3 4");
    }
    for(const x of model.holes||[])left.dot([x,0],gray,3.5,"white");
    const show=(points,color)=>{const upto=points.filter(p=>p[0]<=T*stage);right.line(upto,color);if(upto.length)right.dot(upto.at(-1),color,2.8)};
    if(mode===0)show(getPath(2.55),green);
    show(path,blue);
    if(current && stage<1)left.dot([current[1],f(current[1])],purple,3.5);
    s.note=model.label+" "+(path.length?"初值 "+name+"₀="+fmt(x0,3)+"。":"所选初值位于定义域的缺口。");
  });

const circleAtlasNames=["幂次响应与锁相","固定圆支和两次折叠","八个简单平衡","两个半稳定平衡","周期势的四个驻点","旋转圆环上的微珠","Josephson 结的平均电压","正弦回复与周期势"];
const wrapAtlasAngle=x=>((x+PI)%TAU+TAU)%TAU-PI;
function atlasResponse(x,alpha){
  const q=wrapAtlasAngle(x);
  return Math.sign(q)*PI/2*(1-abs(1-2*abs(q)/PI)**alpha);
}
function atlasCircleModel(mode,p,alpha){
  const shift=mode===0?PI*(2*p-1):2*(2*p-1);
  if(mode===0){
    const f=x=>shift-atlasResponse(x,alpha),eq=[];
    if(abs(shift)<PI/2){
      if(abs(shift)<1e-12)eq.push(0,-PI);
      else{
        const q=(1-2*abs(shift)/PI)**(1/alpha),sg=Math.sign(shift);
        eq.push(sg*PI/2*(1-q),sg*PI/2*(1+q));
      }
    }else if(abs(abs(shift)-PI/2)<1e-12)eq.push(Math.sign(shift)*PI/2);
    return {f,eq,label:"φ′=Δ−Hα(φ)，Δ="+fmt(shift,3)+"，α="+fmt(alpha)+"。锁相边界 |Δ|=π/2。",height:4};
  }
  if(mode===1){
    const mu=2*p-.5, f=x=>sin(x)*(mu-sin(x)**2),eq=[-PI,0];
    if(mu>0&&mu<=1){const a=Math.asin(sqrt(mu));eq.push(a,PI-a,-a,-PI+a)}
    return {f,eq,label:"θ′=sin θ (μ−sin²θ)，μ="+fmt(mu)+"；μ=0 处为叉形，μ=1 处为两个鞍结。",height:1.7};
  }
  if(mode===2)return {f:x=>cos(x)*sin(3*x),eq:[-PI,-2*PI/3,-PI/2,-PI/3,0,PI/3,PI/2,2*PI/3],label:"θ′=cos θ sin(3θ)：每个简单根处方向翻转，八段开弧交替。",height:1.15};
  if(mode===3)return {f:x=>cos(x)**2,eq:[-PI/2,PI/2],label:"θ′=cos²θ；环流 π，两处零点均从增角上游吸引。",height:1.15};
  if(mode===4)return {f:x=>cos(x)*sin(x),eq:[-PI,-PI/2,0,PI/2],label:"θ′=cos θ sin θ；V=cos²θ/2，0、π 排斥，±π/2 吸引。",height:.7};
  if(mode===5){
    const g=2*p+.2,eq=[-PI,0];if(g>1){const a=Math.acos(1/g);eq.push(-a,a)}
    return {f:x=>sin(x)*(g*cos(x)-1),eq,label:"θ′=sin θ (γ cos θ−1)，γ="+fmt(g)+"；γ=1 为最低点对称破缺的阈值。",height:2.1};
  }
  if(mode===6){
    const eq=[];if(abs(shift)<=1){const a=Math.asin(shift);eq.push(a,wrapAtlasAngle(PI-a))}
    const voltage=abs(shift)<=1?0:Math.sign(shift)*sqrt(shift*shift-1);
    return {f:x=>shift-sin(x),eq,label:"过阻尼 Josephson 结 φ′=i−sin φ，i="+fmt(shift)+"，平均电压 V̄/(Ic R)="+fmt(voltage,3)+"。",height:3.5};
  }
  const k=.3+1.7*p;
  return {f:x=>-k*sin(x),eq:[-PI,0],label:"θ′=−k sin θ，k="+fmt(k)+"；周期势 V=−k cos θ，原点为势阱。",height:2.1};
}
reg("circleatlas",3,"周期响应的零点与圆周运动",
  "比较同一相位差在不同响应曲线下的锁定、漂移与临界运动；可切换到圆环、超导结和各类周期场。",
  "初图为 φ′=Δ−Hα(φ)，取 Δ=0.44π、α=2。左图同时给出 α=1.5、2、3 的速度曲线以及所选指数的吸引、排斥根。右图从同一提升角 φ₀=−π/2 出发比较三条相位轨迹，实线对应 α=2，虚线给另两种峰形。",
  [atlasControl("u","驱动或分岔参数的位置",0,1,.01,.72),atlasControl("alpha","峰形指数 α",1,3,.05,2),atlasControl("v","初始角 θ₀/π",-1,1,.02,-.5)],
  circleAtlasNames,(s,P,mode,stage)=>{
    const model=atlasCircleModel(mode,P.u,P.alpha),init=PI*P.v,T=10;
    const xplot=axes(s,0,[-PI,PI],[-model.height,model.height],"角度（弧度）","角速度","一周的速度与零点");
    const variants=mode===0?[...new Set([1.5,3,P.alpha])].sort((a,b)=>a===P.alpha?1:b===P.alpha?-1:a-b):[P.alpha];
    const tracks=variants.map(alpha=>{
      const item=atlasCircleModel(mode,P.u,alpha);
      const path=saved("cirAtlas:"+mode+":"+P.u+":"+alpha+":"+P.v,()=>ode((t,[x])=>[item.f(x)],[init],.0125,800).map(([x],i)=>[i*.0125,x]));
      const active=alpha===P.alpha,c=active?blue:alpha===1.5?orange:green;
      xplot.func(item.f,c,360,active?2.1:1.3,active?"":"5 4");
      return {path,active,c};
    });
    const eq=[...new Set(model.eq.map(x=>Math.round(wrapAtlasAngle(x)*1e8)/1e8))].sort((a,b)=>a-b);
    for(const q of eq){
      const l=model.f(q-.001),r=model.f(q+.001);
      const attracts=l>0&&r<0,repels=l<0&&r>0,c=attracts?green:repels?orange:purple;
      xplot.dot([q,0],c,3.8,repels?"white":c);
    }
    const dividers=[-PI,...eq.filter(v=>v>-PI+1e-6&&v<PI-1e-6),PI];
    for(let j=1;j<dividers.length;j++){
      const a=dividers[j-1],b=dividers[j],q=(a+b)/2,d=Math.sign(model.f(q))*min(.18,(b-a)/5);
      xplot.arrow([q-d,0],[q+d,0],gray,4);
    }
    const vals=tracks.flatMap(k=>k.path.map(v=>v[1]));
    const yplot=axes(s,1,[0,T],[min(-1,Math.floor(min(...vals))),max(1,Math.ceil(max(...vals)))],"t","连续提升角","同一初始角的时间演化");
    for(const k of tracks){
      const p=k.path.slice(0,1+Math.floor(stage*(k.path.length-1)));
      yplot.line(p,k.c,k.active?2.1:1.3,k.active?"":"5 4");
      if(k.active){yplot.dot(p.at(-1),blue,3);const x=wrapAtlasAngle(p.at(-1)[1]);xplot.dot([x,model.f(x)],blue,3)}
    }
    s.note=model.label+" θ₀="+fmt(init,3)+"。"+(mode===0?"蓝色实线为当前指数，橙色虚线为 α=1.5、绿色虚线为 α=3（与当前指数重合时以实线显示）。":"");
  });
