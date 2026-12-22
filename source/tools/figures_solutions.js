// The book builds these four print panels with TikZ. The companion shares
// their figure labels and follows the chapter in which the problem occurs.
function pairedPanel(id,...data){
  reg(id,...data);
  modules[id].tikz=true;
}

pairedPanel("dec1",3,"圆周上的两处次临界叉形分岔",
  "调节 r, 沿左图蓝色竖线读取平衡. 右图按 θ′=sin θ (r−2 cos θ) 标出流向. 播放时蓝点从 θ₀=π/4 出发, 外圈短线标记它的方位.",
  "初始参数 r=0. 绿实线和实心点表示吸引, 橙虚线和空心点表示排斥. θ=π 与 θ=−π 对应同一点. 两条弯曲分支满足 r=2 cos θ, 在 r=−2 和 r=2 处分别与常值支汇合.",
  [param("r","参数 r",-3,3,.02,0)],[],(s,{r},mode,stage)=>{
    const a=axes(s,0,[-3.2,3.2],[-1.18,1.18],"r","θ/π","圆周平衡分支");
    const velocity=q=>sin(q)*(r-2*cos(q));
    const branches=[[0,2,true],[-1,-2,false],[1,-2,false]];
    for(const [y,cut,attractLeft] of branches){
      a.line([[-3.2,y],[cut,y]],attractLeft?green:orange,2.3,attractLeft?"":"5 4");
      a.line([[cut,y],[3.2,y]],attractLeft?orange:green,2.3,attractLeft?"5 4":"");
    }
    a.line(grid(-1,1,220).map(b=>[2*cos(PI*b),b]),orange,2,"5 4");
    for(const [y,cut] of branches)a.dot([cut,y],orange,3.4,"white");
    a.line([[r,-1.18],[r,1.18]],blue,1.3);
    const eq=[[0,r<2],[PI,r>-2]];
    if(abs(r)<2){const u=Math.acos(r/2);eq.push([u,false],[TAU-u,false])}
    eq.sort((x,y)=>x[0]-y[0]);
    const center=[635,153],radius=94;
    const polar=(q,R=radius)=>[center[0]+R*cos(q),center[1]-R*sin(q)];
    s.txt(635,21,"同一参数下的圆周流",16,"middle",ink,true);
    s.line(ring(radius,center),gray,1.6);
    s.txt(767,158,"0",14,"middle");
    s.txt(499,158,"±π",14,"middle");
    s.txt(635,39,"π/2",14,"middle");
    s.txt(635,283,"−π/2",14,"middle");
    for(let i=0;i<eq.length;i++){
      const [q,stable]=eq[i],to=eq[i+1]?.[0]??TAU;
      const c=stable?green:orange,fill=stable?green:"white";
      a.dot([r,q>PI?q/PI-2:q/PI],c,4.3,fill);
      if(q===PI)a.dot([r,-1],c,4.3,fill);
      s.dot(polar(q),4.3,c,fill);
      const mid=(q+to)/2,sign=Math.sign(velocity(mid));
      const span=min(.10,.32*(to-q));
      s.line([polar(mid-sign*span,radius-4),polar(mid),polar(mid-sign*span,radius+4)],ink,2);
    }
    const sol=saved("dec1:"+r,()=>ode((_,[q])=>[velocity(q)],[PI/4],.01,400));
    const i=Math.round(stage*400),q=sol[i][0],p=polar(q,104);
    s.line([polar(q,96),p],blue,1.4);
    s.dot(p,3.5,blue);
    s.txt(635,150,"r = "+fmt(r),15,"middle",ink,true);
    s.txt(635,172,eq.length+" 个平衡点",13,"middle");
    const critical=abs(r)===2 ? "临界点 "+(r===2?"0":"π")+" 的局部三次项使两侧轨道离开. " : "";
    s.note=critical+"t = "+fmt(i/100)+", θ(t)/π ≈ "+fmt(q/PI,5)+". 圆周上的角度沿逆时针方向增大.";
  });

// With x=ρ cos θ and y=ρ sin θ, H=E is a quadratic in ρ².
const energyLevel=E=>grid(0,TAU,240).map(q=>{
  const radius=sqrt(4*E/(1+sqrt(1+4*E*cos(q)**4)));
  return [radius*cos(q),radius*sin(q)];
});
const quarticH=([x,y])=>(x*x+y*y)/2+x**4/4;

pairedPanel("dec2",6,"阻尼振子与能量耗散",
  "取 x′=y, y′=−x−x³−γy. 调节摩擦系数 γ 和初始位移 x₀, 保持 y₀=0. 播放时左图的轨道与右图的能量曲线推进到同一时刻.",
  "默认 γ=0.5, 初值 (1.5,0), 用步长 0.005 的四阶 Runge–Kutta 法积分. 左图灰虚线是初始能级, 绿线是当前能级. 右图绿色的机械能 H 与橙色的累计耗散量之和恒为初始能量. 每次穿过 y=0 时能量曲线的切线水平.",
  [param("g","摩擦系数 γ",.05,2.5,.05,.5),param("x0","初始位移 x₀",.5,2,.05,1.5)],[],(s,{g,x0},mode,stage)=>{
    const f=(_,[x,y])=>[y,-x-x**3-g*y];
    const sol=saved("dec2:"+g+":"+x0,()=>ode(f,[x0,0],.005,3200).filter((z,j)=>j%2===0));
    const i=Math.round(stage*1600),E0=quarticH(sol[0]),E=quarticH(sol[i]);
    const L=1.09*sqrt(2*E0);
    const a=axes(s,0,[-L,L],[-L,L],"x","y","轨道与能级",{equal:true,labelY:25});
    field(a,f);
    a.line(energyLevel(E0),gray,1.4,"5 4");
    a.line(energyLevel(E),green,1.8);
    trajectory(a,sol,blue,stage);
    a.dot([x0,0],blue,3,"white");
    a.dot(sol[i],blue,3.2);
    const b=axes(s,1,[0,16],[0,1.08*E0],"t","能量","机械能与累计耗散",{xTicks:[0,4,8,12,16],labelY:25});
    const energy=sol.slice(0,i+1).map((z,j)=>[j/100,quarticH(z)]);
    b.line(energy,green,2.3);
    b.line(energy.map(([t,H])=>[t,E0-H]),orange,2.1,"5 3");
    b.line([[i/100,0],[i/100,E0]],blue,1);
    b.dot([i/100,E],green); b.dot([i/100,E0-E],orange);
    s.note="t = "+fmt(i/100)+", H(t) ≈ "+fmt(E,5)+", H(0)−H(t) ≈ "+fmt(E0-E,5)+", dH/dt = −γy² ≈ "+fmt(-g*sol[i][1]**2,5)+".";
  });

function trappingData(mu){
  const B=mu**2/(4*(1-mu));
  const C=B**(1/3)/2+B**(2/3)/4+sqrt(B)/2+(3/16-sqrt(1/8)/2);
  const eps=mu*(1-mu/2)**2/(1.8*(2+mu));
  const Q=([x,y])=>x*x+mu*x*y+y*y;
  const contour=V=>grid(0,TAU,240).map(q=>{
    const c=cos(q),d=sin(q);
    let l=0,h=3;
    for(let j=0;j<36;j++){
      const r=(l+h)/2;
      if(V(r*c,r*d)<0)l=r;else h=r;
    }
    return [h*c,h*d];
  });
  const ref=contour((x,y)=>x**6+y**4-B),outer=energyLevel(C);
  const inner=contour((x,y)=>Q([x,y])-eps);
  const f=(_,[x,y])=>[mu*x+y-x**3,-x-x**3-y**3];
  const sol=ode(f,[sqrt(eps),0],.01,2400);
  return {B,C,eps,Q,ref,outer,inner,sol,f};
}

// A pair of nonzero equilibria corresponds to each intersection s>1.
function equilibriumFold(s,target,stage){
  const h=x=>x+1/(x**3-1);
  const [sc]=roots(x=>x**3-sqrt(3)*x-1,1,2);
  const threshold=h(sc),offset=stage<=.5?(1-2*stage)*(1.3-threshold):(2*stage-1)*(target-threshold),mu=threshold+offset;
  const left=axes(s,0,[1,4],[1.2,4],"s","μ","非零平衡的参数曲线 μ=h(s)",{labelY:25});
  left.line(grid(1.02,4,400).map(u=>[u,h(u)]),green,2.3);
  left.line([[1,mu],[4,mu]],orange,1.8,"5 3");
  left.dot([sc,threshold],ink,4,"white");
  const right=axes(s,1,[-2.1,2.1],[-2.1,2.1],"x","y","原点与中心对称的平衡点对",{equal:true,labelY:25});
  field(right,(_,[x,y])=>[mu*x+y-x**3,-x-x**3-y**3]);
  right.dot([0,0],ink,3.5);
  const intersections=[];
  if(abs(offset)<1e-10)intersections.push(sc);
  else if(offset>0){
    for(const [a,b] of [[1.01,sc],[sc,4]]){
      let l=a,r=b;
      for(let j=0;j<50;j++){
        const mid=(l+r)/2;
        if((h(mid)-mu)*(h(a)-mu)>0)l=mid;else r=mid;
      }
      intersections.push((l+r)/2);
    }
  }
  intersections.forEach((u,j)=>{
    const x=1/sqrt(u**3-1),c=j?orange:green;
    left.dot([u,mu],c,4);
    for(const v of [x,-x])right.dot([v,-u*v],c,4);
  });
  s.note="μ ≈ "+fmt(mu,5)+", μ* ≈ "+fmt(threshold,5)+". 水平线有 "+intersections.length+" 个交点, 每个交点给出一对平衡 (±x,∓sx), x=1/√(s³−1). 连同原点共有 "+(2*intersections.length+1)+" 个平衡点.";
}
pairedPanel("dec3",7,"捕获环域与平衡分支",
  "系统为 x′=μx+y−x³, y′=−x−x³−y³. 从内边界 (√ε,0) 出发, 比较轨道与两条边界的位置. 切换到平衡分支, 水平线从 μ=1.3 扫到折点 (进度 50%), 再扫至设定值.",
  "令 V=(x²+y²)/2+x⁴/4, Q=x²+μxy+y². 绿色外边界 V=C 与蓝色内边界 Q=ε 围出捕获环域. 初始参数为 μ=1/2, C=1/2, ε=1/16. 橙虚线为 x⁶+y⁴=μ²/[4(1−μ)]. 平衡分支取 s=−y/x>1, h(s)=s+1/(s³−1), μ* 为 h 的最小值. 默认终点 μ=5/2 对应两个交点.",
  [param("mu","参数 μ",.1,.9,.01,.5),param("target","水平线终点 μ",1.3,3.5,.01,2.5)],
  ["捕获环域","平衡分支"],(s,{mu,target},mode,stage)=>{
    if(mode===1)return equilibriumFold(s,target,stage);
    const {C,eps,Q,ref,outer,inner,sol,f}=saved("dec3:"+mu,()=>trappingData(mu));
    const L=1.08*sqrt(2*C),a=axes(s,0,[-L,L],[-L,L],"x","y","从内边界出发的轨道",{equal:true,labelY:25});
    s.line(outer.map(a.point),"none",0,"","#e9f5f1");
    s.line(inner.map(a.point),"none",0,"","white");
    field(a,f);a.line(ref,orange,1.5,"4 3");a.line(outer,green,2.5);a.line(inner,blue,2.4);
    trajectory(a,sol,purple,stage);
    const i=Math.round(stage*2400);
    a.dot(sol[0],purple,3,"white");a.dot(sol[i],purple,3.3);
    const b=axes(s,1,[0,24],[0,1.1],"t","比值","与内外边界的比较",{xTicks:[0,6,12,18,24],labelY:25});
    b.line([[0,1],[24,1]],gray,1.3,"3 3");
    for(const [F,c] of [[z=>quarticH(z)/C,green],[z=>eps/Q(z),blue]]){
      b.line(sol.slice(0,i+1).map((z,j)=>[j/100,F(z)]),c,2,c===green?"":"5 3");
      b.dot([i/100,F(sol[i])],c,3.2);
    }
    s.note="t = "+fmt(i/100)+", C ≈ "+fmt(C,5)+", ε ≈ "+fmt(eps,5)+". 绿实线 V/C ≈ "+fmt(quarticH(sol[i])/C,4)+", 蓝虚线 ε/Q ≈ "+fmt(eps/Q(sol[i]),4)+". 两个比值均 ≤ 1 时轨道位于环域内或边界上.";
  });

pairedPanel("dec4",10,"闭方块的条带与右边界",
  "调节竖向收缩比的倒数和迭代层数. 播放时, 左图显示第 n 次像中 0≤x<1 的条带. 右图把各层在 x=1 上的像依次排开, 观察区间向极限高度收缩.",
  "默认 a=1/3. 在 0≤x<1 处, 青色条带的深色底边属于极限集. x=1 上的点每次都沿右支变换, 橙线段对应最高条带的右端. 紫虚线的高度为 1/[2(1−a)].",
  [param("k","收缩比的倒数 1/a",2.05,4,.05,3),param("n","终止层数",1,5,1,3)],[],(s,{k,n},mode,stage)=>{
    const a=1/k,level=Math.round(n*stage),height=a**level,limit=.5/(1-a);
    const left=axes(s,0,[0,1],[0,1],"x","y","第 "+level+" 次像中的条带",{equal:true,labelY:25});
    const right=axes(s,1,[-.45,n+.45],[0,1],"迭代次数 j","y","右边界 x=1 上的像",{xTicks:grid(0,n,n),labelY:25});
    let bases=[0];
    for(let j=0;j<level;j++)bases=bases.flatMap(y=>[a*y,.5+a*y]);
    for(const y of bases){
      const [x0,top]=left.point([0,y+height]);
      s.rect(x0,top,left.w,left.h*height,"#91cfc4");
      if(left.w*height>=4){
        for(let col=1;col*height<1-1e-12;col++){
          const x=x0+col*height*left.w;
          s.line([[x,top],[x,top+left.h*height]],green,.6);
        }
      }
      left.line([[0,y],[1,y]],ink,min(1.3,left.h*height*.5));
    }
    const mark=(axis,x,j)=>{
      const lo=limit*(1-a**j),hi=lo+a**j;
      axis.line([[x,lo],[x,hi]],orange,4);
      axis.dot([x,lo],orange,2.2);axis.dot([x,hi],orange,2.2);
    };
    mark(left,1,level);
    right.line([[-.45,limit],[n+.45,limit]],purple,1.8,"5 3");
    for(let j=0;j<=level;j++)mark(right,j,j);
    // k is an integer multiple of 1/20. Both powers stay within the exact
    // integer range here, including the integer-width cases k=3 and k=4.
    const columns=Math.ceil(Math.round(20*k)**level/20**level);
    s.note="a ≈ "+fmt(a,5)+", n = "+level+". 边长 aⁿ ≈ "+fmt(height,6)+" 的方盒覆盖极限集时, "+bases.length+" 条底边各需 "+columns+" 盒, 共 "+(bases.length*columns)+" 盒. 盒维数 1+log 2 / |log a| ≈ "+fmt(1+log(2)/log(k),5)+".";
  });
