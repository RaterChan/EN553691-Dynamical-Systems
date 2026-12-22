// Two families of phase portraits assembled from explicit solutions and named vector fields.
reg("linearapps", 4, "线性初值、耦合与串联电路",
  "调节初值，沿正时间比较特征直线、衰减旋转与串联电路的不同阻尼。",
  "左图为矩阵 (1,−3;6,−5) 的稳定焦点，右图为矩阵 (−11,−7;14,10) 的鞍点。两图橙色轨道均从 (3,4) 出发；鞍点图中的绿色与紫色虚线分别为稳定和不稳定特征直线。箭头表示正时间演化。交互图还含交换耦合与电阻可调的串联电路。",
  [param("x", "初始横坐标", -4, 4, .1, 3), param("y", "初始纵坐标", -4, 4, .1, 4),
   param("R", "电路电阻 R", 0, 4, .05, 2)],
  ["焦点与鞍点", "交换耦合与旋转", "电阻与阻尼"], (scene,{x,y,R},mode,stage) => {
    function flow(A, state, t) {
      const [a,b,c,d]=A, [u,v]=state, center=(a+d)/2, k=center*center-(a*d-b*c);
      const w=sqrt(abs(k)), scalar=exp(center*t);
      const C=k>1e-12?Math.cosh(w*t):k< -1e-12?cos(w*t):1;
      const S=k>1e-12?Math.sinh(w*t)/w:k< -1e-12?sin(w*t)/w:t;
      return [scalar*(C*u+S*((a-center)*u+b*v)), scalar*(C*v+S*(c*u+(d-center)*v))];
    }
    const fields=[
      [[1,-3,6,-5],[-11,-7,14,10]],
      [[-1,1,1,-1],[-1,1,-1,-1]],
      [[0,1,-1,0],[0,1,-1,-R]]
    ][mode];
    const titles=[["稳定焦点","鞍点与两条特征直线"],["平衡直线与横向收缩","等比收缩的顺时针旋转"],["无阻尼电路","可调电阻电路"]][mode];
    let times=[];
    for(let side=0; side<2; side++){
      const A=fields[side], maxCoord=mode===0&&side===1?8:6;
      const panel=square(scene,side,[-maxCoord,maxCoord],[-maxCoord,maxCoord],titles[side],mode===2?"I":"x",mode===2?"dI/dt":"y");
      const f=(_,[u,v])=>[A[0]*u+A[1]*v,A[2]*u+A[3]*v];
      // Every arrow in a panel uses the same velocity scale.
      const scale=.47/(1+max(abs(A[0])+abs(A[1]),abs(A[2])+abs(A[3])));
      for(const u of grid(-maxCoord*.85,maxCoord*.85,8))for(const v of grid(-maxCoord*.85,maxCoord*.85,8)){
        let [du,dv]=f(0,[u,v]);panel.arrow([u,v],[u+scale*du,v+scale*dv],pale,2.5);
      }
      if(mode===0 && side===1){
        panel.line([[-maxCoord,maxCoord],[maxCoord,-maxCoord]],green,1.6,"5 4");
        panel.line([[-maxCoord/2,maxCoord],[maxCoord/2,-maxCoord]],purple,1.6,"5 4");
      }
      if(mode===1&&side===0)panel.line([[-maxCoord,-maxCoord],[maxCoord,maxCoord]],green,1.6,"5 4");
      if(mode===2&&side===1&&R>=2){
        const w=sqrt(R*R-4);
        for(const lam of [(-R+w)/2,(-R-w)/2])panel.line([[-maxCoord,-lam*maxCoord],[maxCoord,lam*maxCoord]],green,1.1,"5 4");
      }
      const maxTime=mode===0&&side===1?3:mode===2?11:5;
      let last=maxTime;
      if(mode===0&&side===1){
        for(const t of grid(0,maxTime,600)){
          if(flow(A,[x,y],t).some(val=>abs(val)>maxCoord)){last=t;break}
        }
      }
      const path=grid(0,last,210).map(t=>flow(A,[x,y],t));
      if(mode===1&&side===0){
        for(const seed of [[-3,2],[1,-3],[-1,4]]){
          panel.line(grid(0,3,40).map(t=>flow(A,seed,t)),gray,1);
        }
      }
      panel.dot([0,0],ink,2.7);panel.dot([x,y],orange,3,"white");trajectory(panel,path,orange,stage);
      times.push(last*stage);
    }
    scene.note=mode===0?"左图特征值 −2±3i，右图特征值 3 和 −4；两轨道当前时刻分别为 "+fmt(times[0])+"、"+fmt(times[1])+"。":
      mode===1?"左图 x+y 守恒，x−y 按 exp(−2t) 衰减；右图半径按 exp(−t) 衰减，角速度为 −1。":
      "电感 L=1、电容 C=1，右图 R="+fmt(R)+"，判别式 R²−4="+fmt(R*R-4)+"。";
  });

reg("fieldapps", 5, "捕食、单摆与非线性相图",
  "调节初值与模型参数，沿同一条轨道观察相坐标和两分量时间曲线。",
  "左图为捕食模型 x′=x(1−y)、y′=μy(x−1) 的原坐标相图，虚线标出 x=1 与 y=1，红褐色轨道沿守恒量的闭能级逆时针运行。右图记录同一初值的两个种群随时间的变化，蓝色为 x，红褐色为 y。交互图还可选择单摆、缓慢旋入和两个多项式振子。",
  [param("u","初始横坐标（慢旋入用 r₀=u/(1+u)）",.15,2.7,.05,.65),
   param("v","初始纵坐标（慢旋入用角度）",.1,2.8,.05,1.35),
   param("k","死亡与增长率比 μ 或摆的回复系数",.25,2.5,.05,1)],
  ["守恒捕食","保守单摆","对数慢旋入","退化振子","多项式振子"], (scene,{u,v,k},mode,stage) => {
    const fields=[
      (_,[x,y])=>[x*(1-y),k*y*(x-1)],
      (_,[x,y])=>[y,-k*sin(x)],
      null,
      (_,[x,y])=>[y**3,-x+y*(1-x**4)],
      (_,[x,y])=>[y+y*y,-x+y/5-x*y+6*y*y/5]
    ];
    const headings=["守恒种群的闭能级","单摆的圆柱相位展开","线性收缩与累计转角","退化振子的相轨道","多项式振子的相轨道"];
    const ranges=mode===0?[[0,4.2],[0,4.2]]:mode===1?[[-PI,PI],[-3.3,3.3]]:mode===2?[[-1,1],[-1,1]]:[[-3.6,3.6],[-3.6,3.6]];
    const panel=square(scene,0,...ranges,headings[mode],mode===1?"θ": "x",mode===1?"dθ/dt":"y");
    const h=mode===2?.007:.012, n=mode===2?800:1300;
    let path, cart;
    if(mode===2){
      const r0=u/(1+u);
      path=grid(0,h*n,n).map(t=>{
        const r=r0*exp(-t), angle=v+log(abs(log(r0)))-log(t-log(r0));
        return [r*cos(angle),r*sin(angle)];
      });
      cart=path;
      panel.line([[-1,0],[1,0]],pale,1);panel.line([[0,-1],[0,1]],pale,1);
    }else{
      const f=fields[mode];field(panel,f);
      path=saved("fieldapps:"+[mode,u,v,k].join(","),()=>ode(f,[u,v],h,n,mode>2?6:100));
      const wrap=z=>((z+PI)%TAU+TAU)%TAU-PI;
      cart=mode===1?path.map(([a,b])=>[wrap(a),b]):path;
      if(mode===0){
        panel.line([[1,0],[1,4.2]],green,1.3,"4 3");panel.line([[0,1],[4.2,1]],green,1.3,"4 3");panel.dot([1,1],green,3);
      }else if(mode===1){
        for(const sign of [-1,1])panel.line(grid(-PI,PI,140).map(z=>[z,sign*2*sqrt(k)*cos(z/2)]),green,1.5,"5 4");
        panel.dot([0,0],green,3);
      }
    }
    if(mode===1){
      let segment=[];
      const visible=cart.slice(0,1+Math.round((cart.length-1)*stage));
      for(const p of visible){
        if(segment.length&&abs(p[0]-segment.at(-1)[0])>PI){panel.line(segment,orange,2.1);segment=[]}
        segment.push(p);
      }
      panel.line(segment,orange,2.1);panel.dot(visible.at(-1),orange,3);
    }else trajectory(panel,cart,orange,stage);
    panel.dot(cart[0],orange,3,"white");
    const extent=max(1,...path.flat().map(abs)), end=(path.length-1)*h;
    const time=axes(scene,1,[0,max(.02,end)],mode===0?[0,extent*1.08]:[-extent*1.08,extent*1.08],"t",mode===1?"θ, dθ/dt":"x, y","同一轨道的时间历程");
    for(const j of [0,1])trajectory(time,path.map((p,i)=>[i*h,p[j]]),j===0?blue:orange,stage);
    scene.note=mode===0?"守恒值 H=μ(x−1−log x)+y−1−log y="+fmt(k*(u-1-log(u))+v-1-log(v),4)+"。蓝色为猎物，红褐色为捕食者。":
      mode===1?"左图在 ±π 处接合，绿色为分离曲线；右图蓝线为连续提升的实值角。初始能量 y²/2+k(1−cos θ) = "+fmt(v*v/2+k*(1-cos(u)),3)+"，分离能量 2k="+fmt(2*k)+"。":
      mode===2?"r′=−r，θ′=1/log r；半径指数缩小，累计角度按负对数变化。":
      mode===3?"x′=y³，y′=−x+y(1−x⁴)。唯一平衡在原点，线性谱含零根与正根。":
      "x′=y+y²，y′=−x+y/5−xy+6y²/5。正横轴上 y′<0，原点附近顺时针旋出。";
  });
