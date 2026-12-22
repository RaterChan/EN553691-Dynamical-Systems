import math,pathlib
from math import cos,sin,sqrt
def step(f,x,y,h):
 a,b=f(x,y)
 c,d=f(x+h*a/2,y+h*b/2)
 e,i=f(x+h*c/2,y+h*d/2)
 j,k=f(x+h*e,y+h*i)
 return x+h*(a+2*c+2*e+j)/6,y+h*(b+2*d+2*i+k)/6
def branch(mu,sgn,h=.004,dx=1e-5):
 h*=sgn
 f=lambda x,y:(y,(mu+x)*y+x-x*x)
 l=(mu+sgn*sqrt(mu*mu+4))/2
 x=dx;y=l*dx;pts=[(0,0)]
 for i in range(200000):
  a,b=step(f,x,y,h)
  if i%max(1,round(.055/abs(h)))==0:pts.append((a,b))
  if b*sgn<=0:
   t=0;s=h
   for j in range(35):
    z=(s+t)/2
    k,r=step(f,x,y,z)
    if r*sgn<0:s=z
    else:t=z
   pts.append((k,0));return k,pts
  x=a;y=b
 raise RuntimeError
def vdp(mu,h=.001):
 f=lambda x,y:(y,-x+mu*(1-x*x)*y)
 x,y=2,0;t=0;times=[]
 for i in range(500000):
  a,b=step(f,x,y,h)
  if b<0 and y>=0:times.append((t+h*y/(y-b),x))
  if len(times)>=8:return times[-1][0]-times[-2][0],times[-1][1]
  x,y=a,b;t+=h
if __name__=='__main__':
 for h,dx in [(.004,1e-5),(.002,5e-6)]:
  def d(m):return branch(m,1,h,dx)[0]-branch(m,-1,h,dx)[0]
  a,b=-.94,-.80
  for i in range(30):
   m=(a+b)/2
   if d(m)>0:b=m
   else:a=m
  print('candidate',m,d(m))
  for m in (-.92,-.865,-.8645,-.864,-.82):print(m,branch(m,1,h,dx)[0],branch(m,-1,h,dx)[0],d(m))
 for mu in [1,3,10,20]:print(mu,vdp(mu,.002),vdp(mu,.001))
