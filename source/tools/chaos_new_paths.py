"""Rebuild the numerical diagrams and the five Lorenz correlation sums in Chapters 8–10.

Python 3, NumPy and SciPy are required. Run from any directory. Stored TikZ files
can be compiled directly. The count experiment intentionally fixes the order
of the floating point operations, including x*(28-z)-y and x*y-8*z/3.
"""
from pathlib import Path
import math
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import root
r=Path(__file__).resolve().parents[1]
def write(f,x):
 (r/f).write_text(x,encoding='utf-8',newline='\n')
def traj(r,t,q0=(.001,.001,0.)):
 def rhs(t,u):
  x,y,z=u; return (10*(y-x),x*(r-z)-y,x*y-8*z/3)
 return solve_ivp(rhs,[0,t],q0,method='DOP853',rtol=2e-13,atol=1e-15,max_step=.0125,dense_output=True).sol
def duff(F,q,n=60):
 return solve_ivp(lambda t,u:(u[1],u[0]-u[0]**3-.25*u[1]+F*np.cos(t)),[0,2*np.pi*n],q,method='DOP853',rtol=1e-11,atol=1e-13,max_step=.2,dense_output=True).sol
def curve(x,y,style):
 return '\\draw['+style+'] plot coordinates {'+' '.join('({:.4f},{:.4f})'.format(a,b) for a,b in zip(x,y))+'};\n'
x=r"""\begin{figure}[!htbp]\centering
\begin{tikzpicture}[x=.355cm,y=.195cm,>=Stealth,font=\small]
\fill[teal!11] (24.06,-10) rectangle (24.737,10);
\draw[gray,->] (-2.5,0)--(32,0) node[right]{$r$};
\draw[gray,->] (0,-10.5)--(0,11) node[above]{$x_*$};
\draw[ink,very thick] (0,0)--(1,0);
\draw[orange!85!black,thick,dashed] (1,0)--(31.5,0);
\draw[teal,thick,domain=-7.956:7.956,samples=90,variable=\u] plot ({1+.375*\u*\u},\u);
\foreach \sign in {-1,1}{
  \draw[orange!85!black,dashed,thick,domain=7.956:8.944,samples=19,variable=\u] plot ({1+.375*\u*\u},{\sign*\u});
  \fill[teal] (24.737,{\sign*7.956}) circle[radius=1.75pt];}
\foreach \p in {13.926,24.06,24.737}{\draw[gray,densely dotted] (\p,-10)--(\p,10);}
\node[below right] at (1,0){$1$};
\node[above] at (13.926,10){$13.9266$};
\node[above left] at (24.06,10){$24.06$};
\node[above right] at (24.737,10){$r_H$};
\node[above] at (7.8,4.4){$C_+$};
\node[below] at (7.8,-4.4){$C_-$};
\node[above] at (19,0){$O$};
\end{tikzpicture}
\caption{取 $\sigma=10,b=8/3$. 平衡横坐标 $x_*$ 的实线为吸引支, 虚线为鞍型支. 以 $x_*$ 为参数画 $r=1+x_*^2/b$, 再在 $r_H$ 处切换线型. 左侧虚竖线标同宿连接, 窄色带标稳定平衡与混沌吸引子共存的参数区.}\label{diag:08branches}
\end{figure}
"""
write("diagrams/chaos_new_branches.tex",x)
x=r"""\begin{figure}[!htbp]\centering
\begin{tikzpicture}[x=1cm,y=1cm,font=\small,>=Stealth]
"""
for idx,rr in enumerate([13.8,13.92655740591,14.1]):
 sol=traj(rr,3.5)
 v,z=sol(np.linspace(0,3.5,351))[[0,2]]
 x+=r"""\begin{scope}[shift={("""+str(5*idx)+r""",0)},x=.15cm,y=.126cm]
 \draw[gray,->] (-12.6,0)--(13,0) node[right]{$x$};
 \draw[gray,->] (0,-1)--(0,24) node[above]{$z$};
 \node[below] at (0,-1.7){$r="""+str([13.8,13.9265574,14.1][idx])+r"""$};
 \foreach \u in {-10,10}{\draw[gray] (\u,.4)--(\u,-.4) node[below,font=\scriptsize]{$\u$};}
 \draw[gray] (-.4,20)--(.4,20) node[left=2pt,font=\scriptsize]{$20$};
"""
 if idx==1:
  x+=curve(-v,z,'orange!85!black,dashed,thick')
 x+=curve(v,z,'teal,thick')
 for t in ([1.29,1.55] if idx==1 else [1.29,2.74]):
  a,c=sol(np.linspace(t,t+.025,4))[[0,2]]
  x+=curve(a,c,'ink,thick,-{Stealth[length=1.8mm]}')
 for sg in [-1,1]:
  x+=r'\fill[ink] ('+str(sg*math.sqrt((rr-1)*8/3))+','+str(rr-1)+') circle[radius=1.3pt];\n'
 x+='\\end{scope}\n'
x+=r"""\end{tikzpicture}
\caption{同宿参数附近的 $xz$ 投影. 实线从 $(0.001,0.001,0)$ 出发, $0\le t\le3.5$, 中图虚线取反射初值. 两点标 $C_\pm$. 三图中轨道先绕右翼, 继而分别回到右翼、逼近原点和转至左翼. 中图参数取 $13.92655740591$.}\label{diag:08hom}
\end{figure}
"""
write('diagrams/chaos_new_hom.tex',x)

from scipy.spatial import cKDTree
def rhs(x,y,z):
 return (10*(y-x), x*(28-z)-y, x*y-8*z/3)
def step(q,h=.005):
 a=rhs(*q)
 b=rhs(*(x+h*v/2 for x,v in zip(q,a)))
 c=rhs(*(x+h*v/2 for x,v in zip(q,b)))
 d=rhs(*(x+h*v for x,v in zip(q,c)))
 return tuple(x+h*(v+2*w+2*y+z)/6 for x,v,w,y,z in zip(q,a,b,c,d))
q=(1.,1.,1.)
qs=[]
for j in range(102001):
 if j>=2000 and j%10==0: qs.append(q)
 q=step(q)
qs=np.array(qs)
D=cKDTree(qs); eps=2.0**np.arange(-2,3)
n=(D.count_neighbors(D,eps)-len(qs))//2
for k in range(1,41):
 n-=np.sum(np.linalg.norm(qs[k:]-qs[:-k],axis=1)[:,None]<=eps[None,:],axis=0)
M=(10001-40)*(10000-40)//2
print(M,qs[0],qs[-1],n,n/M,np.log2(n/M),np.diff(np.log2(n)))


def response(state):
 def var(t,u):
  x,v,a,b,c,d=u
  return (v,x-x**3-.25*v+.18*np.cos(t),c,d,(1-3*x*x)*a-.25*c,(1-3*x*x)*b-.25*d)
 w=solve_ivp(var,[0,2*np.pi],list(state)+[1.,0.,0.,1.],method="DOP853",rtol=2e-13,atol=1e-15,max_step=.04).y[:,-1]
 return w[:2]-state,w[2:].reshape(2,2)
points=[]
for guess in [(1.175,.069),(-.816,.039),(-.791,.597),(.384,.368)]:
 z=root(lambda w:response(w)[0],guess,tol=2e-12).x
 diff,J=response(z)
 print('F=0.18', z,np.max(np.abs(diff)),np.linalg.eigvals(J))
 assert np.max(np.abs(diff))<1e-11 
 points.append(z)
duffsol=[]
for q in [(.2,.1),(.195,.1)]:
 sol=duff(.25,q,60)
 print('F=0.25',q,sol(120*np.pi))
 duffsol.append(sol(np.arange(61)*2*np.pi))

x=r"""\begin{figure}[!htbp]\centering
\begin{tikzpicture}[font=\small,>=Stealth]
\begin{scope}[x=1.8cm,y=3.8cm]
 \draw[gray,->](-1.42,0)--(1.49,0) node[right]{$x$};
 \draw[gray,->](0,-.09)--(0,.84) node[above]{$v$};
 \foreach \a in {-1,1}{\draw[gray](\a,0)--(\a,-.02) node[below]{$\a$};}
 \foreach \b in {.3,.6}{\draw[gray](0,\b)--(-.035,\b) node[left]{$\b$};}
"""
for i,(x1,y1) in enumerate(points):
 st='teal' if i<2 else 'orange!85!black'
 x+=r'\fill['+st+'] ('+f'{x1:.7f},{y1:.7f}'+') circle [radius=2pt] node[above]{$'+('A','B','C','D')[i]+'$};\n'
x+=r"""\node at(0,-.23){$F=0.18$};
\end{scope}
\begin{scope}[shift={(4.65,1.33)},x=.235cm,y=1.13cm]
 \draw[gray,->](0,-1.5)--(0,1.62)node[above]{$x_n$};
 \draw[gray,->](0,-1.5)--(31.5,-1.5)node[right]{$n$};
 \foreach \a in {0,10,20,30}{\draw[gray](\a,-1.5)--(\a,-1.57)node[below]{$\a$};}
 \foreach \b in {-1,0,1}{\draw[gray!40](30,\b)--(0,\b)node[left,ink]{$\b$};}
"""
for z,st in zip(duffsol,['teal,thick','orange!85!black,densely dashed,thick']):
 x+=curve(range(31),z[0][:31],st)
 for j,a in enumerate(z[0][:31]): x+=r'\fill['+st.split(',')[0]+'] ('+f'{j},{a:.5f}'+') circle[radius=.78pt];\n'
x+=r"""\node at(15,-1.96){$F=0.25$};
\end{scope}
\end{tikzpicture}
\caption{Duffing 振子的同相位观测, $\omega=1,\delta=0.25$. 左图 $A,B,C,D$ 为四个数值频闪不动点. 右图 $x_n=x(2\pi n)$, 实线与虚线分别连接初值 $(0.2,0.1)$ 和 $(0.195,0.1)$ 的频闪样本.}\label{diag:10duffpoints}
\end{figure}
"""
write('diagrams/chaos_new_duff.tex',x)
