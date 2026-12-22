"""Direct numerical checks for Kuramoto, Rössler, Hénon and Duffing models."""
import numpy as np
from math import cos, erf, hypot, log, pi, sqrt
def kura(N,K,dt=.025):
 gen=np.random.default_rng(553691)
 g=gen.normal(size=N)
 th=gen.uniform(0,15*pi/8,size=N) if K>1 else np.zeros(N)
 def rhs(th):
  x=np.cos(th);y=np.sin(th)
  return g+K*(y.mean()*x-x.mean()*y)
 r=[]
 for i in range(round(40/dt)+1):
  r.append(hypot(np.sin(th).mean(),np.cos(th).mean()))
  k1=rhs(th);k2=rhs(th+.5*dt*k1);k3=rhs(th+.5*dt*k2);k4=rhs(th+dt*k3)
  th+=dt/6*(k1+2*k2+2*k3+k4)
 p=np.array(r)[round(20/dt):]
 print(N,K,dt,r[0],np.mean(p),np.std(p), r[-1])
 return np.array(r)
curveA=kura(1000,1);curveB=kura(1000,2.5)
for K,L in [(1,curveA),(2.5,curveB)]: print('step',np.max(abs(kura(1000,K,.0125)[::2]-L)))
for N in [250,500,2000,4000]:kura(N,2.5)
u=np.pi*(np.arange(512)+.5)/1024
def H(a):return np.sqrt(np.pi/2)*np.mean(np.cos(u)**2*np.exp(-.5*(a*np.sin(u))**2))
for K in [1.6,1.7,2.,2.5]:
 l,r=0.,K
 for j in range(60):
  a=(l+r)/2
  if H(a)>1/K:l=a
  else:r=a
 print("a,r,p",K,a,a/K,erf(a/sqrt(2)))

def ross(a,b,c,dt,count=140000):
 x,y,z=1.,0.,0.
 def rhs(x,y,z):return -y-z,x+a*y,b+z*(x-c)
 q=[]
 for j in range(count):
  k,l,m=rhs(x,y,z);u,v,w=rhs(x+dt*k/2,y+dt*l/2,z+dt*m/2);d,e,f=rhs(x+dt*u/2,y+dt*v/2,z+dt*w/2);s,t,r=rhs(x+dt*d,y+dt*e,z+dt*f)
  X=x+dt*(k+2*u+2*d+s)/6;Y=y+dt*(l+2*v+2*e+t)/6;Z=z+dt*(m+2*w+2*f+r)/6
  if x<0<=X and j*dt>=300:
   lam=-x/(X-x);q.append([(j+lam)*dt,-y-lam*(Y-y),z+lam*(Z-z)])
  x,y,z=X,Y,Z
 q=np.array(q)
 print('ross',a,b,c,len(q),q.min(axis=0),q.max(axis=0),q[:4])
 return q
A=ross(.2,.2,5.7,.01)
B=ross(.2,.2,5.7,.005,280000)
for a in [.2,.3,.35,.37,.39,.4]:
 Q=ross(a,2,4,.01);print('p',Q[-10:,1])
for a in [.3,.6,1.,1.04,1.05,1.06,1.3,1.4]:
 x=y=0.;q=[];E=0;u,v=1.,0.
 for n in range(23000):
  p=-2*a*x*u+v;s=.3*u;L=hypot(p,s);u,v=p/L,s/L
  x,y=1-a*x*x+y,.3*x
  if n>=3000:q.append(x);E+=log(L)
 q=np.array(q)
 print('henon',a,E/len(q),[k for k in range(1,65) if max(abs(q[-100:]-q[-100-k:-k]))<1e-8][:1],q[-10:])

#DUFF
N=45; A=np.linspace(-1.6,1.6,N);x,v=np.meshgrid(A,A)
x0,y0=x.copy(),v.copy()
x=x.flatten();v=v.flatten()
x=np.r_[x,.2,.195];v=np.r_[v,.1,.1]
xs=[]; us=[]
def f(x,v,c): return -.25*v+x-x*x*x+.25*c
M=150;dt=2*pi/M
for j in range(180*M):
 t=(j%M)*dt
 k=v;l=f(x,v,cos(t))
 p=v+l*dt/2;q=f(x+dt*k/2,p,cos(t+dt/2))
 m=v+q*dt/2;n=f(x+p*dt/2,m,cos(t+dt/2))
 u=v+n*dt;w=f(x+dt*m,u,cos(t+dt))
 x=x+dt/6*(k+2*p+2*m+u);v=v+dt/6*(l+2*q+2*n+w)
 if j%M==M-1:xs.append(x[:]);us.append(v[:])
xs=np.array(xs[-10:]);us=np.array(us[-10:]);t=np.where(np.ptp(xs,axis=0)<.01,np.sign(xs.mean(axis=0)),0)
print('counts',np.unique(t[:-2],return_counts=True),t[-2:],xs[-1,-2:],us[-1,-2:])
T=t[:-2].reshape(N,N)
assert not np.any(T==0)
