// Model families shared by the phase portrait and its time trace.
function oscillationModelPanel(scene, model, stage) {
  const left = axes(scene, 0, model.rx, model.ry, model.labels[0], model.labels[1], model.title);
  field(left, model.flow);
  if (model.background) model.background(left);
  const path = saved(model.key, () => ode(model.flow, model.initial, model.step, model.steps, 500));
  const phase = model.phase || (point => point);
  const last = Math.round(stage * (path.length-1));
  if (model.wrap) {
    let segment = [phase(path[0])];
    for (let i=1; i<=last; i++) {
      const pt=phase(path[i]), prev=segment[segment.length-1];
      if (Math.abs(pt[0]-prev[0]) > Math.PI || (model.doubleWrap && Math.abs(pt[1]-prev[1]) > Math.PI)) {
        left.line(segment, blue, 2);
        segment=[];
      }
      segment.push(pt);
    }
    if(segment.length>1) left.line(segment,blue,2);
    left.dot(phase(path[last]),orange,3);
  } else {
    trajectory(left, path, blue, stage);
  }
  left.dot(phase(path[0]),green,3);
  const values = path.map((pt,i) => [i*model.step,model.signal(pt)]);
  const low = Math.min(...values.map(pair=>pair[1])), high = Math.max(...values.map(pair=>pair[1]));
  const pad = Math.max(.05, (high-low)*.1);
  const right = axes(scene,1,[0,Math.max(.05,(path.length-1)*model.step)],[low-pad,high+pad],"t",model.signalLabel,model.signalTitle);
  trajectory(right,values,orange,stage);
  scene.note = model.detail+"　初值 ("+model.initial.map(v=>fmt(v,2)).join("，")+")，当前 t = "+fmt(last*model.step,2)+"。";
}
function oscChart(id, title, flow, initial, rx, ry, labels, signal, signalLabel, signalTitle, detail, step, steps, background) {
  return {key:id,title,flow,initial,rx,ry,labels,signal,signalLabel,signalTitle,detail,step,steps,background};
}
reg("oscillatoratlas",6,"平面振荡与单调量","选择系统并调节模型参数，比较原坐标轨道和同一解的时间信号。",
  "初图取 Selkov 方程 a=0.08、b=0.60，蓝线从 (0.45,1.75) 出发，绿色与橙色曲线分别给出两条零倾线，右图记录 x(t)。其余模型分别显示电路的累积阻尼、通量权重、能量耗散及圆环的行进方向。",
  [param("q","参数调节量 q",0,1,.01,.5)],["Selkov 振荡","Liénard 电路","指数 Dulac 乘子","四次能量","双圆与反向旋转","梯度积分因子","Duffing 频移","三条不变直线","两参数捕获环"],(scene,{q},mode,stage)=>{
    let model;
    if(mode===0){
      const a=.08,b=.4+.4*q;
      model=oscChart("selkov"+q,"Selkov 浓度流",(_, [x,y])=>[-x+(a+x*x)*y,b-(a+x*x)*y],
        [.45,1.75],[0,2],[0,3.4],["x","y"],p=>p[0],"x","浓度与时间",
        "a = 0.08，b = "+fmt(b,2)+"，平衡横坐标 x*=b",.035,2200,
        panel=>{panel.func(x=>x/(a+x*x),green);panel.func(x=>b/(a+x*x),orange);panel.dot([b,b/(a+b*b)],purple,3)});
    } else if(mode===1){
      const mu=.2+3.6*q,h=x=>mu*(x*x*x/3-x);
      model=oscChart("lienard"+q,"累积阻尼坐标",(_, [x,w])=>[w-h(x),-x],[1.8,0],[-2.6,2.6],[-4.2,4.2],["x","w"],
        ([x,w])=>w-h(x),"x′","原速度与时间","μ = "+fmt(mu,2)+"，绿色曲线 w=μ(x³/3−x)，橙线为 x′(t)",.015,1650,
        panel=>panel.func(h,green));
    } else if(mode===2){
      const y0=.15+.55*q;
      model=oscChart("dulacEx"+q,"指数权重与轨道",(_, [x,y])=>[y,-x-y+x*x+y*y],[.1,y0],[-.85,1.25],[-1,1],["x","y"],
        ([x])=>-Math.exp(-2*x),"div(BF)","沿轨道的加权散度","B=e⁻²ˣ，加权散度为 −e⁻²ˣ；q 改变起始纵坐标",.018,850);
    } else if(mode===3){
      const y0=.15+.7*q;
      model=oscChart("quartE"+q,"严格下降的四次能量",(_, [x,y])=>[-x-6*y,-y-4*x*x*y+4*x*x*x],[.9,y0],[-1.5,1.5],[-.9,1.1],["x","y"],
        ([x,y])=>x**4+3*y*y,"V","能量与时间","V=x⁴+3y²；q 改变起始纵坐标",.012,800);
    } else if(mode===4){
      const r0=.38+1.57*q;
      model=oscChart("tworings"+q,"两个极限环与旋向",
        (_, [x,y])=>{const u=x*x+y*y,h=(1-u)*(4-u),w=2-u;return[h*x-w*y,h*y+w*x]},
        [r0,0],[-2.25,2.25],[-2.25,2.25],["x","y"],p=>Math.hypot(...p),"r","半径与时间",
        "r₀ = "+fmt(r0,2)+"；r=1 逆时针吸引，r=2 顺时针排斥",.012,850,panel=>{panel.line(ring(1),green,1.4);panel.line(ring(2),orange,1.4,"4 3")});
    } else if(mode===5){
      const y0=.1+.8*q;
      model=oscChart("gradInt"+q,"势函数的正积分因子",(_, [x,y])=>[Math.exp(-x)*(-x+2*y),Math.exp(-x)*(2*x-y)],
        [.65,y0],[-.6,4.5],[-.6,4.5],["x","y"],([x,y])=>(x*x+y*y)/2-2*x*y,"V","沿轨道的势值",
        "B=eˣ，V=(x²+y²)/2−2xy；q 改变起始纵坐标",.025,750);
    } else if(mode===6){
      const eps=.03+.35*q;
      model=oscChart("duffShift"+q,"幅值与振荡频率",(_, [x,v])=>[v,-x-eps*x**3],[1.4,0],[-1.7,1.7],[-1.9,1.9],["x","v"],
        p=>p[0],"x","保守位移振荡","ε = "+fmt(eps,2)+"，幅值 A=1.4，一阶频率 1+3εA²/8",.018,1300);
    } else if(mode===7){
      const y0=.1+.7*q;
      model=oscChart("invarThree"+q,"不变直线与流向",(_, [x,y])=>[x*x-y-1,y*(x-2)],[.3,y0],[-1.8,2.8],[-1.4,3.6],["x","y"],
        p=>p[0],"x","水平位置与时间","绿色、橙色、紫色直线为 y=0、y=3x−3、y=x+1",.012,700,
        panel=>{panel.func(()=>0,green);panel.func(x=>3*x-3,orange);panel.func(x=>x+1,purple)});
    } else {
      const a=.8,b=.05+.40*q;
      model=oscChart("annTwo"+q,"顺时针环带",(_, [x,y])=>[y+a*x*(1-2*b-x*x-y*y),-x+a*y*(1-x*x-y*y)],
        [.62,0],[-1.25,1.25],[-1.25,1.25],["x","y"],p=>Math.hypot(...p),"r","半径与时间",
        "a=0.8，b="+fmt(b,2)+"，内半径 √(1−2b)，外半径 1",.025,800,
        panel=>{panel.line(ring(Math.sqrt(1-2*b)),green,1.4,"4 3");panel.line(ring(1),orange,1.4,"4 3")});
    }
    oscillationModelPanel(scene,model,stage);
  });

function oscAngle(theta) {
  return Math.atan2(Math.sin(theta),Math.cos(theta));
}
reg("bifatlas",7,"平面分岔的模型与观测量","切换平衡分支、浓度振荡、受驱旋转与双相位模型，调节参数查看相图和时间曲线。",
  "初图的磁针系统取 K=0.60。绿色点为从 (0.68,−0.42) 出发的初值，两个紫点为叉形分出的稳定平衡。右图给出磁针夹角随时间的变化。其余模型对应不同的零倾线几何、周期振荡与相位锁定。",
  [param("q","参数调节量 q",0,1,.01,.5)],["双磁针","饱和反馈","浓度振荡","受力摆：旋转初值","受力摆：静止初值","双相位锁定","带符号三次阻尼","正弦对称分支","周期驱动电路","同步相位阵列"],(scene,{q},mode,stage)=>{
    let model;
    if(mode===0){
      const k=.2+.8*q;
      model=oscChart("magpair"+q,"双磁针的角坐标",(_, [x,y])=>[k*Math.sin(x-y)-Math.sin(x),k*Math.sin(y-x)-Math.sin(y)],
        [.68,-.42],[-2.2,2.2],[-2.2,2.2],["θ₁","θ₂"],([x,y])=>x-y,"θ₁−θ₂","角度差与时间",
        "K = "+fmt(k,2)+"，两个对称平衡支在 K=1/2 从原点分出",.035,1600,
        panel=>{panel.dot([0,0],ink,3);if(k>.5){const u=Math.acos(1/(2*k));panel.dot([u,-u],purple,4);panel.dot([-u,u],purple,4)}});
    } else if(mode===1){
      const a=.45+.7*q,b=.55;
      model=oscChart("genePair"+q,"反馈曲线与平衡分支",(_, [x,y])=>[-a*x+y,x*x/(1+x*x)-b*y],
        [1.35,1.6],[0,4.5],[0,2.7],["x","y"],p=>p[0],"x","产物水平与时间",
        "a = "+fmt(a,2)+"，b=0.55，阈值 ab=1/2",.035,1200,
        panel=>{panel.func(x=>a*x,green);panel.func(x=>x*x/(b*(1+x*x)),orange);panel.dot([0,0],ink,3);
          if(2*a*b<=1){for(const sign of [-1,1]){const x=(1+sign*Math.sqrt(1-4*a*a*b*b))/(2*a*b);panel.dot([x,a*x],purple,3)}}});
    } else if(mode===2){
      const a=10,b=2.5+2*q;
      model=oscChart("chemOsc"+q,"正象限浓度与零倾线",
        (_, [x,y])=>[a-x-4*x*y/(1+x*x),b*x*(1-y/(1+x*x))],[2.8,4.2],[0,5],[0,12],["x","y"],
        p=>p[0],"x","浓度与时间","a=10，b = "+fmt(b,2)+"，临界 b=3.5，平衡 (2,5)",.012,2700,
        panel=>{panel.line(grid(.13,5,210).map(x=>[x,(a-x)*(1+x*x)/(4*x)]),green,1.5);panel.func(x=>1+x*x,orange);panel.dot([2,5],purple,3)});
    } else if(mode===3 || mode===4){
      const beta=.30,gamma=.23+1.12*q;
      const f=(_, [x,y])=>[y,gamma-beta*y-Math.sin(x)];
      model=oscChart("pendOsc"+mode+q,"角度柱面的基本区间",f,mode===3?[.1,3.3]:[.1,0],[-Math.PI,Math.PI],[-1.2,6.5],["θ mod 2π","ν"],
        p=>p[1],"ν","角速度与时间","β=0.30，γ="+fmt(gamma,2)+"，提升角每增 2π 完成一圈",.025,1900,
        panel=>{if(gamma<=1){const th=Math.asin(gamma);panel.dot([th,0],purple,3);panel.dot([Math.PI-th,0],ink,3)}});
      model.wrap=true;model.phase=([x,y])=>[oscAngle(x),y];
    } else if(mode===5){
      const k=.3+1.5*q, w1=2,w2=1;
      const f=(_, [x,y])=>[w1-k*Math.sin(x-y)/2,w2+k*Math.sin(x-y)/2];
      model=oscChart("lockingTorus"+q,"耦合相位的基本方形",f,[-.65,.35],[-Math.PI,Math.PI],[-Math.PI,Math.PI],["θ₁ mod 2π","θ₂ mod 2π"],
        ([x,y])=>x-y,"φ","连续提升的相差","ω₁=2，ω₂=1，K₁=K₂="+fmt(k/2,3)+"，相锁阈值 K₁+K₂=1",.035,900);
      model.wrap=true;model.doubleWrap=true;model.phase=([x,y])=>[oscAngle(x),oscAngle(y)];
    } else if(mode===6){
      const mu=-.1+.2*q;
      model=oscChart("cubclock"+q,"非均匀三次阻尼",(_, [x,y])=>[mu*x+y-x**3,-x+mu*y-2*y**3],
        [.43,.25],[-.52,.52],[-.52,.52],["x","y"],p=>Math.hypot(...p),"r","半径与时间",
        "μ = "+fmt(mu,2)+"，临界三次平均 −9/8",.025,1500);
    } else if(mode===7){
      const mu=-2.15+.30*q;
      model=oscChart("sinepf"+q,"对称分支与零倾线",(_, [x,y])=>[mu*x+y+Math.sin(x),x-y],[.1,.27],[-1.3,1.3],[-1.3,1.3],["x","y"],
        p=>p[0],"x","横坐标与时间","μ = "+fmt(mu,2)+"，叉形分岔发生于 μ=−2",.045,1300,
        panel=>{panel.func(x=>x,orange);panel.func(x=>-mu*x-Math.sin(x),green)});
    } else if(mode===8){
      const omega=.5+1.4*q, amplitude=1;
      model=oscChart("rcDrive"+q,"外力相位与响应",
        (_, [th,x])=>[omega,amplitude*Math.sin(th)-x],[0,1.1],[-Math.PI,Math.PI],[-1.45,1.45],["θ mod 2π","x"],
        p=>p[1],"x","驱动电路响应","A=1，ω="+fmt(omega,2)+"，绿线是精确周期响应",.028,1000,
        panel=>panel.func(th=>(Math.sin(th)-omega*Math.cos(th))/(1+omega*omega),green));
      model.wrap=true;model.phase=([th,x])=>[oscAngle(th),x];
    } else {
      const a=.55,omega=2.2+1.1*q;
      const flow=(_, [u,v])=>{const mean=(Math.sin(u)+Math.sin(v))/2;return [omega+a*Math.sin(u)+mean,omega+a*Math.sin(v)+mean]};
      model=oscChart("syncArray"+q,"两个结的耦合相位",flow,[.02,-.06],[-Math.PI,Math.PI],[-Math.PI,Math.PI],["φ₁ mod 2π","φ₂ mod 2π"],
        ([u,v])=>u-v,"φ₁−φ₂","同步附近的横向偏移","N=2，a=0.55，Ω="+fmt(omega,2)+"，绿色对角线为同步态",.016,1400,
        panel=>panel.func(th=>th,green));
      model.wrap=true;model.doubleWrap=true;model.phase=([u,v])=>[oscAngle(u),oscAngle(v)];
    }
    oscillationModelPanel(scene,model,stage);
  });

