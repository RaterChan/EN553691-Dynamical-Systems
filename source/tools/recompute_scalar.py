"""Reproduce the two endpoint tables and the budworm sweep using Python 3."""
from decimal import Decimal as D, getcontext

getcontext().prec = 48
def cos(x):
    t = s = D(1)
    j = 0
    while True:
        j += 2
        t *= -x*x / ((j-1)*j)
        if s+t == s:
            return s
        s += t

def asin_from_sin(x):
    s = t = x
    j = 1
    while True:
        t *= x*x*j*j / ((j+1)*(j+2))
        j += 2
        if s+t == s:
            return s
        s += t

def solve(n):
    h=D(1)/n
    x=y=z=D(0)
    for _ in range(n):
        x += h*cos(x)
        p=cos(y)
        y += h*(p + cos(y+h*p))/2
        a=cos(z)
        b=cos(z+h*a/2)
        c=cos(z+h*b/2)
        d=cos(z+h*c)
        z += h*(a+2*b+2*c+d)/6
    return x,y,z

def bisect(f,a,b):
    a,b=D(a),D(b)
    assert f(a)*f(b)<0
    for i in range(160):
        c=(a+b)/2
        if f(a)*f(c)<=0:
            b=c
        else:
            a=c
    return (a+b)/2

if __name__ == '__main__':
    e2=D(2).exp()
    exact=asin_from_sin((e2-1)/(e2+1))
    print('exact',exact)
    for k in range(5):
        xs=solve(10**k)
        print(k, ' '.join(f'{x:.21f}' for x in xs), ' '.join(f'{x-exact:.6E}' for x in xs))
    for a,b in [(1,2),(2,5)]:
        x=bisect(lambda u:u**3-5*u*u+5,a,b)
        r=2*x**3/(1+x*x)**2
        print('fold, r, remaining root',x,r,10-2*x)
    for a,b in [(0,1),(1,3),(3,10)]:
        x=bisect(lambda u:(1-u/10)*(1+u*u)/2-u,a,b)
        print('at 0.5',x)
