"""Recompute the damped oscillator phase and energy traces."""
from pathlib import Path
from math import sqrt,cos,sin,pi

def field(x,y):
    return y,-x-x**3-y/2

def energy(x,y):
    return (x*x+y*y)/2+x**4/4

def orbit(n):
    x,y=1.5,0
    h=16/n
    for i in range(n+1):
        yield i*h,x,y,energy(x,y)
        a,b=field(x,y)
        c,d=field(x+a*h/2,y+b*h/2)
        e,f=field(x+c*h/2,y+d*h/2)
        g,k=field(x+e*h,y+f*h)
        x+=h*(a+2*c+2*e+g)/6
        y+=h*(b+2*d+2*f+k)/6

def coords(seq):
    return " ".join(f"({x:.5f},{y:.5f})" for x,y in seq)

root=Path(__file__).resolve().parents[1]/'diagrams'
if __name__=="__main__":
    trace=list(orbit(3200))
    fine=list(orbit(6400))[::2]
    err=max(abs(m-n) for p,q in zip(trace,fine) for m,n in zip(p,q))
    assert err<1e-7 and all(q[3]<=p[3] for p,q in zip(trace,trace[1:]))
    print(f'Maximum step-halving difference {err:.3g}, end state {trace[-1]}')
    pts=trace[::10]
    data=[]
    for H in (energy(1.5,0),.55,.105):
        a=sqrt(sqrt(1+4*H)-1)
        line=[]
        for i in range(129):
            t=2*pi*i/128
            x=a*cos(t)
            line.append((x,a*sin(t)*sqrt(1+(x*x+a*a)/2)))
        data.append(r'\draw[bookblue!48,densely dashed,thin] plot coordinates {' + coords(line) + '};')
    data.append(r'\draw[bookteal,thick] plot coordinates {' + coords((x,y) for t,x,y,h in pts) + '};')
    for i in (10,37,59,87):
        data.append(r'\draw[bookteal,thick,-{Stealth[length=2mm]}] '+coords([pts[i][1:3]])+'--'+coords([pts[i+1][1:3]])+';')
    (root/'dec2-phase.tex').write_text('\n'.join(data)+'\n',encoding='utf8')
    (root/'dec2-energy.tex').write_text(r'\draw[bookteal,thick] plot coordinates {' + coords((t,h) for t,x,y,h in pts) + '};\n',encoding='utf8')
