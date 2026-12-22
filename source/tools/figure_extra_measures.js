// Normalized length and turbulence curves are evaluated from their published scaling relations.
reg("measurements",9,"海岸测长与标尺分辨率","移动标尺大小，比较地理边界的经验斜率与圆周的内接多边形长度。",
  "左图按 Richardson 测量所得斜率重建归一化幂律，令参考标尺的测长为 1。五条曲线依斜率从陡到缓分别为英国西岸、德国及葡萄牙陆界、澳大利亚及南非海岸。右图给出单位圆内接正多边形的精确测长。",
  [param("n","圆的内接边数",3,40,1,9)],[],(s,{n},m,stage)=>{
    const a=axes(s,0,[-1,1],[-.28,.28],"log₁₀(ε/ε₀)","log₁₀(L/L₀)","地理边界的拟合斜率"),
          b=axes(s,1,[0,1.8],[5.1,6.35],"弦长 ε","边长之和 L","圆周的多边形测长");
    for(const [D,color] of [[1.25,blue],[1.15,purple],[1.14,gray],[1.13,green],[1.02,orange]]){
      const u=-1+2*stage;a.line([[-1,D-1],[1,1-D]],color,1.8);a.dot([u,(1-D)*u],color,2.7);
    }
    const points=grid(3,100,97).map(k=>[2*sin(PI/k),2*k*sin(PI/k)]);
    b.line(points,green,1.7);b.line([[0,TAU],[1.8,TAU]],gray,1.2,"4 4");
    const eps=2*sin(PI/n);b.dot([eps,n*eps],orange,4);
    s.note="蓝、紫、灰、绿、橙的测长斜率依次为 −0.25、−0.15、−0.14、−0.13、−0.02；圆的边数 "+n+"，测长 "+fmt(n*eps,5)+"。";
});
reg("shellspectrum",10,"壳模型的指数与累计谱","改变求和上限，比较单模态的增长贡献与前若干模态的累计贡献。",
  "在正指数的惯性区，Yamada 与 Ohkitani 的大维数渐近模型给出等比衰减的归一化指数。左图标出各项，右图显示其累计和趋近 1 的过程。H 为全部正指数之和。",
  [param("n","正指数项数 j",1,18,1,7)],[],(s,{n},m,stage)=>{
    const a=axes(s,0,[0,18.5],[0,.39],"i","λᵢ/H","单项贡献的模型标度"),
          b=axes(s,1,[0,18.5],[0,1.08],"j","Lⱼ/H","正指数的累计贡献");
    const count=Math.round(n*stage),rho=2**(-2/3),acc=j=>1-rho**j;
    for(let i=1;i<=18;i++){const h=(1-rho)*rho**(i-1),color=i<=count?blue:pale;a.line([[i,0],[i,h]],color,3);a.dot([i,h],color,2.2)}
    b.line(grid(0,18,140).map(j=>[j,acc(j)]),gray,1.4,"4 3");b.dots(grid(0,count,max(1,count)).map(j=>[j,acc(j)]),green,2.5);b.dot([count,acc(count)],orange,4);
    s.note="选取前 "+count+" 项，累计贡献占全部正指数之和的 "+fmt(100*acc(count),2)+"%。";
});
