/* Squishy names. Each one is drawn once into its own canvas inside its section, so it is a real part of the page:
   it scrolls with everything else and nothing can slide over it. It only redraws while someone is pressing it.
   Without WebGL2 the plain text from the style sheet stays. */
(()=>{
const els=[...document.querySelectorAll('.frost')],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:false});if(!gl||!els.length)return;
const fine=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const PUFF=`#version 300 es
precision highp float;uniform sampler2D src;uniform vec2 res,size;uniform float sig;out vec4 o;
float B(vec2 u,float s){float a=0.,w=0.;for(int y=-10;y<=10;y++)for(int x=-10;x<=10;x++){vec2 d=vec2(x,y)/3.7;float k=exp(-dot(d,d)*.5);a+=k*textureLod(src,u+d*s/res,max(0.,log2(s/3.7)-.5)).r;w+=k;}return a/w;}
void main(){vec2 u=gl_FragCoord.xy/size;float a=B(u,sig),b=B(u,sig*3.2);o=vec4(a,sqrt(clamp(a,0.,1.))*.5+b*.7,0,1);}`;
const FS=`#version 300 es
precision highp float;
uniform sampler2D word;uniform vec3 tint;uniform vec2 res;uniform float dpr,em,grain;
uniform vec4 poke;uniform float clock; // finger x, y, how hard, ripple size
out vec4 o;
uniform float age,rows; // while the page opens: seconds since it began, or -1 once the name is whole
float swell(vec2 p){float a=age-.1-clamp(p.x/res.x,0.,1.)*.55-floor(clamp(p.y/res.y,0.,.99)*rows)*.3;return a<=0.?0.:1.-exp(-a*6.)*cos(a*10.);}
vec2 T(vec2 p,float lod){
 float z=1.;if(age>=0.){z=swell(p);if(z<=0.)return vec2(0);float h=res.y/rows,n=floor(clamp(p.y/res.y,0.,.99)*rows),m=(n+.72)*h;p.y=m+(p.y-m)/(1.+.3*(z-1.));if(p.y<n*h&&n>0.||p.y>(n+1.)*h&&n<rows-1.)return vec2(0);}
 vec2 u=p/res;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec2(0); vec2 t=textureLod(word,u,lod).rg;
 // strokes start as a thin thread down their middle and fill out to the edge
 if(age>=0.){t.r=min(t.r,.5+(t.g-mix(1.1,.42,z))*2.);t.g*=clamp(z,.35,1.1);}return t;}
float edge(float v){return smoothstep(.45,.55,v);}
vec2 squish(vec2 p){vec2 d=p-poke.xy;float r=length(d)+.001,R=clamp(em*.95,46.,170.);
 p-=d/R*exp(-r*r/(R*R))*poke.z;p-=d/r*sin(r*.04-clock*13.)*exp(-r*.0045)*poke.w;return p;}
void main(){
 vec2 px=vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr,lp=squish(px);
 float k=clamp(em/150.,.4,1.),face=edge(T(lp,0.).r),side=0.,sh=T(lp-vec2(16.,24.)*k,4.).r;
 for(int i=1;i<=8;i++)side=max(side,edge(T(lp-vec2(7.,11.)*k*float(i)/8.,0.).r));
 float e=grain;
 vec2 n=-vec2(T(lp+vec2(e,0),0.).g-T(lp-vec2(e,0),0.).g,T(lp+vec2(0,e),0.).g-T(lp-vec2(0,e),0.).g)/(2.*e)*clamp(em*.28,16.,48.);
 vec3 N=normalize(vec3(n,1.)),L=normalize(vec3(-.5,-.62,.62)),Hv=normalize(L+vec3(0,0,1));
  vec3 s=tint;
 float dl=clamp(dot(N,L)*.8+.2,0.,1.),sp=max(dot(N,Hv),0.);
 vec3 lit=s*(.5+.68*dl);
 lit+=s*vec3(1.,.72,.5)*.4*pow(clamp(dot(N.xy,vec2(.6)),0.,1.),1.3);
 lit+=vec3(1.,.96,.88)*(.75*pow(sp,70.)+.12*pow(sp,12.));
 vec4 c=vec4(vec3(.1,.03,.02)*.34*sh,.34*sh);
 c=mix(c,vec4(s*vec3(.62,.44,.4),1.),side);c=mix(c,vec4(clamp(lit,0.,1.),1.),face);o=c;}`;
const link=(f,names)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
gl.linkProgram(p);const u={};names.forEach(n=>u[n]=gl.getUniformLocation(p,n));return[p,u]};
const [pp,PU]=link(PUFF,['src','res','size','sig']),[pr,U]=link(FS,['word','tint','res','dpr','em','grain','poke','clock','age','rows']);
gl.bindVertexArray(gl.createVertexArray());
const smooth=()=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)};
const load=(unit,src,one)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,one?gl.R8:gl.RGBA,one?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);smooth();return t};
const T=els.map(el=>{const out=document.createElement('canvas');return{el,out,ctx:out.getContext('2d'),x:0,y:0,to:0,a:0,v:0,rip:0,clock:0,tex:null}});
function paint(t){if(gl.isContextLost())return;const c=t.out;if(cv.width!==c.width||cv.height!==c.height){cv.width=c.width;cv.height=c.height}
gl.viewport(0,0,c.width,c.height);gl.useProgram(pr);gl.uniform1i(U.word,1);gl.uniform3fv(U.tint,t.rgb);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.tex);
gl.uniform2f(U.res,t.w,t.h);gl.uniform1f(U.dpr,t.r);gl.uniform1f(U.em,t.s);gl.uniform1f(U.grain,Math.max(.8,t.s*.0082));gl.uniform4f(U.poke,t.x,t.y,t.a,t.rip*Math.min(14,t.s*.1));gl.uniform1f(U.clock,t.clock);
gl.uniform1f(U.age,t.open?t.age:-1);gl.uniform1f(U.rows,t.rows);
gl.drawArrays(gl.TRIANGLES,0,3);t.ctx.clearRect(0,0,c.width,c.height);t.ctx.drawImage(cv,0,0)}
const FACE=s=>`800 ${s}px HG,system-ui,sans-serif`;
function build(t){const hex=getComputedStyle(t.el).getPropertyValue('--word').trim();t.rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);const w=t.el.clientWidth;if(!w||gl.isContextLost())return;const r=Math.min(2,devicePixelRatio||1),phone=innerWidth<=900,L=phone?t.el.dataset.t.split(' '):[t.el.dataset.t];
const m=document.createElement('canvas'),x=m.getContext('2d');x.font=FACE(100);x.letterSpacing='-1.5px';
const s=Math.min(100*(w-56)/Math.max(...L.map(l=>x.measureText(l).width)),phone?innerHeight*.15:innerHeight*(t.el.closest('.chapter')?.2:.27)),h=Math.ceil(s*(L.length*1.02+.3));
m.width=t.out.width=Math.round(w*r);m.height=t.out.height=Math.round(h*r);t.out.style.height=h+'px';Object.assign(t,{w,h,s,r});
x.fillStyle='#000';x.fillRect(0,0,m.width,m.height);x.scale(r,r);x.font=FACE(s);x.letterSpacing=-.015*s+'px';x.textAlign='left';x.textBaseline='middle';x.lineWidth=s*.025;x.fillStyle=x.strokeStyle='#fff';
L.forEach((l,i)=>{const y=h/2+(i-(L.length-1)/2)*s*1.02;const lx=26+x.measureText(l).actualBoundingBoxLeft;x.fillText(l,lx,y);x.strokeText(l,lx,y)});
t.rows=L.length;
const src=load(2,m,true),W=m.width>>1,H=m.height>>1,fb=gl.createFramebuffer();if(t.tex)gl.deleteTexture(t.tex);t.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.tex);
fine?gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,W,H,0,gl.RG,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,W,H,0,gl.RG,gl.UNSIGNED_BYTE,null);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);gl.useProgram(pp);gl.viewport(0,0,W,H);
gl.uniform1i(PU.src,2);gl.uniform2f(PU.res,m.width,m.height);gl.uniform2f(PU.size,W,H);gl.uniform1f(PU.sig,Math.max(1.5,s*.019*r));gl.drawArrays(gl.TRIANGLES,0,3);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteTexture(src);gl.generateMipmap(gl.TEXTURE_2D);smooth();
paint(t);if(!t.out.isConnected){t.el.append(t.out);t.el.classList.add('puffed')}}
let run=false,lt=0;
function live(now){const dt=Math.min(.034,(now-lt)/1000||.016);lt=now;let busy=false;
for(const t of T){if(t.open&&t.tex&&t.going){busy=true;t.age=(now-t.going)/1000;if(t.age>2)t.open=false;paint(t);continue}
if(!t.tex||!(t.to||Math.abs(t.a)>.2||Math.abs(t.v)>2||t.rip>.01))continue;busy=true;
for(let n=0;n<2;n++){t.v+=((t.to-t.a)*190-t.v*9)*dt/2;t.a+=t.v*dt/2}t.rip*=Math.exp(-dt*3.2);t.clock+=dt;if(!t.to&&Math.abs(t.a)<=.2&&Math.abs(t.v)<=2&&t.rip<=.01)t.a=t.v=t.rip=0;paint(t)}
run=busy;if(busy)requestAnimationFrame(live)}
const wake=()=>{if(!run){run=true;lt=performance.now();requestAnimationFrame(live)}};
if(!still)T.forEach(t=>{const at=e=>{const r=t.out.getBoundingClientRect();t.x=e.clientX-r.left;t.y=e.clientY-r.top},f=()=>Math.min(1,t.s/150);
t.out.addEventListener('pointermove',e=>{at(e);if(!t.to&&e.pointerType==='mouse')t.to=22*f();wake()},{passive:true});
t.out.addEventListener('pointerdown',e=>{at(e);t.to=115*f();t.rip=1;t.clock=0;wake()},{passive:true});
const off=()=>{t.to=0;wake()};['pointerup','pointercancel','pointerleave'].forEach(n=>t.out.addEventListener(n,off,{passive:true}))});
if(document.documentElement.classList.contains('opening')){const t=T[0];t.open=true;t.age=0;addEventListener('opening',()=>{t.going=performance.now();wake()},{once:true})}
let W0=0,H0=0,timer;const all=()=>{W0=innerWidth;H0=innerHeight;T.forEach(build)};
// phones resize whenever the address bar slides away; only a real change of size needs new letters
addEventListener('resize',()=>{if(innerWidth===W0&&(innerWidth<=900||innerHeight===H0))return;clearTimeout(timer);timer=setTimeout(all,120)});
window.titled=document.fonts.load(FACE(100)).then(all).catch(e=>console.warn('Plain titles:',e.message||e));
})();
