reg("homorbit", 5, "鞍点同宿环及其局部切向",
  "沿解析分支追踪离鞍与归鞍方向，调节右图视窗观察鞍点切向。",
  "系统 x′=y−y³、y′=x−y² 的同宿环由辅助参数 s 的显式解给出。蓝色下支正向离开原点，橙色上支正向返回原点。左图沿用原坐标的独立刻度，右图按等比例放大鞍点邻域，虚线为两条特征切线。绿色标记为两个焦点。",
  [param("radius", "局部视窗半径", .15, 1.6, .025, .9)], [],
  (scene, {radius}, mode, stage) => {
    const end = roots(s => exp(s) * (cos(s) - sin(s)) - 1, 5 * PI / 4, 3 * PI / 2, 20)[0];
    function state(s, sign) {
      return [1 - exp(s) * cos(s), sign * sqrt(max(0, 1 - exp(s) * (cos(s) - sin(s))))];
    }
    // Concentrate samples close to both endpoints for the square-root branch.
    const parameters = grid(0, PI, 420).map(a => end * (1 - cos(a)) / 2);
    const outbound = parameters.map(s => state(s, -1));
    const inbound = [...parameters].reverse().map(s => state(s, 1));
    const whole = axes(scene, 0, [-3, 38], [-5.3, 5.3], "x", "y", "同宿环与两处焦点");
    const zoom = axes(scene, 1, [-radius,radius], [-radius,radius], "x", "y", "鞍点邻域与特征切线", {equal:true});
    [[-1,-1],[1,-1]].forEach(([sx,sy]) => {
      zoom.line([[sx*radius,sy*radius],[-sx*radius,-sy*radius]], gray, 1, "4 3");
    });
    for (const panel of [whole,zoom]) {
      panel.line(outbound, blue, 2);
      panel.line(inbound, orange, 2);
      for (const s of [.42, 2.45, 3.45]) {
        panel.arrow(state(s,-1),state(s+.035,-1),blue,5);
        panel.arrow(state(s,1),state(s-.035,1),orange,5);
      }
      panel.dot([0,0], ink, 3);
      panel.dot([1,1], green, 2.7);
      panel.dot([1,-1], green, 2.7);
    }
    const progress = stage < .5 ? 2 * stage : 2 * (1-stage);
    const sign = stage < .5 ? -1 : 1;
    const cursor = state(end*progress, sign);
    whole.dot(cursor, purple, 4);
    zoom.dot(cursor, purple, 4);
    scene.note = "分支参数 s = " + fmt(end*progress,3) + "，转向参数 a = " + fmt(end,5) +
      "，同宿环过正 x 轴的横坐标为 " + fmt(state(end,1)[0],3) + "。";
  });

reg("predhopf", 7, "捕食系统的正平衡与振荡",
  "固定资源水平 b=4，改变捕食者自限参数 a，沿实际零倾线比较振荡的出现。",
  "左图的橙线为 y=(4−x)(1+x)，绿线为 y=x/[a(1+x)]。蓝线从正平衡右侧出发，按原方程正向积分；右图追踪同一初值的两种群。临界值为 a=1/12。",
  [param("a","自限参数 a",.058,.115,.0002,1/15)], [],
  (scene,{a},mode,stage) => {
    const b=4, xmax=4.3, ymax=13;
    const xs=roots(x=>a*(b-x)*(1+x)**2-x,0,b,180)[0];
    const ys=xs/(a*(1+xs));
    const fieldAt=(_, [x,y])=>[x*(b-x-y/(1+x)), y*(x/(1+x)-a*y)];
    const phase=axes(scene,0,[0,xmax],[0,ymax],"x","y","零倾线、平衡与正时间轨道");
    field(phase,fieldAt);
    phase.line(grid(0,b,180).map(x=>[x,(b-x)*(1+x)]),orange,1.8);
    phase.func(x=>x/(a*(1+x)),green,240);
    const path=saved("predhopf:"+a,()=>ode(fieldAt,[xs+.45,ys],.045,3200,40));
    trajectory(phase,path,blue,stage); phase.dot([xs,ys],purple,4);
    const times=axes(scene,1,[0,144],[0,ymax],"t","种群","两个种群的同步时间序列");
    for(const j of [0,1]) {
      const samples=path.filter((_,i)=>i%4===0).map((p,i)=>[i*.18,p[j]]);
      trajectory(times,samples,j?green:blue,stage);
    }
    scene.note="正平衡约为 ("+fmt(xs,3)+"，"+fmt(ys,3)+")。在正平衡右侧取初值 (x*+0.45，y*)，积分至 t=144。";
  });

reg("lissajous",7,"双频相位与 Lissajous 投影",
  "选择频率比并延长观察时间，比较环面绕行投影后的交叉与区域覆盖。",
  "横纵坐标分别为 sin t 和 sin(ωt)。左图为代表时间段的双频投影，右图的两条时间线给出相同轨道的横、纵分量。ω=5/3 时的最小周期为 6π；无理频率比的投影闭包为整个方形。",
  [param("T","时间上限",6,160,.5,32)],["5/3","√2","π","黄金比"],
  (scene,{T},mode,stage)=>{
    const omega=[5/3,sqrt(2),PI,(1+sqrt(5))/2][mode];
    const points=grid(0,T,Math.ceil(T*28)).map(t=>[t,sin(t),sin(omega*t)]);
    const phase=axes(scene,0,[-1.05,1.05],[-1.05,1.05],"sin t","sin(ωt)","双频信号的平面投影",{equal:true});
    trajectory(phase,points.map(p=>[p[1],p[2]]),blue,stage);
    const times=axes(scene,1,[0,T],[-1.18,1.18],"t","分量","同一运动的两个坐标信号");
    trajectory(times,points.map(p=>[p[0],p[1]]),blue,stage);
    trajectory(times,points.map(p=>[p[0],p[2]]),orange,stage);
    scene.note="初始相位均为 0，ω = "+fmt(omega,6)+"，当前观察至 t = "+fmt(T*stage,2)+"。";
  });
