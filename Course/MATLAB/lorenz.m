function [f] = lorenz(t,y,sg,rr,bb)

%sg= 10.0;
%rr= 28.0;
%bb= 8.0/3.0;

f1= sg*(y(2)-y(1));
f2= rr*y(1)-y(2)-y(1)*y(3);
f3= y(1)*y(2)-bb*y(3);

f=[f1;f2;f3];


