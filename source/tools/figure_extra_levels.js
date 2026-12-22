reg("levelgeometry", 1, "水平集、穿越与能量衰减",
  "从同一初值观察阻尼对轨道与能量的作用，改变阻尼后比较相邻两次穿过正横轴的位置。",
  "初值取 (2,0)。左图虚线为能量等于 4 的椭圆，蓝线是有阻尼时的轨线，箭头给出运动方向。右图蓝线画有阻尼时的能量，虚线画无阻尼时的恒定能量。绿色点对应绕行一周后回到正横轴的时刻，橙点对应当前时刻。静态图取 ε=0.18 和 0≤t≤2π，橙点位于 t=2π。",
  [param("eps","阻尼系数 ε",0,.6,.01,.18)], [], (s,{eps},mode,stage)=>{
    const orbit=(t,damping)=>[2*exp(-damping*t)*cos(2*t),-exp(-damping*t)*sin(2*t)];
    const energy=t=>4*exp(-2*eps*t);
    const end=TAU*stage;
    const plane=axes(s,0,[-2.35,2.35],[-1.48,1.48],"x","y","轨线与初始能量层",{equal:true});
    const time=axes(s,1,[0,TAU],[0,4.5],"t","H","随时间变化的能量");
    plane.line(grid(0,PI,201).map(t=>orbit(t,0)),gray,1.7,"5 4");
    time.line([[0,4],[TAU,4]],gray,1.7,"5 4");
    const times=grid(0,end,Math.max(2,Math.ceil(350*stage)));
    plane.line(times.map(t=>orbit(t,eps)),blue,2.4);
    time.line(times.map(t=>[t,energy(t)]),blue,2.4);
    for(const t of [.42,1.33,2.55,4.12]){
      if(t+.06<=end)plane.arrow(orbit(t,eps),orbit(t+.06,eps),blue,6);
    }
    if(end>=PI){
      plane.dot(orbit(PI,eps),green,4);
      time.dot([PI,energy(PI)],green,4);
    }
    plane.dot(orbit(end,eps),orange,3.4);
    time.dot([end,energy(end)],orange,3.4);
    s.note="t = "+fmt(end)+"，H = "+fmt(energy(end),3)+"；每次回到正横轴时，横坐标乘以 "+fmt(exp(-eps*PI),3)+"。";
  });
