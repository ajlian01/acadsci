/* Draws a protein backbone as translucent ribbon: light is absorbed as it crosses each fold,
   so overlaps and edges darken like pigment in water. Regions AlphaFold is less sure of are fainter. */
function Fold(cv,o){
 const D=window.P53,gl=cv.getContext('webgl',{antialias:true,alpha:false});if(!gl||!D)return null;
 o=Object.assign({from:0,to:D.p.length,span:100,x:()=>0,y:()=>0,spin:.16,tilt:.3,turn:0,ink:1,fold:false},o);
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,A=o.from,N=o.to-o.from,Q=6,R=10,M=(N-1)*Q+1,V=M*R;
 const VS=`attribute vec3 c,s;attribute vec4 e;attribute vec3 n;uniform mat3 r;uniform vec4 f;uniform float w;varying vec3 vn;varying vec3 vp;varying float vz;
 void main(){vec3 u=n;vec3 p=r*(c+s*e.x*e.z*w+u*e.y*e.w*w);vn=r*(s*e.x*e.w+u*e.y*e.z);float z=p.z/90.;float q=1./(1.-z*.22);
 gl_Position=vec4(p.x*f.x*q+f.z,p.y*f.y*q+f.w,z*.4,1.);vz=z;vp=vec3(q);}`;
 const FS=`precision highp float;varying vec3 vn;varying float vz;varying vec2 vt;uniform float k;
 void main(){float g=abs(normalize(vn).z);float d=k*vt.y*min(1./max(g,.1),7.)*clamp(.75+vz*.55,.3,1.35);
 vec3 a=vec3(1.35,.58,.62),b=vec3(.95,.72,.5),c=vec3(.5,.92,.78);vec3 m=vt.x<.5?mix(a,b,vt.x*2.):mix(b,c,vt.x*2.-1.);
 gl_FragColor=vec4(exp(-d*m),1.);}`;
 const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS.replace('varying vec3 vp;','attribute vec2 t;varying vec2 vt;').replace('vp=vec3(q);','vt=t;')],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}gl.attachShader(P,h)}
 gl.linkProgram(P);gl.useProgram(P);const U=n=>gl.getUniformLocation(P,n);
 // fold targets and the unfolded thread they start from
 const F=new Float32Array(N*3),S=new Float32Array(N*3),L=new Float32Array(N*3);
 for(let i=0;i<N;i++){for(let j=0;j<3;j++){F[i*3+j]=D.ca[(i+A)*3+j]/10;S[i*3+j]=D.o[(i+A)*3+j]/100}
  if(i&&S[i*3]*S[i*3-3]+S[i*3+1]*S[i*3-2]+S[i*3+2]*S[i*3-1]<0)for(let j=0;j<3;j++)S[i*3+j]*=-1;
  const q=i/(N-1)-.5;L[i*3]=q*210;L[i*3+1]=15*Math.sin(q*9)+1.2*Math.sin(i*.4);L[i*3+2]=20*Math.cos(q*7)+1.2*Math.cos(i*.4)}
 const wid=new Float32Array(N),hei=new Float32Array(N),den=new Float32Array(N);
 for(let i=0;i<N;i++){const c=D.ss[i+A],p=D.p[i+A];
  wid[i]=c==='H'?1.9:c==='E'?1.7:.42;hei[i]=c==='-'?.42:.32;den[i]=(c==='-'?.85:c==='H'?.5:.95)*(.3+.7*Math.min(1,Math.max(0,(p-40)/45)))}
 for(let k=0;k<2;k++)for(const a of[wid,hei,den]){let b=a[0];for(let i=1;i<N-1;i++){const t=a[i];a[i]=(b+2*t+a[i+1])/4;b=t}}
 const E=new Float32Array(V*6),X=new Float32Array(V*9),I=new Uint16Array((M-1)*R*6);
 const bs=t=>{const u=1-t;return[u*u*u/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6]},W=[];for(let q=0;q<Q;q++)W.push(bs(q/Q));
 const at=i=>i<0?0:i>=N?N-1:i;
 for(let m=0,v=0;m<M;m++){const i=Math.floor(m/Q),t=(m%Q)/Q,j=at(i+1),mix=a=>a[i]*(1-t)+a[j]*t;
  for(let q=0;q<R;q++,v+=6){const a=q/R*6.28319;E[v]=Math.cos(a);E[v+1]=Math.sin(a);E[v+2]=mix(wid);E[v+3]=mix(hei);E[v+4]=m/(M-1);E[v+5]=mix(den)}}
 for(let m=0,k=0;m<M-1;m++)for(let q=0;q<R;q++){const a=m*R+q,b=m*R+(q+1)%R;I.set([a,b,a+R,b,b+R,a+R],k);k+=6}
 const st=(n,s,B,off,z)=>{const l=gl.getAttribLocation(P,n);gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,z*4,off*4)};
 const BE=gl.createBuffer(),BX=gl.createBuffer(),BI=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,BE);gl.bufferData(gl.ARRAY_BUFFER,E,gl.STATIC_DRAW);st('e',4,BE,0,6);st('t',2,BE,4,6);st('c',3,BX,0,9);st('s',3,BX,3,9);st('n',3,BX,6,9);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,BI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
 const C=new Float32Array(N*3),G=new Float32Array(N*3);
 const build=h=>{ // h: 0 thread, 1 folded; residues fold in from both ends of the core outward
  for(let i=0;i<N;i++){const dl=Math.abs(i/(N-1)-.49)*.9;let q=Math.min(1,Math.max(0,h*1.45-dl));q=q*q*q*(q*(q*6-15)+10);
   for(let j=0;j<3;j++){const a=i*3+j;C[a]=L[a]*(1-q)+F[a]*q;G[a]=S[a]*q+(j===1?1-q:0)}}
  let x=0;for(let m=0;m<M;m++){const i=Math.floor(m/Q),w=W[m%Q],c=[0,0,0],s=[0,0,0],d=[0,0,0];
   for(let b=0;b<4;b++){const a=at(i+b-1)*3;for(let j=0;j<3;j++){c[j]+=w[b]*C[a+j];s[j]+=w[b]*G[a+j]}}
   const a0=at(i-1)*3,a1=at(i+1)*3,a2=at(i+2)*3,t=(m%Q)/Q;for(let j=0;j<3;j++)d[j]=(C[a1+j]-C[a0+j])*(1-t)+(C[a2+j]-C[at(i)*3+j])*t;
   let l=Math.hypot(...d)||1;d[0]/=l;d[1]/=l;d[2]/=l;const k=s[0]*d[0]+s[1]*d[1]+s[2]*d[2];for(let j=0;j<3;j++)s[j]-=k*d[j];l=Math.hypot(...s)||1;s[0]/=l;s[1]/=l;s[2]/=l;
   const n=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]];
   for(let q=0;q<R;q++,x+=9){X[x]=c[0];X[x+1]=c[1];X[x+2]=c[2];X[x+3]=s[0];X[x+4]=s[1];X[x+5]=s[2];X[x+6]=n[0];X[x+7]=n[1];X[x+8]=n[2]}}
  gl.bindBuffer(gl.ARRAY_BUFFER,BX);gl.bufferData(gl.ARRAY_BUFFER,X,gl.DYNAMIC_DRAW)};
 let yaw=o.turn,pit=o.tilt,vy=0,h=o.fold&&!calm?0:1,on=!calm,seen=false,last=0,raf=0,drag=null;build(h);
 const draw=()=>{const r=cv.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*dp),H=Math.round(r.height*dp);if(!w||!H)return;if(cv.width!==w||cv.height!==H){cv.width=w;cv.height=H}
  gl.viewport(0,0,w,H);gl.clearColor(.9961,.9961,.9961,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pit),d=Math.sin(pit);gl.uniformMatrix3fv(U('r'),false,[a,b*d,-b*c,0,c,d,b,-a*d,a*c]);
  const z=2/o.span,fit=Math.min(1,r.width/r.height*(o.fit||9));gl.uniform4f(U('f'),z*fit*H/w,z*fit,o.x(r.width),o.y(r.width));
  for(const[W,k]of[[3.5,.02],[2,.035],[1,.15]]){gl.uniform1f(U('w'),W);gl.uniform1f(U('k'),k*o.ink);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0)}};
 const tick=t=>{raf=0;const dt=Math.min(.05,(t-last)/1000||0);last=t;if(h<1&&on){h=Math.min(1,h+dt/5.5);build(h)}if(!drag){if(on)yaw+=o.spin*dt;yaw+=vy*dt;vy*=Math.exp(-dt*2.5)}draw();if(seen&&(on||drag||Math.abs(vy)>.02))raf=requestAnimationFrame(tick)};
 const go=()=>{if(!raf&&seen){last=performance.now();raf=requestAnimationFrame(tick)}};
 const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;go()});io.observe(cv);const ro=new ResizeObserver(()=>{if(cv.clientWidth)draw()});ro.observe(cv);
 cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];vy=0;cv.setPointerCapture(e.pointerId);go()});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const x=e.clientX-drag[0],y=e.clientY-drag[1];yaw+=x*.007;pit=Math.max(-1.5,Math.min(1.5,pit+y*.007));vy=x*.18;drag=[e.clientX,e.clientY]});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{drag=null;go()});
 cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(!k)return;e.preventDefault();yaw+=k[0];pit=Math.max(-1.5,Math.min(1.5,pit+k[1]));draw()});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();seen=false;cv.dispatchEvent(new Event('foldlost'))});
 return{play(){on=true;go()},pause(){on=false},get playing(){return on},again(){h=0;on=true;build(0);go()},at(q,y,p){h=q;build(q);yaw=y;pit=p;on=false;draw()}};
}
