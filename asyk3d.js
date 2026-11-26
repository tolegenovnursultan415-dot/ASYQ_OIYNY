/* ---------- Asyk 3D: procedural sheep astragalus + tiny WebGL renderer ---------- */
const A3=(()=>{
 const FC={buk:[.85,.6,0],shik:[.16,.5,.83],alshy:[.84,.27,.17],taike:[.18,.6,.36],ompa:[.48,.31,.75]};
 /* ---- geometry ---- */
 const NU=160,NV=110,A=1.25,Bh=.56,C=.74;
 const g=(x,s)=>Math.exp(-((x/s)**2));
 const sp=(c,e)=>Math.sign(c)*Math.abs(c)**e;
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 function hash(x,y,z){const s=Math.sin(x*12.99+y*78.23+z*37.71)*43758.55;return s-Math.floor(s)}
 function vnoise(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz;const f=t=>t*t*(3-2*t);let r=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){r+=hash(ix+a,iy+b,iz+c)*(a?f(fx):1-f(fx))*(b?f(fy):1-f(fy))*(c?f(fz):1-f(fz))}return r}
 function point(u,v){
  const cu=Math.cos(u),su=Math.sin(u),cv=Math.cos(v),sv=Math.sin(v);
  const nx=cv*cu,ny=sv,nz=cv*su;
  let x=A*sp(nx,.72),y=Bh*sp(ny,.62),z=C*sp(nz,.62);
  const X=x/A,Y=y/Bh,Z=z/C;let ao=0;
  // dumbbell: two bulbous end lobes, pinched waist (H-shape from above, peanut from the side)
  const w=g(X,.4);z*=1-.3*w;y*=1-.2*w;
  const lobe=g(Math.abs(X)-.68,.28);y*=1+.1*lobe;z*=1+.1*lobe;
  // бүк (+y): convex; two side rails, shallow channel down the middle, small round pit at the centre
  const fu=sm(.25,.75,ny);
  if(fu>0){const ch=g(Z,.24)*(1-.6*g(Math.abs(X)-.95,.15)),pit=g(X-.02,.13)*g(Z,.13),rail=g(Math.abs(Z)-.62,.16);
   y+=fu*(.08*(1-.35*X*X)-.13*ch-.16*pit+.07*rail+.05*lobe);ao+=fu*(.45*ch+.9*pit)}
  // шік (-y): concave; deep oval hollow + second smaller hollow in the channel, raised rails
  const fd=sm(.25,.75,-ny);
  if(fd>0){const h1=g(X+.28,.27)*g(Z,.27),h2=g(X-.33,.18)*g(Z,.2),ch=g(Z,.3),rail=g(Math.abs(Z)-.62,.15);
   y+=fd*(.38*h1+.3*h2+.08*ch-.07*rail);ao+=fd*(1.2*h1+1.1*h2+.25*ch)}
  // алшы (-z): side with a long groove (науа) running along it
  const fa=sm(.25,.75,-nz);
  if(fa>0){const gr=g(Y+.02,.22)*(1-g(Math.abs(X)-1,.18)),d1=g(X+.2,.16)*g(Y,.18),d2=g(X-.3,.14)*g(Y,.16);
   z+=fa*(.14*gr+.08*d1+.07*d2);ao+=fa*(.6*gr+.6*d1+.6*d2)}
  // тәйке (+z): flatter side with a few shallow porous dimples
  const ft=sm(.25,.75,nz);
  if(ft>0){const d1=g(X+.18,.13)*g(Y+.05,.15),d2=g(X-.28,.12)*g(Y-.08,.13),d3=g(X-.02,.09)*g(Y+.2,.09);
   z+=ft*(.05*g(X,.8)-.07*d1-.06*d2-.05*d3);ao+=ft*(.5*d1+.5*d2+.4*d3)}
  // ends: rounded caps with a faint cleft
  const ex=sm(.35,.9,Math.abs(nx));x-=Math.sign(nx)*.17*ex*g(Z,.2);ao+=.6*ex*g(Z,.2);
  const n=vnoise(nx*2.4+5,ny*2.4+1,nz*2.4+7)-.5;x+=.05*n*nx;y+=.045*n*ny;z+=.045*n*nz;
  let fk=null;const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);
  if(ay>=ax&&ay>=az&&ay>.45)fk=ny>0?'buk':'shik';else if(az>=ax&&az>.5)fk=nz<0?'alshy':'taike';else if(nx>.75)fk='ompa';
  return{p:[x,y,z],ao:Math.min(1,ao),fk};
 }
 function build(){
  const P=[],AO=[],F=[];
  for(let j=0;j<=NV;j++){const v=-Math.PI/2+Math.PI*j/NV;for(let i=0;i<=NU;i++){const u=2*Math.PI*i/NU,q=point(u,v);P.push(q.p);AO.push(q.ao);F.push(q.fk)}}
  const W=NU+1,N=P.map(()=>[0,0,0]),idx=[];
  for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;idx.push(a,c,b,b,c,d)}
  for(let t=0;t<idx.length;t+=3){const[a,b,c]=[idx[t],idx[t+1],idx[t+2]],pa=P[a],pb=P[b],pc=P[c];
   const e1=[pb[0]-pa[0],pb[1]-pa[1],pb[2]-pa[2]],e2=[pc[0]-pa[0],pc[1]-pa[1],pc[2]-pa[2]];
   const n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
   for(const k of[a,b,c]){N[k][0]+=n[0];N[k][1]+=n[1];N[k][2]+=n[2]}}
  // weld seam normals (i=0 and i=NU)
  for(let j=0;j<=NV;j++){const a=j*W,b=a+NU;for(let k=0;k<3;k++){const s=N[a][k]+N[b][k];N[a][k]=N[b][k]=s}}
  const pos=new Float32Array(P.length*3),nor=new Float32Array(P.length*3),ao=new Float32Array(P.length),fc=new Float32Array(P.length*3);
  P.forEach((p,k)=>{let n=N[k],l=Math.hypot(...n)||1;for(let m=0;m<3;m++){pos[k*3+m]=p[m];nor[k*3+m]=n[m]/l}ao[k]=AO[k];const c=F[k]?FC[F[k]]:[.93,.88,.78];fc.set(c,k*3)});
  // flip if normals point inward
  return{pos,nor,ao,fc,idx:new Uint16Array(idx),P};
 }
 const M=build();
 /* ---- math ---- */
 const qAx=(ax,deg)=>{const r=deg*Math.PI/360,s=Math.sin(r),l=Math.hypot(...ax);return[ax[0]/l*s,ax[1]/l*s,ax[2]/l*s,Math.cos(r)]};
 const qMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
 function qSlerp(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(x=>-x);d=-d}if(d>.9995){const r=a.map((x,i)=>x+(b[i]-x)*t),l=Math.hypot(...r);return r.map(x=>x/l)}const th=Math.acos(d),s=Math.sin(th);return a.map((x,i)=>(Math.sin((1-t)*th)*x+Math.sin(t*th)*b[i])/s)}
 function qMat(q){const[x,y,z,w]=q;return[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,0,0,0,1]}
 const ORI={buk:[0,0,0,1],shik:qAx([1,0,0],180),alshy:qAx([1,0,0],90),taike:qMul(qAx([0,1,0],180),qAx([1,0,0],-90)),ompa:qAx([0,0,1],90)};
 function ext(q){const m=qMat(q);let mn=1e9,mx=-1e9;for(let k=0;k<M.P.length;k+=7){const p=M.P[k],y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2];if(y<mn)mn=y;if(y>mx)mx=y}return mx-mn}
 const HT={};for(const k in ORI)HT[k]=ext(ORI[k]);
 function persp(f,a,n,fr){const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0]}
 function look(e,c,u){const zz=norm(sub(e,c)),xx=norm(cross(u,zz)),yy=cross(zz,xx);return[xx[0],yy[0],zz[0],0,xx[1],yy[1],zz[1],0,xx[2],yy[2],zz[2],0,-dot(xx,e),-dot(yy,e),-dot(zz,e),1]}
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
 function mul(a,b){const r=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r}
 /* ---- shaders ---- */
 const VS=`attribute vec3 p;attribute vec3 n;attribute float ao;attribute vec3 fc;uniform mat4 uM,uVP;varying vec3 vN,vW,vO,vF;varying float vA;
 void main(){vec4 w=uM*vec4(p,1.);vW=w.xyz;vO=p;vN=mat3(uM)*n;vA=ao;vF=fc;gl_Position=uVP*w;}`;
 const FS=`precision mediump float;varying vec3 vN,vW,vO,vF;varying float vA;uniform vec3 uEye,uTint;uniform float uTintA,uFace;
 float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.71)))*43758.55);}
 float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 N=normalize(vN),L=normalize(vec3(-.5,1.,.6)),V=normalize(uEye-vW),H=normalize(L+V);
 float n1=ns(vO*7.),n2=ns(vO*28.),sp=smoothstep(.72,.9,ns(vO*45.));
 vec3 bone=mix(vec3(.95,.91,.82),vec3(.87,.79,.64),n1*.8);float por=smoothstep(.78,.95,ns(vO*60.));bone=mix(bone,vec3(.66,.55,.4),por*.35);bone*=.95+.07*n2;bone=mix(bone,vec3(.6,.47,.32),vA*.7);
 bone=mix(bone,bone*uTint*1.25,uTintA);
 bone=mix(bone,vF,uFace*step(.001,abs(vF.r-.93)+abs(vF.g-.88)));
 float d=max(dot(N,L)*.8+.2,0.),hemi=.5+.5*N.y;
 float s=pow(max(dot(N,H),0.),22.)*(.22-.15*vA)*(1.-.6*uTintA*0.);
 float rim=pow(1.-max(dot(N,V),0.),3.)*.12;
 vec3 c=bone*(.36+.2*hemi+.62*d)*(1.-.3*vA)+vec3(1.,.97,.9)*s+rim;
 gl_FragColor=vec4(c,1.);}`;
 const SVS=`attribute vec2 p;uniform mat4 uVP;uniform vec3 uC;uniform vec2 uR;varying vec2 vP;void main(){vP=p;gl_Position=uVP*vec4(uC.x+p.x*uR.x,0.,uC.z+p.y*uR.y,1.);}`;
 const SFS=`precision mediump float;varying vec2 vP;uniform float uA;void main(){float r=length(vP);gl_FragColor=vec4(.17,.1,.02,uA*smoothstep(1.,.0,r)*(1.-smoothstep(.0,1.,r)*.3));}`;
 function sh(gl,t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s}
 function prog(gl,v,f){const p=gl.createProgram();gl.attachShader(p,sh(gl,gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl,gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p}
 /* ---- viewer ---- */
 function Viewer(cv,opt={}){
  const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:!!opt.keep});
  if(!gl)throw new Error('no webgl');
  const pr=prog(gl,VS,FS),ps=prog(gl,SVS,SFS);
  const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
  const bp=buf(M.pos),bn=buf(M.nor),ba=buf(M.ao),bf=buf(M.fc),bi=buf(M.idx,gl.ELEMENT_ARRAY_BUFFER),bq=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));
  const L=n=>gl.getAttribLocation(pr,n),U=n=>gl.getUniformLocation(pr,n),US=n=>gl.getUniformLocation(ps,n);
  const st={q:[0,0,0,1],lift:0,x:0,z:0,yaw:30,elev:50,dist:5.2,tint:null,face:0,scale:1,ty:.55};
  function draw(){
   const w=cv.width,h=cv.height;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
   const e=st.elev*Math.PI/180,y=st.yaw*Math.PI/180,tgt=[0,st.ty,0];
   const eye=[tgt[0]+st.dist*Math.cos(e)*Math.sin(y),tgt[1]+st.dist*Math.sin(e),tgt[2]+st.dist*Math.cos(e)*Math.cos(y)];
   const VP=mul(persp(.62,w/h,.1,50),look(eye,tgt,[0,1,0]));
   const m=qMat(st.q);let mn;
   { let mm=1e9;for(let k=0;k<M.P.length;k+=9){const p=M.P[k],yy=m[1]*p[0]+m[5]*p[1]+m[9]*p[2];if(yy<mm)mm=yy}mn=mm }
   m[12]=st.x;m[13]=-mn*st.scale+st.lift;m[14]=st.z;
   if(st.scale!==1)for(const i of[0,1,2,4,5,6,8,9,10])m[i]*=st.scale;
   // shadow
   gl.useProgram(ps);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
   gl.uniformMatrix4fv(US('uVP'),false,VP);gl.uniform3fv(US('uC'),[st.x+.15,0,st.z-.1]);gl.uniform2fv(US('uR'),[1.7,1.3]);gl.uniform1f(US('uA'),.55/(1+st.lift*1.5));
   gl.bindBuffer(gl.ARRAY_BUFFER,bq);const lp=gl.getAttribLocation(ps,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(lp);
   gl.depthMask(true);gl.disable(gl.BLEND);
   gl.useProgram(pr);
   const at=(b,n,s)=>{const l=L(n);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0)};
   at(bp,'p',3);at(bn,'n',3);at(ba,'ao',1);at(bf,'fc',3);
   gl.uniformMatrix4fv(U('uM'),false,m);gl.uniformMatrix4fv(U('uVP'),false,VP);gl.uniform3fv(U('uEye'),eye);
   gl.uniform3fv(U('uTint'),st.tint||[1,1,1]);gl.uniform1f(U('uTintA'),st.tint?.75:0);gl.uniform1f(U('uFace'),st.face);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bi);gl.drawElements(gl.TRIANGLES,M.idx.length,gl.UNSIGNED_SHORT,0);
  }
  function fit(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(r.width){cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d)}draw()}
  return{st,draw,fit,gl};
 }
 /* ---- snapshots ---- */
 const cache={};let snapV=null,snapC=null;
 function snap(k,o={}){
  const key=k+'|'+(o.view||'top')+'|'+(o.tint?String(o.tint):0)+'|'+(o.face?1:0)+'|'+(o.yaw||0);
  if(cache[key])return cache[key];
  if(!snapV){snapC=document.createElement('canvas');snapC.width=440;snapC.height=330;snapV=Viewer(snapC,{keep:true})}
  const s=snapV.st;s.q=qMul(qAx([0,1,0],o.yaw||0),ORI[k]);s.lift=0;s.x=0;s.z=0;s.scale=1;
  s.tint=Array.isArray(o.tint)?o.tint:(o.tint?[.78,.2,.15]:null);s.face=o.face?1:0;
  const ht=HT[k];s.ty=ht/2;
  if(o.view==='side'){s.elev=3;s.yaw=-90;s.dist=5;if(k==='ompa')s.yaw=0}else{s.elev=56;s.yaw=24;s.dist=5.5}
  if(k==='ompa'&&o.view!=='side'){s.elev=30;s.dist=6.6;s.yaw=-30}
  snapV.draw();return cache[key]=snapC.toDataURL('image/png');
 }
 return{Viewer,snap,ORI,HT,qAx,qMul,qSlerp,ok:true};
})();
