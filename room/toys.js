/* The giant squishies. Press one and it dents under your finger; pull it and it leans, then springs back.
   One hidden WebGL canvas does the bending and copies the result into the toy being touched. At rest a toy is just its picture. */
(()=>{
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const cv=document.createElement('canvas'),gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:true}),N=44,M=.12;
const make=el=>({el,img:el.firstElementChild,cv:null,tex:null,px:.5,py:.5,a:0,va:0,to:0,x:0,y:0,vx:0,vy:0,tx:0,ty:0,q:0,vq:0,seen:false}),T=[...document.querySelectorAll('.sq')].map(make);
let U,ready=false;
if(gl){
const VS=`attribute vec2 u;uniform vec2 size,poke;uniform float a,m;varying vec2 v;varying vec2 g;
void main(){vec2 p=u*size,d=p-poke*size;float R=min(size.x,size.y)*.3,k=exp(-dot(d,d)/(R*R));
g=d/R*k*a;p-=d*k*a*.42;v=u;vec2 c=(p/size+m)/(1.+2.*m);gl_Position=vec4(c.x*2.-1.,1.-c.y*2.,0,1);}`;
const FS=`precision mediump float;uniform sampler2D t;varying vec2 v;varying vec2 g;
void main(){vec4 c=texture2D(t,v);float s=dot(g,vec2(.63,.77)),d=length(g);
c.rgb*=1.+clamp(s*.95,-.5,.42);c.rgb+=c.a*pow(max(s,0.),2.)*.55*vec3(1.,.95,.86);c.rgb*=1.-d*.1;gl_FragColor=c;}`;
const pr=gl.createProgram();[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]].forEach(([k,s])=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(x));gl.attachShader(pr,x)});
gl.linkProgram(pr);ready=gl.getProgramParameter(pr,gl.LINK_STATUS);
if(ready){gl.useProgram(pr);U={};['size','poke','a','m'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));const q=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=x/N,b=y/N,c=(x+1)/N,d=(y+1)/N;q.push(a,b,c,b,a,d,a,d,c,b,c,d)}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);const l=gl.getAttribLocation(pr,'u');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)}}
const load=o=>{if(o.tex||!ready||!o.img.complete||!o.img.naturalWidth)return;o.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o.img);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));o.cv=document.createElement('canvas');o.cv.setAttribute('aria-hidden','true');o.el.append(o.cv)};
const paint=o=>{const bent=Math.abs(o.a)>.012&&o.tex&&!gl.isContextLost();o.el.classList.toggle('bent',!!bent);
if(bent&&o.el.offsetWidth){const r=Math.min(1.5,devicePixelRatio||1),w=o.el.offsetWidth,h=o.el.offsetHeight,W=Math.round(w*(1+2*M)*r),H=Math.round(h*(1+2*M)*r);
if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}if(o.cv.width!==W||o.cv.height!==H){o.cv.width=W;o.cv.height=H}
gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.uniform2f(U.size,w,h);gl.uniform2f(U.poke,o.px,o.py);gl.uniform1f(U.a,o.a);gl.uniform1f(U.m,M);gl.drawArrays(gl.TRIANGLES,0,N*N*6);
const c=o.cv.getContext('2d');c.clearRect(0,0,W,H);c.drawImage(cv,0,0)}
o.el.style.transform=o.q||o.x||o.y?`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) skewX(${(-o.x*.03).toFixed(2)}deg) scale(${(1-o.q*.7).toFixed(4)},${(1+o.q).toFixed(4)})`:''};
let run=false,lt=0,grab=null;
const live=t=>{const dt=Math.min(.034,(t-lt)/1000||.016);lt=t;let busy=false;
for(const o of T){if(!(o.to||o.tx||o.ty||o.a||o.va||o.q||o.vq||o.x||o.y))continue;
for(let n=0;n<3;n++){const d=dt/3;o.va+=((o.to-o.a)*230-o.va*10)*d;o.a+=o.va*d;o.vq+=((-o.to*.05-o.q)*240-o.vq*8)*d;o.q+=o.vq*d;const k=grab?.o===o?320:120,c=grab?.o===o?24:8;o.vx+=((o.tx-o.x)*k-o.vx*c)*d;o.vy+=((o.ty-o.y)*k-o.vy*c)*d;o.x+=o.vx*d;o.y+=o.vy*d}
if(!o.to&&!o.tx&&!o.ty&&Math.abs(o.a)+Math.abs(o.q)<.003&&Math.abs(o.va)+Math.abs(o.vq)<.03&&Math.abs(o.x)+Math.abs(o.y)<.3&&Math.abs(o.vx)+Math.abs(o.vy)<3)o.a=o.va=o.q=o.vq=o.x=o.y=o.vx=o.vy=0;else busy=true;paint(o)}
run=busy;if(busy)requestAnimationFrame(live)};
const wake=()=>{if(!run){run=true;lt=performance.now();requestAnimationFrame(live)}};
const at=(o,e)=>{// undo the toy's own rotation, so the dent is under the finger
const r=o.el.getBoundingClientRect(),z=parseFloat(getComputedStyle(o.el).rotate)*Math.PI/180||0,x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,c=Math.cos(-z),s=Math.sin(-z);o.px=(x*c-y*s)/o.el.offsetWidth+.5;o.py=(x*s+y*c)/o.el.offsetHeight+.5};
const wire=o=>{o.el.addEventListener('pointerenter',()=>load(o));
o.el.addEventListener('pointermove',e=>{if(grab)return;at(o,e);if(e.pointerType==='mouse'){load(o);o.to=.34;wake()}},{passive:true});
o.el.addEventListener('pointerleave',()=>{if(grab?.o!==o){o.to=0;wake()}});
o.el.addEventListener('pointerdown',e=>{load(o);at(o,e);o.to=1;grab={o,x:e.clientX,y:e.clientY};wake()})};T.forEach(wire);
// the toy inside an opened project; the one before it is gone, so let it go
let guest=null;window.softToy=el=>{if(guest){T.splice(T.indexOf(guest),1);if(guest.tex)gl.deleteTexture(guest.tex)}guest=make(el);T.push(guest);wire(guest);guest.vq=-1.5;wake()};
addEventListener('pointermove',e=>{if(!grab)return;const dx=e.clientX-grab.x,dy=e.clientY-grab.y,d=Math.hypot(dx,dy),k=d>10?150*(1-Math.exp(-(d-10)/260))/d:0;grab.o.tx=dx*k;grab.o.ty=dy*k;wake()},{passive:true});
const drop=()=>{if(grab){const o=grab.o;grab=null;o.to=o.tx=o.ty=0;o.vq+=1.1;wake()}};addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
// each one lands softly the first time you reach it
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const o=T.find(o=>o.el===e.target);io.unobserve(o.el);o.vq-=1.5;wake()}),{threshold:.45});T.forEach(o=>io.observe(o.el));
})();
