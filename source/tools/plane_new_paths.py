"""Regenerate the Chapter 5 planar portraits with Python, NumPy and SciPy.
Run from any directory.  The TeX files contain ready-to-render numerical paths.
"""
from pathlib import Path
from math import sin,sqrt,pi
import numpy as np
from scipy.integrate import solve_ivp
out=Path(__file__).resolve().parents[1]/'diagrams'
def xy(z):
    return '('+','.join(f'{w:.4f}' for w in z)+')'
def calc(f,z0,T):
    sol=solve_ivp(lambda t,u:f(*u),(0,T),z0,rtol=3e-10,atol=1e-12,method='DOP853',max_step=.028,dense_output=True)
    if not sol.success:raise ValueError(sol.message)
    return sol
def path(z,color='teal',arr=(.26,.68),scale=(1,1),reversed=False):
    # Sample nearly uniformly in physical plot length and draw arrows on the curve.
    q=np.array(z).T
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(q*np.array(scale),axis=0).T))]
    count=min(380,max(65,int(s[-1]*18)))
    grid=np.linspace(0,s[-1],count)
    zz=np.array([np.interp(grid,s,v) for v in q.T]).T
    line=r'\draw[semithick,'+color+r'] plot coordinates {'+' '.join(map(xy,zz))+'};'+'\n'
    for a in arr:
        low=max(0,a*s[-1]-.08)
        high=min(s[-1],a*s[-1]+.08)
        p1,p2=np.array([np.interp([low,high],s,v) for v in q.T]).T
        if reversed:p1,p2=p2,p1
        line+=r'\draw['+color+r',semithick,-{Stealth[length=1.65mm]}] '+xy(p1)+'--'+xy(p2)+';\n'
    return line
def write(name,txt):
    (out/('plane_new_'+name+'.tex')).write_text(txt,encoding='utf-8')
def sample(f,z0,T,color='teal',arr=(.26,.68),scale=(1,1),reversed=False):
    sol=calc(f,z0,T)
    return path(sol.sol(np.linspace(0,T,3601)),color,arr,scale,reversed)
head=r"""\begin{figure}[!htbp]\centering
\begin{tikzpicture}[font=\small,>=Stealth]
"""
def tail(cap,label):
    return '\\end{tikzpicture}\n\\caption{'+cap+'}\\label{diag:'+label+'}\n\\end{figure}\n'
def cycle(x,y):
    a=(1-x*x-y*y)*(2-x)
    b=2-x-y
    return a*x-b*y,a*y+b*x
p=head+r"""\begin{scope}[x=1.55cm,y=1.55cm]
\fill[bookteal!7,even odd rule] (0,0) circle (1.57) (0,0) circle (.45);
\draw[gray,->] (-1.83,0)--(2.52,0)node[right]{$x$};
\draw[gray,->] (0,-1.8)--(0,1.86)node[above]{$y$};
\draw[bookteal!80,dashed] (0,0) circle(1.57) (0,0) circle(.45);
\draw[teal,thick] (0,0) circle (1);
\foreach \a in {50,160,290}\draw[teal,thick,->] (\a:1) arc (\a:{\a+10}:1);
"""
p+=sample(cycle,(.025,0),2.45,'bookblue',(.14,.36),(1.55,1.55))
p+=sample(cycle,(2-1e-5,2.5e-6),3.1,'orange!80!black',(.06,.25),(1.55,1.55))
for sig in [-1,1]:
    p+=sample(cycle,(2,sig*1e-5),-5.9,'booknavy',(.40,),(1.55,1.55),True)
p+=r"""\fill (0,0) circle(1.25pt) node[below right]{$B$};
\fill (2,0) circle(1.25pt) node[above right]{$A$};
\node[teal,fill=white,inner sep=.4pt] at (-.83,-.76){$C$};
\end{scope}
\begin{scope}[xshift=4.9cm,yshift=-1.52cm,x=2.32cm,y=1.37cm]
\draw[gray,->] (0,0)--(2.44,0)node[right]{$r$};
\draw[gray,->] (0,-.53)--(0,2.56)node[above]{$\dot r$};
\fill[bookteal!7] (.45,0) rectangle (1.57,2.27);
\draw[booknavy,thick,->] (.83,0)--(.96,0);
\draw[booknavy,thick,->] (1.42,0)--(1.11,0);
\foreach \a/\l in {.45/{r_-},1/1,1.57/{r_+},2/2}{
 \draw (\a,.035)--(\a,-.035)node[below]{$\l$};}
\node at (.56,1.78){$\dot r>0$};
\node at (1.52,1.78){$\dot r<0$};
\draw[bookblue,->,thick] (.25,1.15)--(.92,1.15);
\draw[orange!80!black,->,thick] (1.91,1.15)--(1.08,1.15);
\draw[teal,thick] (1,0)--(1,2.27);
\end{scope}
"""
# The right panel is a sign chart with no vertical coordinate.
p=p.replace(r'\draw[gray,->] (0,-.53)--(0,2.56)node[above]{$\dot r$};',r'\node[booknavy] at (1,2.67){径向速度的符号};')
write('trap',p+tail(r'鞍点 $A=(2,0)$ 的一条不稳定支沿橙线进入环域 $0.45\le r\le1.57$. 蓝线由源焦点 $B$ 附近向外旋进同一环域. 两侧轨道都靠近单位圆 $C$. 右图记录 $0<r<2$ 内的径向速度.','5trap'))
def f(x,y):return y**3,-x+y*(1-x**4)
def g(x,y):return y*(1+y),-(1+y)*x+.2*y*(1+6*y)
p=head.replace('>=Stealth]', '>=Stealth,scale=.94]')+r"""\begin{scope}[x=1.17cm,y=1.17cm]
\fill[bookteal!6](-1,-2.52) rectangle(1,2.52);
\draw[gray,->](-2.6,0)--(2.67,0)node[right]{$x$};
\draw[gray,->](0,-2.58)--(0,2.62)node[above]{$y$};
\draw[gray,dashed](-1,-2.5)--(-1,2.5) (1,-2.5)--(1,2.5);
\foreach \a in {-2,-1,1,2}{\draw(\a,.045)--(\a,-.045)node[below,fill=white,inner sep=1pt]{\scriptsize$\a$};}
\foreach \a in {-2,2}{\draw(.045,\a)--(-.045,\a)node[left]{\scriptsize$\a$};}
"""
p+=sample(f,(.24,.12),13,'teal',(.07,.38,.66),(1.17,1.17))
for sig in [1,-1]:
    p+=sample(f,(sig*1.45,-sig*2.43),4.4,'orange!80!black',(.09,.36),(1.17,1.17))
p+=r"""\fill(0,0) circle(1.15pt);
\end{scope}
\begin{scope}[xshift=6.74cm,x=.314cm,y=.334cm]
\draw[gray,->](-3.55,0)--(16.7,0)node[right]{$x$};
\draw[gray,->](0,-8.95)--(0,9.24)node[above]{$y$};
\draw[gray,dashed](-3.2,-1)--(16.45,-1) node[right] {\scriptsize$-1$};
\foreach \a in {5,10,15}\draw(\a,.18)--(\a,-.18)node[above right=2.2pt and .2pt,inner sep=.9pt]{\scriptsize$\a$};
\foreach \a in {-8,-4,4,8}\draw(.14,\a)--(-.14,\a)node[left]{\scriptsize$\a$};
"""
for initial in [(-2,1),(-1.38,.96),(-.8,.6)]:
    p+=sample(g,initial,8,'teal',(.23,.52),(.314,.334))
for initial in [(-2.4,-2.5),(-2.38,-4.5),(-2.35,-8.1)]:
    p+=sample(g,initial,3,'orange!80!black',(.21,.61),(.314,.334))
p+=r"""\fill(0,0) circle(1.15pt);
\end{scope}
"""
write('outer',p+tail(r'例~\ref{exm:5degenosc} 与例~\ref{exm:5polycross} 的大范围相图. 左图绿色轨道从 $(0.24,0.12)$ 积分到 $t=13$, 橙线从 $\pm(1.45,-2.43)$ 积分到 $t=4.4$. 右图绿色轨道在 $y>0$ 时绕出大弧, 橙线从 $y<-1$ 进入中间条带. 虚线分别为 $x=\pm1$ 与 $y=-1$.','5outer'))
def duff(x,v):return v,x-x*x*x-.45*v
def pend(x,v):return v,-sin(x)-.16*v
p=head+r"""\begin{scope}[x=1.72cm,y=1.55cm]
\draw[gray,->](-1.75,0)--(1.85,0)node[right]{$x$};
\draw[gray,->](0,-1.45)--(0,1.54)node[above]{$v$};
\begin{scope}\clip (-1.72,-1.36) rectangle (1.72,1.36);
"""
lm=(-.45-sqrt(.45**2+4))/2
lp=-1/lm
for sig in [-1,1]:
    p+=sample(duff,(sig*1e-5,sig*lm*1e-5),-11,'orange!80!black',(.37,),(1.72,1.55),True)
    p+=sample(duff,(sig*1e-5,sig*lp*1e-5),28,'teal',(.22,.60),(1.72,1.55))
p+=r"""\end{scope}
\foreach \a in {-1,0,1}{\fill(\a,0) circle(1.4pt);}
\node at (-1,-.70){$-1$};\node at (1,.72){$1$};
\node at (0,-1.72){双井势中的鞍点分支};
\end{scope}
\begin{scope}[xshift=4.98cm,x=.244cm,y=1.03cm]
\draw[gray,->](0,0)--(25.75,0)node[right]{$s$};
\draw[gray,->](0,-1.24)--(0,2.82)node[above]{$H$};
\draw[gray,dashed](0,1)--(25,1);
\draw[gray,dotted](0,-1)--(25,-1);
\foreach \a in {-1,1,2}{\draw(.18,\a)--(-.18,\a)node[left]{$\a$};}
\foreach \a in {5,10,15,20,25}\draw(\a,.058)--(\a,-.058) node[above] {\scriptsize$\a$};
"""
t=np.linspace(0,25,3601)
x,v=calc(pend,(0,2.6),25).sol(t)
h=v*v/2-np.cos(x)
p+=path(np.array([t,h]),'teal',(.19,.55),(.244,1.03))
p+=r"""\node at (12.5,-2.59){单摆能量降至分离能级以下};
\end{scope}
"""
write('friction',p+tail(r'左图为 $b=0.45$ 的双井. 橙色稳定分支趋于鞍点, 绿色不稳定分支分别旋向两井底. 右图为 $\gamma=0.16$ 的阻尼摆, 初值 $(\theta,v)=(0,2.6)$. 能量由 $2.38$ 降过虚线 $H=1$, 随后趋于 $-1$.','5friction'))
