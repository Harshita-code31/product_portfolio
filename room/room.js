/* The room: redraws the background photo with real depth.
   depth.webp says how near each part of the photo is (black far, white near).
   Titles travel forward through that depth, so furniture can cover them and they cast shadows on it.
   Without WebGL2, or with reduced motion on, the page keeps the plain photo and the CSS titles. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,img=document.getElementById('bg');
if(still||!img)return;
const cv=document.createElement('canvas');cv.id='room';cv.setAttribute('aria-hidden','true');
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
if(!gl)return;
const fine=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'); // smoother puff where supported
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const FS=`#version 300 es
precision highp float;
uniform sampler2D photo,depth,word;
uniform vec2 res,size,cam;          // viewport and photo size, CSS px
uniform float dpr,top,titleOn,titleZ,titleScale,grain;
uniform vec4 poke;                  // finger x, y, how hard, ripple size
uniform vec3 wob;                   // jiggle, stretch, clock
uniform vec4 hunt;                  // thermal beam x, y, radius, and how dark the room is
uniform sampler2D girl;             // the lost toy: two waving poses in colour, then the same two as heat
uniform vec4 him;                   // where she is: x, y, height, clock
uniform float seen;                 // 0 thermal view, 1 found, in full colour
out vec4 o;
const float FOCUS=.42;
float D(vec2 q){return texture(depth,q).r;}
// the word texture holds the rounded letter shape in r and how puffed up it is in g
vec2 T(vec2 p,float lod){vec2 u=p/res;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec2(0);return textureLod(word,u,lod).rg;}
float W(vec2 p,float lod){return T(p,lod).r;}
float edge(float v){return smoothstep(.45,.55,v);}
vec2 squish(vec2 p){
 p.y=res.y*.5+(p.y-res.y*.5)/(1.+wob.y);
 p+=vec2(.3*sin(p.y*.021),.65+.35*sin(p.x*.013))*wob.x;
 vec2 d=p-poke.xy;float r=length(d)+.001,R=clamp(res.x*.12,70.,170.);
 p-=d/R*exp(-r*r/(R*R))*poke.z;
 p-=d/r*sin(r*.04-wob.z*13.)*exp(-r*.0045)*poke.w;
 return p;}
vec3 soft(vec2 q){vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=textureLod(photo,q+vec2(x,y)*vec2(.0075,.006),3.).rgb;return c/9.;}
vec4 toy(vec2 p,float heat){p.y+=abs(sin(him.w*5.))*.03;vec2 u=vec2(p.x/.88,p.y)+.5;if(u.x<.004||u.y<.004||u.x>.996||u.y>.996)return vec4(0);
 return textureLod(girl,vec2((u.x+step(.5,fract(him.w*2.2))+heat*2.)*.25,u.y),0.);}
vec3 thermal(float h){vec3 a=mix(vec3(.03,.01,.1),vec3(.4,.05,.45),smoothstep(0.,.35,h));a=mix(a,vec3(.98,.42,.1),smoothstep(.35,.68,h));return mix(a,vec3(1.,.96,.74),smoothstep(.68,1.,h));}
void main(){
 vec2 px=vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr;
 vec2 uv=(px+vec2((size.x-res.x)*.5,top))/size;
 uv=(uv-.5)*.95+.5;
 // walk from the nearest layer back until the view ray meets the photo
 float t=1.,step=1./16.,z=0.,pd=0.,pt=1.;vec2 q=uv;
 for(int i=0;i<=16;i++){q=uv+cam*(t-FOCUS);z=D(q);if(z>=t){float a=z-t,b=pt-pd;t=mix(t,pt,a/max(a+b,1e-4));q=uv+cam*(t-FOCUS);z=D(q);break;}pd=z;pt=t;t-=step;}
 vec3 c=texture(photo,q).rgb;
 float face=0.,side=0.;
 vec2 lp=(px+cam*(titleZ-FOCUS)*size-res*.5)/titleScale+res*.5;
 lp=squish(lp);
 if(titleOn>0.){
  float gap=titleZ-z;
  // sun comes from the window on the left, so shadows fall right and down, softer with distance
  float sh=W(lp-vec2(74.,58.)*gap*min(1.,res.x/1100.),1.5+clamp(gap,0.,1.)*5.);
  c*=1.-.72*sh*titleOn*smoothstep(.0,.08,gap)*smoothstep(.05,.18,z);
 }
 // the 4px dot screen sits on the room, never on the letters
 float dot4=1.-smoothstep(.8,1.05,length(mod(px,4.)-2.));dot4*=mix(.35,1.,smoothstep(500.,900.,res.x)); // calmer behind text on phones
 c=mix(c,vec3(.102,.059,.027),.2);c=mix(c,vec3(.102,.059,.027),dot4);
 if(titleOn>0.){
  float vis=smoothstep(-.015,.015,titleZ-z)*titleOn;
  vec2 me=T(lp,0.);face=edge(me.r);
  vec2 ext=(vec2(7.,11.)+cam*vec2(420.,160.))*clamp(res.x/1100.,.4,1.);
  for(int i=1;i<=8;i++)side=max(side,edge(W(lp-ext*float(i)/8.,0.)));
  if(vis*max(face,side)>0.){
  float e=grain; // slope measured across exactly one blur step, which cancels the blur's own ripple
  vec2 n=-vec2(T(lp+vec2(e,0),0.).g-T(lp-vec2(e,0),0.).g,T(lp+vec2(0,e),0.).g-T(lp-vec2(0,e),0.).g)/(2.*e)*clamp(res.x*.034,16.,48.);
  vec3 N=normalize(vec3(n,1.)),L=normalize(vec3(-.5,-.62,.62)),Hv=normalize(L+vec3(0,0,1));
  vec3 s=soft(uv-N.xy*.05)*1.12;float g=dot(s,vec3(.213,.715,.072));s=clamp(mix(vec3(g),s,1.6),0.,1.);
  float dl=clamp(dot(N,L)*.8+.2,0.,1.),sp=max(dot(N,Hv),0.);
  vec3 lit=mix(s,vec3(1.,.95,.88),.4)*(.5+.72*dl);
  lit+=vec3(1.,.55,.24)*.42*pow(clamp(dot(N.xy,vec2(.6)),0.,1.),1.3);
  lit+=vec3(1.,.96,.88)*(.75*pow(sp,70.)+.12*pow(sp,12.));
  c=mix(c,s*vec3(.5,.34,.24)+vec3(.07,.03,.01),side*(1.-face)*vis);
  c=mix(c,lit,face*vis);}
 }
 if(hunt.w>0.){
  vec2 p=(px-him.xy)/him.z;vec4 warm=toy(p,1.),real=toy(p,0.);
  float h=.04+dot(texture(photo,q).rgb,vec3(.3,.59,.11))*.5;h+=.16*exp(-dot(p,p)*7.);
  float b=1.-smoothstep(hunt.z*.86,hunt.z,length(px-hunt.xy)),rim=smoothstep(hunt.z*.9,hunt.z,length(px-hunt.xy))*b*2.;
  vec3 hot=thermal(mix(h,warm.r*.92+.08,warm.a)),lit=mix(texture(photo,q).rgb*1.15+vec3(.07,.045,.025),real.rgb,real.a);
  c=mix(c,mix(c*.045,mix(hot,lit,seen)+vec3(1.,.6,.3)*rim*.5,b),hunt.w);
 }
 o=vec4(c,1);
}`;
const PUFF=`#version 300 es
precision highp float;uniform sampler2D src;uniform vec2 res,size;uniform float sig;out vec4 o;
float B(vec2 u,float s){float a=0.,w=0.;for(int y=-10;y<=10;y++)for(int x=-10;x<=10;x++){vec2 d=vec2(x,y)/3.7;float k=exp(-dot(d,d)*.5);a+=k*textureLod(src,u+d*s/res,max(0.,log2(s/3.7)-.5)).r;w+=k;}return a/w;}
void main(){vec2 u=gl_FragCoord.xy/size;float a=B(u,sig),b=B(u,sig*3.2);o=vec4(a,sqrt(clamp(a,0.,1.))*.5+b*.7,0,1);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
const root=document.documentElement,titles=[...document.querySelectorAll('.frost')],words=[];
const U={};let ready=false,dirty=true,quality=1,mx=0,my=0,x=0,y=0,last='',tested=false,hot=false,pr,pp,todo=[];const PU={};
const tex=(unit,src,one)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
gl.texImage2D(gl.TEXTURE_2D,0,one?gl.R8:gl.RGBA,one?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
// index.html hands over each title canvas whenever it redraws them; inflate it once and keep the result
function puff(c){const src=tex(3,c,true),w=c.width>>1,h=c.height>>1,t=gl.createTexture(),fb=gl.createFramebuffer();
gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);fine?gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,w,h,0,gl.RG,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,w,h,0,gl.RG,gl.UNSIGNED_BYTE,null);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
gl.useProgram(pp);gl.viewport(0,0,w,h);gl.uniform1i(PU.src,3);gl.uniform2f(PU.res,c.width,c.height);gl.uniform2f(PU.out,w,h);gl.uniform1f(PU.sig,Math.max(1.5,c._s*.019*c.width/innerWidth));gl.drawArrays(gl.TRIANGLES,0,3);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteTexture(src);gl.generateMipmap(gl.TEXTURE_2D);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.useProgram(pr);t._e=Math.max(.8,c._s*.019*3.2/3.7/2);return t}
addEventListener('titlemasks',e=>{if(!ready||gl.isContextLost())return;todo=e.detail.map((c,i)=>[c,i])});
// soft-body springs: a = where it is, v = speed, underdamped so it overshoots and settles
const spr=(k,c)=>({a:0,v:0,to:0,k,c}),step=(s,dt)=>{for(let n=0;n<2;n++){s.v+=((s.to-s.a)*s.k-s.v*s.c)*dt/2;s.a+=s.v*dt/2}return s.a};
const push=spr(190,9),jig=spr(150,7),str=spr(170,9);let fx=0,fy=0,down=false,rip=0,clock=0,lt=0,ls=scrollY;
const at=e=>{fx=e.clientX;fy=e.clientY};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||down)at(e)},{passive:true});
addEventListener('pointerdown',e=>{if(!document.getElementById('veil').hidden)return;at(e);down=true;rip=1;clock=0},{passive:true});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>{down=false},{passive:true}));
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}},{passive:true});
root.addEventListener('pointerleave',()=>{mx=my=0});
addEventListener('resize',()=>dirty=true);
cv.addEventListener('webglcontextlost',()=>{ready=false;root.classList.remove('gl')});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=v=>(v=clamp(v,0,1),v*v*(3-2*v));
const beam=window.roomHunt={x:0,y:0,r:0,a:0,px:0,py:0,s:1,seen:0,ok:false};let was=0;
function draw(t){if(!ready)return;requestAnimationFrame(draw);if(beam.a||was)dirty=true;was=beam.a;
if(todo.length){const [c,i]=todo.shift();if(words[i])gl.deleteTexture(words[i]);words[i]=puff(c);dirty=true} // one per frame, so loading never stalls
const dt=Math.min(.034,(t-lt)/1000||.016),sv=clamp((scrollY-ls)/dt,-3000,3000);lt=t;ls=scrollY;
push.to=down?120:mx||my?26:0;const soft=innerWidth<=900?.25:1;jig.to=sv*.011*soft;str.to=clamp(Math.abs(sv)*.00005,0,.13)*soft;[push,jig,str].forEach(s=>step(s,dt));rip*=Math.exp(-dt*3.2);clock+=dt;if(rip<.01)rip=0;
x+=(mx-x)*.06;y+=(my-y)*.06;
const w=cv.clientWidth,h=cv.clientHeight,max=root.scrollHeight-innerHeight,p=max>0?clamp(scrollY/max,0,1):0;
const key=[x.toFixed(3),y.toFixed(3),scrollY.toFixed(1),w,h,hot?[fx,fy,push.a.toFixed(1),jig.a.toFixed(1),str.a.toFixed(3),rip.toFixed(3)]:0].join();if(key===last&&!dirty)return;last=key;dirty=false;hot=false;
const r=Math.max(1,Math.min(2,devicePixelRatio||1)*quality),cw=Math.round(w*r),ch=Math.round(h*r);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
gl.viewport(0,0,cw,ch);
const bh=img.offsetHeight,s=Math.max(w/1080,bh/1350),W=1080*s,H=1350*s;
gl.uniform2f(U.res,w,h);gl.uniform2f(U.size,W,H);gl.uniform1f(U.dpr,r);gl.uniform1f(U.top,(H-bh)/2+p*(bh-innerHeight));
gl.uniform2f(U.cam,x*.026,y*.012+(p-.5)*.05);
let on=0;titles.forEach((el,i)=>{const b=el.parentElement.getBoundingClientRect(),d=(b.top+b.height/2-innerHeight/2)/innerHeight,o=clamp(innerWidth<=900?(.6-Math.abs(d))*5:(.85-Math.abs(d))*2,0,1);
if(o>0&&words[i]){on=o;hot=true;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,words[i]);gl.uniform1f(U.titleZ,.2+.74*ease((.62-d)/.5));gl.uniform1f(U.titleScale,1-d*.14);gl.uniform1f(U.grain,words[i]._e)}});
gl.uniform1f(U.titleOn,on*(1-beam.a));gl.uniform4f(U.hunt,beam.x,beam.y,beam.r,beam.a);gl.uniform4f(U.him,beam.px,beam.py,beam.s,(t/1000)%628);gl.uniform1f(U.seen,beam.seen);gl.uniform4f(U.poke,fx,fy,push.a*Math.min(1,w/1100),rip*16*Math.min(1,w/900));gl.uniform3f(U.wob,jig.a,str.a,clock);gl.drawArrays(gl.TRIANGLES,0,3);
// time the GPU once, on the first title seen (the costliest view); frame rate is no guide, browsers cap it to save power
if(on&&!tested){tested=true;const b=new Uint8Array(4),go=n=>{const t=performance.now();for(let i=0;i<n;i++){gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b)}return(performance.now()-t)/n};
go(1);const ms=go(3);cv.dataset.ms=ms.toFixed(1);if(ms>7){quality=ms>14?.5:.75;dirty=true}}
if(!root.classList.contains('gl'))root.classList.add('gl')}
const dep=new Image();dep.src='room/depth.webp';
const loaded=i=>new Promise((ok,no)=>{if(i.complete&&i.naturalWidth)ok();else{i.addEventListener('load',ok);i.addEventListener('error',()=>no(Error('image missing')))}});
Promise.all([loaded(img),loaded(dep)]).then(()=>{
const link=f=>{const g=gl.createProgram();gl.attachShader(g,sh(gl.VERTEX_SHADER,VS));gl.attachShader(g,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(g));return g};
pr=link(FS);pp=link(PUFF);['src','res','sig'].forEach(n=>PU[n]=gl.getUniformLocation(pp,n));PU.out=gl.getUniformLocation(pp,'size');gl.useProgram(pr);
['photo','depth','word','res','size','cam','dpr','top','titleOn','titleZ','titleScale','grain','poke','wob','hunt','him','girl','seen'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
tex(0,img);tex(1,dep,true);gl.uniform1i(U.photo,0);gl.uniform1i(U.depth,1);gl.uniform1i(U.word,2);gl.uniform1i(U.girl,6);
const her=new Image();her.src='room/girl.webp';loaded(her).then(()=>{tex(6,her);beam.ok=true},()=>{});
gl.bindVertexArray(gl.createVertexArray());img.after(cv);ready=true;dispatchEvent(new Event('roomready'));requestAnimationFrame(draw)
}).catch(e=>console.warn('Room depth is off:',e.message));
})();
