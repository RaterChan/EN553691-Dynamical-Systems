

f=@(t,x) [x(2); -sin(x(1))];
options=odeset('OutputFcn','odephas2');
ode45(@(t,x) f(t,x),[0 24],[0 2],options);
hold on;
ode45(@(t,x) f(t,x),[0 7.2],[0 1],options);
ode45(@(t,x) f(t,x),[0 .1],[0 0],options);
axis([-pi pi -2 2]) 
pbaspect([pi 2 1]) 
