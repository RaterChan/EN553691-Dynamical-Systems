/* The two eigenvalue figures share the exact discriminant, mesh and slice geometry. */
function registerSpectralSheets() {
  const palette = {upper:'#c44969', lower:'#746ca4', imagPlus:'#25857c', imagMinus:'#ba7641',
    ink:'#23333d', fold:'#1d343a', mesh:'#495463', grid:'#aebbbc', mapReal:'#e9e4ef', mapComplex:'#d4e9e5'};
  const two = n => +n.toFixed(2);
  const txt = (x,y,body,opt={}) => '<text x="'+two(x)+'" y="'+two(y)+'" font-family="Arial,Microsoft YaHei,sans-serif" font-size="'+(opt.size||13)+'" fill="'+(opt.color||palette.ink)+'" text-anchor="'+(opt.anchor||'start')+'" font-weight="'+(opt.weight||400)+'">'+String(body).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</text>';
  const path = (points,color,weight=1,dash='',fill='none',closed=false) => points.length ? '<path d="M'+points.map(p=>two(p[0])+','+two(p[1])).join('L')+(closed?'Z':'')+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+weight+'" stroke-linejoin="round" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>' : '';
  const dot = (p,color,r=3) => '<circle cx="'+two(p[0])+'" cy="'+two(p[1])+'" r="'+r+'" fill="'+color+'" stroke="#fff" stroke-width="1"/>';
  const range = (a,b,n) => Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  const unique = ns => [...new Set(ns.map(n=>+n.toFixed(11)))].sort((a,b)=>a-b);
  const inBand = (x,band) => x>=band[0]-1e-9 && x<=band[1]+1e-9;
  const tint = (hex,light) => '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*light+255*(1-light)).toString(16).padStart(2,'0')).join('');
  function model(lorenz,physical=false){
    const x=lorenz?(physical?[.25,4]:[-3,4]):[-4,5],y=lorenz?(physical?[0,4]:[-3,4]):[-4,4];
    const mid=(x,y)=>lorenz?-(x+1)/2:y/2;
    const disc=(x,y)=>lorenz?(x-1)*(x-1)+4*x*y:y*y-4*x;
    const base=(u,v)=>lorenz?[u,v]:[v,u];
    const us=lorenz?x:y, vs=lorenz?y:x;
    const corners=lorenz?[-1,0,1,...vs.flatMap(r=>{
      const b=4*r-2, d=b*b-4;
      return d>=0?[(-b-Math.sqrt(d))/2,(-b+Math.sqrt(d))/2]:[];
    })]:[0];
    const edgeDetail=lorenz?[.08,.09,.11,.14,.18,.24,.33,.45].flatMap(x=>[-x,x]):[];
    const rows=unique([...range(...us,48),...corners.concat(edgeDetail).filter(a=>inBand(a,us))]);
    const fold=u=>lorenz?(Math.abs(u)<1e-12?NaN:-(u-1)*(u-1)/(4*u)):u*u/4;
    function sliceBand(u,wantReal){
      const d0=disc(...base(u,vs[0])), d1=disc(...base(u,vs[1]));
      const good=v=>wantReal?v>=-1e-10:v<=1e-10;
      if(good(d0)&&good(d1))return [...vs];
      if(!good(d0)&&!good(d1))return null;
      const root=Math.min(vs[1],Math.max(vs[0],fold(u)));
      return good(d0)?[vs[0],root]:[root,vs[1]];
    }
    function ordinate(x,y,kind,sign){
      const d=disc(x,y);
      if(kind==='imag')return sign*Math.sqrt(Math.max(0,-d))/2;
      if(kind==='common')return mid(x,y);
      return mid(x,y)+sign*Math.sqrt(Math.max(0,d))/2;
    }
    return {x,y,us,vs,rows,base,mid,disc,fold,sliceBand,ordinate,
      xlabel:lorenz?'σ':'Δ',ylabel:lorenz?'r':'τ',
      upper:lorenz?palette.upper:'#a9639d',lower:lorenz?palette.lower:'#665289',z:lorenz?(physical?[-7,2.4]:[-7,5]):[-5,5]};
  }
  function camera(box,bounds,angle){
    const az=angle[0]+1.32,el=angle[1],ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
    function spatial(p) {
      const [x,y,z]=p.map((v,i)=>(v-(bounds[i][0]+bounds[i][1])/2)/(bounds[i][1]-bounds[i][0])*[1.52,1.21,1.28][i]);
      return [ca*x+sa*y,sa*se*x-ca*se*y-ce*z,sa*ce*x-ca*ce*y+se*z];
    }
    const hull=bounds[0].flatMap(x=>bounds[1].flatMap(y=>bounds[2].map(z=>spatial([x,y,z]))));
    const ext=i=>[Math.min(...hull.map(p=>p[i])),Math.max(...hull.map(p=>p[i]))];
    const [lx,hx]=ext(0),[ly,hy]=ext(1),vy=box[3]/(hy-ly),vx=Math.min(box[2]/(hx-lx),vy*1.42);
    return p=>{const [x,y,d]=spatial(p);return [box[0]+box[2]/2+vx*(x-(lx+hx)/2),box[1]+box[3]/2+vy*(y-(ly+hy)/2),d];};
  }
  function makeSurface(M,project,parts,kind,sg){
    const real=kind==='real',col=kind==='common'?'#b4cfc7':(real?(sg>0?M.upper:M.lower):(sg>0?palette.imagPlus:palette.imagMinus));
    const bands=M.rows.map(u=>{
      const band=M.sliceBand(u,real);
      if(!band)return null;
      return range(0,1,16).map(t=>{
        const ends=band.map(v=>Math.abs(M.disc(...M.base(u,v)))<1e-8);
        const f=ends[0]?t*t:(ends[1]?1-(1-t)*(1-t):t);
        const v=band[0]+(band[1]-band[0])*f;
        const [x,y]=M.base(u,v);
        return project([x,y,M.ordinate(x,y,kind,sg)]);
      });
    });
    for(let i=1;i<bands.length;i++){
      if(!bands[i-1]||!bands[i])continue;
      for(let j=1;j<bands[i].length;j++){
        const quad=[bands[i-1][j-1],bands[i][j-1],bands[i][j],bands[i-1][j]];
        const mean=quad.reduce((n,p)=>n+p[2],0)/4;
        const fill=tint(col,(kind==='common'?.36:.63)+.11*j/16+.10*i/bands.length);
        // Adjacent polygons share their antialiased edges; directional grid lines are rendered selectively.
        let str=path(quad,fill,.65,'',fill,true);
        if(i===1||i===bands.length-1||i%6===0)str+=path([quad[1],quad[2]],tint(col,.85),.65);
        if(j===1)str+=path([quad[0],quad[1]],tint(col,.92),.85);
        if(j%4===0)str+=path([quad[3],quad[2]],tint(col,.9),.65);
        parts.push([mean,str]);
        if(i%6===0)parts.push([(quad[1][2]+quad[2][2])/2+.004,path([quad[1],quad[2]],tint(col,.92),.67)]);
        if(j%4===0)parts.push([(quad[3][2]+quad[2][2])/2+.004,path([quad[3],quad[2]],tint(col,.92),.67)]);
      }
    }
  }
  function addLine(parts,project,points,color,w,dash='',bias=.002){
    for(let i=1;i<points.length;i++){
      if(!points[i-1]||!points[i])continue;
      const a=project(points[i-1]),b=project(points[i]);
      parts.push([(a[2]+b[2])/2+bias,path([a,b],color,w,dash)]);
    }
  }
  function marker(parts,project,point,color){const p=project(point);parts.push([p[2]+.016,dot(p,color,3.5)]);}
  function linesForSlice(M,u,imag){
    const v0=M.fold(u);
    const vs=unique([...range(...M.vs,128),...(inBand(v0,M.vs)?[v0]:[])]);
    return [-1,1].map(sg=>vs.map(v=>{
      const [x,y]=M.base(u,v),d=M.disc(x,y);
      return (imag?d<=1e-8:d>=-1e-8)?[x,y,M.ordinate(x,y,imag?'imag':'real',sg)]:null;
    }));
  }
  function svgFrame(M,frame){
    const [X,Y,W,H]=frame;
    const p=(x,y)=>[X+(x-M.x[0])*W/(M.x[1]-M.x[0]),Y+H-(y-M.y[0])*H/(M.y[1]-M.y[0])];
    return {p,X,Y,W,H};
  }
  function panelFrame(F,rs,xt,yt) {
    const {p,X,Y,W,H}=F;
    let str=path([[X,Y],[X,Y+H],[X+W,Y+H]],'#719094',.9);
    for(const v of unique([rs.x[0],0,rs.x[1]]) .filter(v=>inBand(v,rs.x))) {
      const [x]=p(v,rs.y[0]);str+=path([[x,Y+H],[x,Y+H+3]],'#71858b',1)+txt(x,Y+H+13,String(two(v)),{size:10,anchor:'middle'});
    }
    for(const v of unique([rs.y[0],0,rs.y[1]]).filter(v=>inBand(v,rs.y))){
      const [,y]=p(rs.x[0],v);str+=path([[X-3,y],[X,y]],'#71858b',1)+txt(X-5,y+3,String(two(v)),{size:10,anchor:'end'});
    }
    return str+txt(X+W+10,Y+H+3,xt,{size:13})+txt(X-6,Y-7,yt,{size:12,anchor:'end'});
  }
  function renderFigure(lorenz,s,values,mode,stage){
    const imag=mode===1, physical=lorenz&&mode===3, combined=mode===2, M=model(lorenz,physical);
    const u=lorenz?values.sig:values.tau;
    const activeU=Math.min(M.us[1],Math.max(M.us[0],u));
    const target=lorenz?values.r:values.det;
    const v=M.vs[0]+(Math.min(M.vs[1],Math.max(M.vs[0],target))-M.vs[0])*stage;
    const [px,py]=M.base(activeU,v),dis=M.disc(px,py);
    const zr=imag?(lorenz?[-4,4]:[-2.5,2.5]):M.z;
    const project=camera([25,52,442,252],[M.x,M.y,zr],s.camera||[-.70,.43]);
    const parts=[],front=[];
    const z0=0;
    for(const x of range(...M.x,6))addLine(parts,project,range(...M.y,32).map(y=>[x,y,z0]),'#d1d8d6',.58,'',-.005);
    for(const y of range(...M.y,6))addLine(parts,project,range(...M.x,32).map(x=>[x,y,z0]),'#d1d8d6',.58,'',-.005);
    for(const sign of [-1,1])makeSurface(M,project,parts,imag?'imag':'real',sign);
    if(combined)makeSurface(M,project,parts,'common',1);
    const curve=unique([...range(...M.us,220),...M.rows]).map(u=>{
      const f=M.fold(u);
      if(!Number.isFinite(f)||!inBand(f,M.vs))return null;
      const [x,y]=M.base(u,f);return [x,y,imag?0:M.mid(x,y)];
    });
    addLine(parts,project,curve,palette.fold,2.6,'',.012);
    if(physical)marker(parts,project,[1,0,-1],palette.fold);
    for(const points of linesForSlice(M,activeU,imag))addLine(parts,project,points,'#43494a',1.45,'',.014);
    if(lorenz&&!imag)addLine(parts,project,range(...M.x,100).map(x=>[x,1,0]),'#246d67',2);
    const mp=kind=>M.ordinate(px,py,kind,1);
    if((imag&&dis<0)||(!imag&&dis>=0))for(const sg of [-1,1])marker(parts,project,[px,py,M.ordinate(px,py,imag?'imag':'real',sg)],sg>0?(imag?palette.imagPlus:M.upper):(imag?palette.imagMinus:M.lower));
    else if(combined)marker(parts,project,[px,py,mp('common')],'#367369');
    // Anchor the numerical axes on outer edges to keep the zero plane and folds distinct.
    const axisDefs=[
      [[M.x[0],M.y[0],zr[0]],[M.x[1],M.y[0],zr[0]],M.xlabel],
      [[M.x[0],M.y[0],zr[0]],[M.x[0],M.y[1],zr[0]],M.ylabel],
      [[M.x[0],M.y[0],zr[0]],[M.x[0],M.y[0],zr[1]],imag?'Im λ':'λ']
    ];
    for(const [A,B,name] of axisDefs){
      addLine(parts,project,range(0,1,42).map(t=>A.map((q,i)=>q+t*(B[i]-q))),'#65767b',.85);
      const e=project(B),axis=name===M.xlabel?0:name===M.ylabel?1:2;
      const pxLabel=clamp(e[0]+(axis===1?9:4),12,440);
      const pyLabel=clamp(e[1]+(axis===1?10:-3),54,299);
      front.push(txt(pxLabel,pyLabel,name+' = '+two(B[axis]),{size:12,weight:650}).replace('<text ','<text paint-order="stroke" stroke="white" stroke-width="3" stroke-linejoin="round" '));
      if(axis===2){
        const zero=project([A[0],A[1],0]);
        parts.push([zero[2]+.008,path([[zero[0]-3,zero[1]],[zero[0]+3,zero[1]]],'#768689',1)]);
        front.push(txt(zero[0]-5,zero[1]+3,'0',{size:10,anchor:'end',color:'#617177'}));
      }
    }
    const left=parts.sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join('')+front.join('');
    const map=svgFrame(M,[515,51,254,80]);
    let right=txt(515,24,'参数投影',{size:15,weight:600});
    right+=path([[map.X,map.Y],[map.X+map.W,map.Y],[map.X+map.W,map.Y+map.H],[map.X,map.Y+map.H]],'none',0,'',palette.mapReal,true);
    for(let i=1;i<M.rows.length;i++){
      const a=M.sliceBand(M.rows[i-1],false),b=M.sliceBand(M.rows[i],false);
      if(!a||!b)continue;
      const ps=[M.base(M.rows[i-1],a[0]),M.base(M.rows[i],b[0]),M.base(M.rows[i],b[1]),M.base(M.rows[i-1],a[1])].map(p=>map.p(...p));
      right+=path(ps,palette.mapComplex,.35,'',palette.mapComplex,true);
    }
    for(let i=1;i<curve.length;i++)if(curve[i-1]&&curve[i])right+=path([map.p(...curve[i-1]),map.p(...curve[i])],palette.fold,1.8);
    const aa=M.base(activeU,M.vs[0]),bb=M.base(activeU,M.vs[1]);
    right+=path([map.p(...aa),map.p(...bb)],'#4d666b',1.2,'4 3');
    if(lorenz){right+=path([map.p(M.x[0],1),map.p(M.x[1],1)],'#246d67',1.2,'5 3');right+=txt(map.X+map.W-3,map.p(M.x[1],1)[1]-3,'r = 1',{size:10,anchor:'end',color:'#27645f'});}
    if(physical)right+=dot(map.p(1,0),palette.fold,2.7);
    right+=dot(map.p(px,py),'#253641',3.4)+panelFrame(map,M,M.xlabel,M.ylabel);
    right+=txt(515,159,'淡紫  实根',{size:11,color:'#635879'})+txt(605,159,'青色  共轭根',{size:11,color:'#2e6c64'});
    const col1=imag?palette.imagPlus:M.upper,col2=imag?palette.imagMinus:M.lower;
    right+=txt(515,192,(lorenz?'σ':'τ')+' = '+two(activeU)+' 的截线',{size:15,weight:600});
    const yr=zr, sliceRange={x:M.vs,y:yr},section=svgFrame(sliceRange,[515,214,254,76]);
    const sp=section.p;
    if(inBand(0,yr))right+=path([sp(M.vs[0],0),sp(M.vs[1],0)],'#bbcac8',.75);
    if(lorenz&&!imag)right+=path([sp(M.vs[0],-8/3),sp(M.vs[1],-8/3)],'#77868b',1.2,'4 3');
    const split=M.fold(activeU);
    if(inBand(split,M.vs))right+=path([sp(split,yr[0]),sp(split,yr[1])],'#a1aeae',1,'2 3');
    for(const [si,sg] of [[0,-1],[1,1]]){
      const points=linesForSlice(M,activeU,imag)[si];let group=[];
      for(const p of [...points,null]){
        if(p)group.push(sp(lorenz?p[1]:p[0],p[2]));
        else if(group.length){right+=path(group,sg===1?col1:col2,2.3);group=[];}
      }
    }
    if(!imag){
      const band=M.sliceBand(activeU,false);
      if(band&&band[1]-band[0]>1e-8){
        const points=range(...band,24).map(w=>sp(w,M.mid(...M.base(activeU,w))));
        right+=path(points,'#2f806e',2,'5 3');
      }
    }
    for(const sg of [-1,1]){
      const h=imag?M.ordinate(px,py,'imag',sg):M.ordinate(px,py,'real',sg);
      right+=dot(sp(v,h),dis<0&&!imag?'#2f806e':sg===1?col1:col2,3.1);
    }
    if(inBand(split,M.vs))right+=dot(sp(split,imag?0:M.mid(...M.base(activeU,split))),palette.fold,2.5);
    right+=panelFrame(section,sliceRange,lorenz?'r':'Δ',imag?'Im λ':'Re λ');
    if(lorenz){const [x,y]=sp(1,yr[0]);right+=path([[x,y],[x,y+3]],'#71858b',1)+txt(x,y+13,'1',{size:10,anchor:'middle'});}
    const leftTitle=imag?'共轭特征值的虚部':combined?'两条实根与共轭根的公共实部':physical?'物理参数中的实根':'实特征值的两张曲面';
    const legend=(x,col,label,dash='')=>path([[x,323],[x+21,323]],col,2.5,dash)+txt(x+27,327,label,{size:12});
    const bandTitle=imag?'D ≤ 0':combined?'D ≥ 0 与 D < 0':'D ≥ 0';
    const footer=legend(24,col1,imag?'+Im':'λ₊')+legend(102,col2,imag?'−Im':'λ₋')+legend(180,palette.fold,'重根 D = 0')+legend(318,'#969e9f','零高度网格');
    const secondary=imag?'截线给出虚部的正负两支':(physical?'灰虚线为第三根 −b':lorenz?'绿虚线为共轭实部，灰虚线为 −b':'绿虚线为共轭根的公共实部');
    const body=txt(24,24,leftTitle,{size:17,weight:650})+txt(24,42,bandTitle,{size:11,color:'#5e7373'})+left+footer+right+txt(515,327,secondary,{size:11,color:'#516867'});
    s.svg=()=>'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="340" viewBox="0 0 800 340" role="img"><rect width="800" height="340" fill="white"/>'+body+'</svg>';
    s.rotatable=true;
    const re=M.mid(px,py),im=Math.sqrt(Math.max(0,-dis))/2;
    const rootText=dis>=0?'λ₊ = '+fmt(M.ordinate(px,py,'real',1),3)+'，λ₋ = '+fmt(M.ordinate(px,py,'real',-1),3):'λ = '+fmt(re,3)+' ± '+fmt(im,3)+'i';
    s.note=(lorenz?'(σ, r)':'(Δ, τ)')+' = ('+fmt(px)+', '+fmt(py)+')，D = '+fmt(dis,3)+'，'+rootText+(lorenz?'，λz = −8/3。':'。');
  }
  const modes=['实根曲面','共轭虚部','完整实部'];
  reg('spectrum',4,'迹、行列式与特征值曲面','在迹–行列式平面选点，旋转两张实根曲面，再切换到共轭根的虚部。','底面横坐标为行列式 Δ，纵坐标为迹 τ。两张实根曲面沿 Δ=τ²/4 合流。右上投影的青色区域满足 τ²<4Δ，右下截面中的绿色虚线给出共轭根的公共实部 τ/2。',[param('tau','截面迹 τ',-4,4,.05,1.5),param('det','标记行列式 Δ',-4,5,.05,1.8)],modes,(s,p,m,t)=>renderFigure(false,s,p,m,t));
  reg('lorenzspec',8,'Lorenz 原点的双参数谱面','在 (σ,r) 平面比较实根和共轭根，旋转谱面并追踪 r=1 上的零特征值。','底面参数为 (σ,r)，两张实根曲面沿 (σ−1)²+4σr=0 相接。平面块在 σ=0 或 r=1 时有零根。当 σ>0 时，在 r=1 过零的是上支。右下截面中的灰色虚线标出第三根 −b，图中取 b=8/3。',[param('sig','截面 σ',-3,4,.05,2),param('r','标记 r',-3,4,.05,1.5)],[...modes,'物理参数 σ>0，r≥0'],(s,p,m,t)=>renderFigure(true,s,p,m,t));
}
registerSpectralSheets();
modules.lorenzspec.bounds=(key,mode)=>mode===3?(key==='sig'?[.25,4]:[0,4]):[-3,4];