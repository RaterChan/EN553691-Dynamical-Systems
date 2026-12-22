"""Rebuild both Lorenz observations. Requires NumPy and SciPy; run from the book root."""
import argparse
import json
from pathlib import Path
import numpy as np
from scipy.integrate import solve_ivp


def lorenz(t, q):
    x, y, z = q
    return [10*(y-x), x*(28-z)-y, x*y-(8/3)*z]


def trace(q, stop, times=None):
    result = solve_ivp(lorenz, (0, stop), q, method="DOP853", rtol=2e-13,
                       atol=1e-15, max_step=.0125, t_eval=times)
    if not result.success:
        raise ValueError(result.message)
    return result.y.T


def curve(xs, ys, style):
    pts = " ".join(f"({x:.5f},{y:.5f})" for x, y in zip(xs, ys))
    return rf"\draw[{style}] plot coordinates {{{pts}}};" + "\n"


def distance():
    t = np.arange(2801)/100
    q0 = trace([10,10,10], 5)[-1]
    diff = trace(q0+[1e-7,0,0],28,t)-trace(q0,28,t)
    logs = [np.log(np.linalg.norm(diff,ord=k,axis=1)) for k in (1,2)]
    keep=(t>=2)&(t<=14)
    (m1,b1),(m2,b2)=[np.polyfit(t[keep],y[keep],1) for y in logs]
    tex=r"""\begin{figure}[!htbp]\centering
\begin{tikzpicture}[x=.395cm,y=.115cm,font=\small,>=stealth]
 \draw[->,gray] (0,-18)--(29.3,-18) node[right]{$t$};
 \draw[->,gray] (0,-18)--(0,5) node[above]{$\log d_2(t)$};
 \foreach \x in {0,4,8,12,16,20,24,28}{\draw[gray] (\x,-18)--(\x,-18.6) node[below]{$\x$};}
 \foreach \y in {-15,-10,-5,0}{\draw[gray!40] (0,\y)--(28,\y); \node[left] at (0,\y){$\y$};}
"""
    tex+=curve(t[::3],logs[1][::3],"teal,thin")+curve([2,14],[2*m2+b2,14*m2+b2],"orange!85!black,densely dashed,thick")
    tex+=r"""\end{tikzpicture}
\caption{标准 Lorenz 流中同一时刻的两轨距离。实线为欧氏距离 $d_2$ 的自然对数，虚线为 $2\le t\le14$ 上的最小二乘直线。横轴原点取在施加初值扰动之时。后段两轨距离在吸引子的尺度上起伏。}\label{diag:08distance}
\end{figure}
"""
    return tex,dict(samples=int(keep.sum()),slope_l1=m1,slope_l2=m2,intercept_l2=b2)


def state(q, sign, style):
    x,y,z=q.T
    return curve(sign*(.030*x+.016*y),.009*z+sign*.004*y,style)


def peaks(q,dt,lower,upper):
    z=q[:,2]
    ids=np.flatnonzero((z[1:-1]>z[:-2])&(z[1:-1]>z[2:]))+1
    data=[]
    for i in ids:
        if lower<=i*dt<=upper:
            a,b,c=z[i-1:i+2]
            offset=(a-c)/(2*(a-2*b+c))
            data.append(((i+offset)*dt,b-(a-c)*offset/4))
    return data


def regimes(presets):
    tex=r"""\begin{figure}[!htbp]\centering
\begin{tikzpicture}[x=1cm,y=1cm,font=\small,>=stealth]
"""
    nums={}
    configs=(("pair100",100,0,2.25,-50,155,[0,.5,1,1.5,2],[0,50,100,150],(.25,1.5)),
             ("inter166",166.3,9.2,13.3,-105,255,[9.5,10,11,12,13],[-100,0,100,200],(11.75,12.4)))
    for row,(key,r,lo,hi,yl,yh,xt,yt,win) in enumerate(configs):
        q=np.asarray(presets[key]["q"])
        dt=presets[key]["dt"]
        t=np.arange(len(q))*dt
        use=(t>=lo)&(t<=hi)
        tex+=rf"\begin{{scope}}[shift={{(0,{-3.67*row:.3f})}}]"+"\n"
        tex+=r"\node[anchor=west] at (-.32,3.05) {$r="+str(r)+r"$，相空间轨道};"+"\n"
        tex+=r"\node[anchor=west] at (5.40,3.05) {$x(t),y(t),z(t)$};"+"\n"
        tex+=r"\begin{scope}[shift={(2.15,.38)}]"+"\n"
        for ex,ey,axis,pos in ((1.72,0,'x','right'),(.91,.308,'y','right'),(0,2.35,'z','above')):
            tex+=rf"\draw[->,gray!70] (0,0)--({ex},{ey}) node[{pos}]"+"{$"+axis+"$};\n"
        if row==0:
            tex+=state(q[use],-1,"orange!85!black,densely dashed,thin")
        tex+=state(q[use],1,"teal,thin")
        tex+=r"\end{scope}\begin{scope}[shift={(5.6,.1)}]"+"\n"
        tex+=r"\draw[->,gray](0,0)--(5.72,0) node[right]{$t$};\draw[->,gray](0,0)--(0,2.8);"+"\n"
        for v in xt:
            a=(v-lo)/(hi-lo)*5.55
            tex+=rf"\draw[gray] ({a:.3f},0)--({a:.3f},-.065) node[below]"+"{$"+f"{v:g}"+"$};\n"
        for v in yt:
            a=(v-yl)/(yh-yl)*2.63
            tex+=rf"\draw[gray] (0,{a:.3f})--(-.06,{a:.3f}) node[left]"+"{$"+str(v)+"$};\n"
        for j,sty in enumerate(("teal","orange!85!black,dashed","violet,densely dotted")):
            tex+=curve((t[use]-lo)/(hi-lo)*5.55,(q[use,j]-yl)/(yh-yl)*2.63,sty+",semithick")
        tex+=r"\end{scope}\end{scope}"+"\n"
        nums[key]=peaks(q,dt,*win)
    tex+=r"""\end{tikzpicture}
\caption{同组 Lorenz 观测的空间轨道与时间序列。固定 $\sigma=10$、$b=8/3$，从 $(10,10,10)$ 起积分。上排在 $r=100$ 时舍去前 $100$ 个时间单位，下排在 $r=166.3$ 时舍去前 $400$ 个时间单位，横轴 $t$ 从各自舍去时刻起算。左图实线为该初值的轨道，上排虚线为反射初值的轨道。右图实线、虚线、点线依次为 $x,y,z$。图~\ref{fig:lorenz} 的相应模式可旋转和延长观察窗。}\label{diag:08regimes}
\end{figure}
"""
    return tex,nums


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--presets",type=Path,default=Path("tools/figure_extra_lorenz_data.js"))
    parser.add_argument("--output",type=Path,default=Path("diagrams"))
    args=parser.parse_args()
    raw=args.presets.read_text(encoding="utf-8-sig").strip()
    stored=json.loads(raw[raw.index("{"):raw.rindex("}")+1])
    a,n=distance()
    b,k=regimes(stored)
    args.output.mkdir(parents=True,exist_ok=True)
    for name,tex in (("distance",a),("regimes",b)):
        (args.output/f"chaos-history-{name}.tex").write_text(tex,encoding="utf-8")
    print(json.dumps({"fit":n,"peaks":k},indent=2))


if __name__=="__main__":
    main()
