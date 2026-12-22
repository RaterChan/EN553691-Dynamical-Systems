
import numpy as np, math
def rhs(z):
 x,y,v=z[:3]
 return np.array([10*(y-x),x*(r-v)-y,x*y-(8*v)/3])
def step(z,h,f=rhs):
 a=f(z);b=f(z+h*a/2);c=f(z+h*b/2);d=f(z+h*c)
 return z+h*(a+2*b+2*c+d)/6
def traj(r_in,h,tmax,y0=(1.,1.,1.)):
 global r;r=r_in
 z=np.array(y0,dtype=float);dat=[z]
 for i in range(round(tmax/h)):
  z=step(z,h)
  dat.append(z)
 return np.array(dat)
def unit(y):
 x,z,v=y[0]
 Y=np.empty_like(y); Y[0]=rhs(y[0])
 a,b,c=y[1:].T
 Y[1:,0]=10*(b-a); Y[1:,1]=(r-v)*a-b-x*c; Y[1:,2]=z*a+x*b-(8*c)/3
 return Y
def lyap(r_in,h,T=800):
 global r;r=r_in
 Y=np.vstack(([1.,1.,1.],np.eye(3)))
 l=np.zeros(3); err=[]
 for j in range(-200,T*10):
  for i in range(round(.1/h)):Y=step(Y,h,unit)
  Q,R=np.linalg.qr(Y[1:].T);Y[1:]=Q.T*np.sign(np.diag(R))[:,None]
  if j<0:continue
  lines=np.log(np.abs(np.diag(R)));l+=lines
  err.append(abs(sum(lines)+(11+8/3)*.1))
  if j+1 in (2000,4000,8000,10000):print('L',r,h,(j+1)/10,l*10/(j+1),max(err),flush=True)
def corr(r_in):
 y=traj(r_in,.005,510)[2000::10]
 print('data',r_in,y[0],y[1],y.shape,flush=True)
 radii=np.array([.25,.5,1,2,4]);cnt=np.zeros(5,int)
 for i in range(len(y)-41):
  d2=((y[i+41:]-y[i])**2).sum(axis=1)
  cnt+=(d2[:,None]<=(radii*radii)[None,:]).sum(axis=0)
 print('corr',r_in,cnt,cnt/49605780,np.diff(np.log2(cnt)),np.polyfit(np.log2(radii),np.log2(cnt),1),flush=True)
if __name__=='__main__':
 for v in [28,100]:
  corr(v)
 for v in [25,28]:
  for h in [.005,.0025]:lyap(v,h)
