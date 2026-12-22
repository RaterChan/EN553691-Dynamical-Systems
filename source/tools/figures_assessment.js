// Phase-line data and equilibrium branches for the scalar examples.
function scalarMarkers(graph, points, velocity) {
  for (const x of points) {
    const left = Math.sign(velocity(x - 0.001));
    const right = Math.sign(velocity(x + 0.001));
    const color = left === right ? purple : left > right ? green : orange;
    graph.dot([x, 0], color, 4, left < right ? "white" : color);
  }
}

reg("potential", 2, "势函数、平衡与流向",
  "切换速度场，并改变初值。左图箭头给出时间正向，右图沿同一解标出势的变化。",
  "初图取 x′=x−x⁵。左图在 x 轴上以箭头标明各区间的流向，绿色实点在 ±1，橙色空点在 0。右图 V=x⁶/6−x²/2 的两个谷底对应吸引点。紫点沿初值 0.35 的解移动。交互图另列指数场、二次场和指数差场。",
  [param("x0", "初始位置", -1.4, 1.4, .01, .35)],
  ["双井势", "单调指数势", "水平拐点", "指数曲线交点"],
  (s, {x0}, mode, stage) => {
    const velocities = [x => x - x**5, x => exp(x), x => -x*x, x => exp(x) - exp(-x*x)];
    const gaussianIntegral = x => {
      const h = x / 48;
      let sum = 1 + exp(-x*x);
      for (let k = 1; k < 48; k++) sum += (k % 2 ? 4 : 2) * exp(-((k*h)**2));
      return sum * h / 3;
    };
    const potentials = [x => x**6/6 - x*x/2, x => -exp(x), x => x**3/3, x => gaussianIntegral(x) - exp(x)];
    const eq = [[-1, 0, 1], [], [0], [-1, 0]][mode];
    const f = velocities[mode], V = potentials[mode];
    const xRange = [-1.5, 1.5];
    const left = axes(s, 0, xRange, [[-3,3],[-.4,4.7],[-2.4,.5],[-1.1,4.7]][mode], "x", "速度", "向量场与相线");
    const right = axes(s, 1, xRange, [[-.45,1],[-4.7,0],[-1.3,1.3],[-3.8,0]][mode], "x", "V(x)", "势函数");
    left.func(f); right.func(V, green);
    if (mode === 3) {
      left.func(x => exp(x), orange, 150, 1.25, "4 3");
      left.func(x => exp(-x*x), purple, 150, 1.25, "3 4");
    }
    const edges = [xRange[0], ...eq, xRange[1]];
    for (let i = 1; i < edges.length; i++) {
      const mid = (edges[i] + edges[i-1])/2;
      const step = .23 * (edges[i]-edges[i-1]) * Math.sign(f(mid));
      left.arrow([mid-step/2,0], [mid+step/2,0], ink, 5);
    }
    scalarMarkers(left, eq, f);
    for (const x of eq) right.dot([x,V(x)], ink, 2.2);
    const path = ode((_,[x]) => [f(x)], [x0], .008, 500, 1.53);
    const x = path[Math.round((path.length-1)*stage)][0];
    left.dot([x,0], purple, 3.5); right.dot([x,V(x)], purple, 3.5);
    const legends = ["零点 −1、0、1", "f(x)>0", "零点 0 左斥右吸", "虚线分别为 exp(x) 与 exp(−x²)，交点横坐标为 −1、0"];
    s.note = legends[mode] + "；沿解 dV/dt=−f(x)²。";
  });

reg("unfold", 2, "分岔边界及其参数截面",
  "调节 h 或 r 观察参数路径与平衡点，切换单参数模型可读出分岔方向。",
  "对 x′=h+rx−x²，左图抛物线 h=−r²/4 分开无实根区与两个相异实根区，水平直线给出 h=−0.32 的参数路径。右图同一条路径在 r=±2√(−h) 各有一次折叠。实线为吸引支，虚线为排斥支。",
  [param("h","截面 h",-.8,.8,.01,-.32), param("r","参数 r",-2.8,2.8,.01,1.4)],
  ["二次展开", "双曲余弦鞍结", "双曲正弦叉形"],
  (s, {h,r}, mode, stage) => {
    const current = -2.8 + (r+2.8)*stage;
    if (mode === 0) {
      const left = axes(s,0,[-3,3],[-1.6,1],"r","h","参数平面中的平衡点数");
      const ymax = h > 0 ? 3.4 : 3;
      const right = axes(s,1,[-3,3],[-ymax,ymax],"r","x*","固定 h 的平衡分支",{labelY:25});
      left.func(u => -u*u/4, ink); left.line([[-3,h],[3,h]], purple);
      const count = (x,y,n) => {
        const [u,v]=left.point([x,y]);
        s.txt(u,v+5,n+" 个",15,"middle",ink,true);
      };
      count(-.67,h>.39 ? .19 : .65,2);
      count(.32,-1.24,0);
      const y = h<-.42 ? .22 : -.66;
      count(-2.46,y,1);
      left.arrow([-2.46,y-.13],[-2.1,-1.1025],ink,6);
      left.dot([current,h],blue);
      right.line([[current,-ymax],[current,ymax]],gray,1,"3 4");
      const spans = h < 0 ? [[-3,-2*sqrt(-h)],[2*sqrt(-h),3]] : [[-3,3]];
      for (const sign of [-1,1]) for (const [lo,hi] of spans) {
        right.line(grid(lo,hi,200).map(u=>[u,(u+sign*sqrt(max(0,u*u+4*h)))/2]),sign === 1 ? green : orange,2,sign === 1 ? "" : "5 3");
      }
      const D = current*current+4*h;
      if (D >= -1e-9) for(const sign of [-1,1]) right.dot([current,(current+sign*sqrt(max(0,D)))/2],blue);
      if(h < 0) for (const sign of [-1,1]) {
        const fold=sign*2*sqrt(-h);
        left.dot([fold,h],purple); right.dot([fold,fold/2],purple);
      }
      s.note = "r²+4h = "+fmt(D,3)+"，平衡点数为 "+(abs(D)<1e-9 ? 1 : D>0 ? 2 : 0)+"。";
      return;
    }
    const left = axes(s,0,[-2.5,2.5],[-3,3],"x","f(x)","速度场");
    const right = axes(s,1,[-3,3],[-2.5,2.5],"r","x*","平衡分支");
    const f = mode === 1 ? x=>current+Math.cosh(x) : x=>x-current*Math.sinh(x);
    left.func(f); right.line([[current,-2.5],[current,2.5]],gray,1,"3 4");
    const curve = mode === 1 ? x => -Math.cosh(x) : x => x === 0 ? 1 : x/Math.sinh(x);
    for (const sign of [-1,1]) {
      const stable = mode === 2 || sign === -1;
      right.line(grid(0,2.5,200).map(a=>[curve(sign*a),sign*a]),stable?green:orange,2,stable?"":"5 3");
    }
    if(mode === 2) {
      right.line([[-3,0],[1,0]],orange,2,"5 3");
      right.line([[1,0],[3,0]],green,2);
    }
    const realRoots=roots(f,-2.5,2.5,400);
    scalarMarkers(left,realRoots,f);
    realRoots.forEach(x=>right.dot([current,x],blue));
    s.note = mode === 1 ? "平衡曲线 r=−cosh x 在 (−1,0) 折叠。" : "外支满足 r=x/sinh x，在 0<r<1 存在，r=1 处相遇。";
  });
