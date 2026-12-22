reg("absorber", 8, "耗散椭球与吸收球",
  "改变 Lorenz 参数 r，旋转三维椭球，并在经线截面读出球内能量增减的分界。",
  "取 σ=10、b=8/3、r=28，记 d=r+σ。绿色椭球是 W′=0 的曲面，W=[x²+y²+(z−d)²]/2；椭球内部 W 增加，外部减少。蓝色网线表示以 (0,0,d) 为心的一个吸收球。右图取 x=0 截面，标出两个不同的中心。",
  [param("r","控制参数 r",.5,40,.5,28)],[],(s,{r},mode,stage)=>{
    const sigma=10,b=8/3,d=r+sigma,c=min(2*sigma,2,b);
    const R=1.03*d*sqrt(b/c), a=d*sqrt(b/sigma)/2, e=d*sqrt(b)/2, zc=d/2;
    const z=proj(s,0,[[-R,R],[-R,R],[d-R,d+R]],["x","y","z"],"能量漂移的零曲面");
    const sph=(u,v,rx,ry,rz,h)=>[rx*cos(v)*cos(u),ry*cos(v)*sin(u),h+rz*sin(v)];
    z.surface([{u:grid(0,TAU,28),v:grid(-PI/2,PI/2,14),fn:(u,v)=>sph(u,v,a,e,zc,zc),c:COLORSURF[2]}]);
    for(const angle of [0,PI/3,2*PI/3])z.line(grid(0,TAU,160).map(t=>[R*cos(t)*cos(angle),R*cos(t)*sin(angle),d+R*sin(t)]),blue,.8);
    z.line(grid(0,TAU,140).map(t=>[R*cos(t),R*sin(t),d]),blue,.8,"3 3");z.axes3();
    const axis=axes(s,1,[-1.08*R,1.08*R],[d-1.08*R,d+1.08*R],"y","z","子午截面 x=0",{equal:true});
    axis.line(grid(0,TAU,160).map(t=>[e*cos(t),zc+zc*sin(t)]),green,2);
    axis.line(grid(0,TAU,160).map(t=>[R*cos(t),d+R*sin(t)]),blue,2);
    axis.dot([0,d],blue,3);axis.dot([0,zc],green,3);
    const ang=TAU*stage,p=[R*cos(ang),d+R*sin(ang)];axis.dot(p,orange,3.5);
    s.note="吸收半径 R="+fmt(R,2)+"；橙点处 W′="+fmt(-(p[0]**2)-b*(p[1]-zc)**2+b*d*d/4,2)+"。";
  });

reg("activescales",10,"活动尺度与黏性耗散",
  "在双对数坐标中改变 Reynolds 数，以相同长度单位比较注入尺度、耗散尺度和可分辨单元数。",
  "左图横轴为 log₁₀(kL)，纵轴为归一化能量密度的常用对数，惯性区斜率为 −5/3；竖线取 kη=1。右图以 log₁₀(Re) 为横轴，展示尺度比 L/η 与三维尺度单元数 (L/η)³ 的常用对数，两条直线的斜率分别是 3/4 与 9/4。归一化系数取 1。",
  [param("logRe","log₁₀(Re)",1,7,.05,4)],["惯性区与活动尺度","单一剪切模态的黏性衰减"],(s,{logRe},mode,stage)=>{
    const Re=10**logRe,kd=.75*logRe;
    if(mode===0){
      const a=axes(s,0,[0,5.5],[-9.8,.5],"log₁₀(kL)","log₁₀(E/E₀)","惯性区尺度律");
      a.line([[0,0],[kd,-5*kd/3]],blue,2.5);a.line([[kd,-9.8],[kd,.5]],purple,1.5,"4 3");
      const b=axes(s,1,[0,7],[0,16.5],"log₁₀(Re)","常用对数","尺度比与单元数");
      b.func(x=>.75*x,green); b.func(x=>2.25*x,orange);
      b.dot([logRe,kd],green,3.5);b.dot([logRe,2.25*logRe],orange,3.5);
      const x=kd*stage;a.dot([x,-5*x/3],orange,3);s.note="L/η≈"+(Re**.75).toExponential(2)+"，活动单元数≈"+(Re**2.25).toExponential(2)+"。";
    }else{
      const a=axes(s,0,[0,TAU],[-1.1,1.1],"y","uₓ/U","周期剪切速度剖面");
      const b=axes(s,1,[0,3],[0,1.04],"νk²t","相对幅值 / 能量","单 Fourier 模态");
      const t=3*stage,k=2;
      a.func(y=>sin(k*y),gray,250,1.1,"4 3");a.func(y=>exp(-t)*sin(k*y),blue,250,2.2);
      b.func(q=>exp(-q),blue);b.func(q=>exp(-2*q),orange);b.dot([t,exp(-t)],blue);b.dot([t,exp(-2*t)],orange);
      s.note="对周期剪切场 u=(U sin(ky),0,0)，对流项恒为零。取 UL/ν=Re、kL=2，当前 tU/L="+fmt(t*Re/4,1)+"。";
    }
  });
