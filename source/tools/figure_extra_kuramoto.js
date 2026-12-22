// Finite Kuramoto ensemble. Symmetric midpoint normal quantiles and reproducible phases.
function kuraEnsemble(n,K,mode){
 const omega=saved('kura-freq:'+n,()=>{
  function prob(x){
   const m=64,dx=x/m; let total=1+exp(-x*x/2);
   for(let k=1;k<m;k++)total+=(k%2?4:2)*exp(-.5*(k*dx)**2);
   return .5+dx*total/(3*sqrt(TAU));
  }
  const fr=Array(n);
  for(let i=0;i<Math.ceil(n/2);i++){
   const p=1-(i+.5)/n;let a=0,b=5;
   for(let j=0;j<32;j++){const x=(a+b)/2;if(prob(x)<p)a=x;else b=x}
   fr[i]=-(a+b)/2;fr[n-i-1]=(a+b)/2;
  }
  return fr;
 });
 let seed=38471;
 function sample(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const theta=omega.map(()=>mode?(sample()-.5)*.6:TAU*sample());
 function mean(q){let x=0,y=0;for(const v of q){x+=cos(v);y+=sin(v)}return [x/n,y/n]}
 function rhs(t,q){const [x,y]=mean(q);return q.map((u,i)=>omega[i]+K*(y*cos(u)-x*sin(u)))}
 const q=ode(rhs,theta,1/40,800,500),xy=q.map(mean);
 return {q,xy,rs:xy.map(([x,y],i)=>[i/40,Math.hypot(x,y)])};
}
reg("kura-motion",11,"相位与复序参量","拖动时间观察相位和质心，保持初始样本不变，比较临界耦合两侧的聚集过程。","固有频率取标准正态分布的等概率区间中点分位数。蓝点和青点分别表示负、正频差，橙色向量从原点指向相位点的质心。右图给出同一系统的序参量模。",[param("K","耦合强度 K",0,4,.05,2.5),param("N","振子个数 N",16,160,16,80)],["分散初相","集中初相"],(s,{K,N},mode,stage)=>{
 const n=Math.round(N),{q,xy,rs}=saved('kura:'+n+':'+K+':'+mode,()=>kuraEnsemble(n,K,mode));
 const j=Math.round(stage*(q.length-1)),[t,r]=rs[j],z=xy[j];
 const a=axes(s,0,[-1.1,1.1],[-1.1,1.1],"Re","Im","相位与质心    t = "+fmt(t,2),{equal:true});
 a.line(ring(1),gray,1.1);
 q[j].forEach((v,k)=>a.dot([cos(v),sin(v)],k<n/2?blue:green,2.6));
 a.line([[0,0],z],orange,2.5);a.arrow([0,0],z,orange,8);a.dot(z,orange,3.4);
 const b=axes(s,1,[0,20],[0,1.02],"t","r","N = "+n+"     K = "+fmt(K)+"     r = "+fmt(r,3));
 b.line(rs,pale,1.3);b.line(rs.slice(0,j+1),blue,2.1);b.line([[t,0],[t,r]],orange,1.1,"4 3");b.dot([t,r],orange,3.4);
 s.note="t = "+fmt(t,3)+"，r = "+fmt(r,4)+"。标准正态连续体的临界耦合 Kc = √(8/π) ≈ 1.596。有限样本采用四阶 Runge–Kutta 法，步长 0.025。";
});
