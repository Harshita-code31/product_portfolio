/* The rescue drone: the room is dark and the drone's thermal camera is the only way to see. Find her and the lights come on. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=6.2832;
const pic=s=>{const i=new Image();i.src=s;return i},drone=pic('room/big/drone-s.webp'),girl=pic('room/girl.webp');
// brightness to colour: once for the dark room, once for the thermal camera
const ramp=stops=>{const t=new Uint8ClampedArray(768);for(let i=0;i<256;i++){const p=i/255*(stops.length-1),a=Math.min(stops.length-2,p|0),k=p-a;for(let c=0;c<3;c++)t[i*3+c]=stops[a][c]+(stops[a+1][c]-stops[a][c])*k}return t};
const NIGHT=ramp([[7,28,35],[12,42,52],[24,74,86],[46,116,128]]),HEAT=ramp([[24,8,56],[74,20,116],[150,34,116],[206,66,74]]);
const tint=(src,t)=>{const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const d=src.getContext('2d').getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const l=(p[i]*77+p[i+1]*151+p[i+2]*28>>8)*3;p[i]=t[l];p[i+1]=t[l+1];p[i+2]=t[l+2]}c.getContext('2d').putImageData(d,0,0);return c};
const fly=async host=>{await Promise.all([drone.decode(),girl.decode()]).catch(()=>{});if(!host.isConnected)return;
const {ui,act,q,W,V}=window.inlineStage(host,'Rescue drone search','night'),touch=matchMedia('(pointer:coarse)').matches||W<560,d=Math.min(1.5,devicePixelRatio||1);
act.innerHTML='<div class="cam" tabindex="0" aria-label="Thermal camera. Use the arrow keys to fly."><canvas></canvas></div><div class="top"><p class="say" role="status"></p></div><button type="button" class="btn again">Fly again</button>';
const cam=q('.cam'),cv=cam.firstChild,g=cv.getContext('2d'),say=t=>q('.say').textContent=t;cv.width=W*d;cv.height=V*d;
const lit=window.roomPhoto(cv.width,cv.height),night=tint(lit,NIGHT),heat=tint(lit,HEAT),R=cl(W*.17,82,122),S=Math.min(V*.4,W*.5,250),dw=cl(W*.23,104,158),dh=dw*drone.naturalHeight/drone.naturalWidth,fw=girl.naturalWidth/4,fh=girl.naturalHeight;
let x,y,tx,ty,hx,hy,t0,last,near,found,tilt;const held={};
// she hides on the far side of the room from where the drone starts, somewhere new each time
const begin=()=>{const left=Math.random()<.5;x=tx=W*(left?.17:.83);y=ty=V*.5;hx=W*(left?.62+Math.random()*.2:.38-Math.random()*.2);hy=V*(.56+Math.random()*.18);t0=last=performance.now();near=0;found=0;tilt=0;ui.classList.remove('done');say('Someone is in here. '+(touch?'Drag to look around':'Move the drone to find them')+'.')};
const aim=e=>{if(found)return;const r=cam.getBoundingClientRect();tx=cl(e.clientX-r.left,0,W);ty=cl(e.clientY-r.top,0,V)};cam.onpointerdown=cam.onpointermove=aim;
cam.onkeydown=cam.onkeyup=e=>{if(e.key.startsWith('Arrow')){held[e.key]=e.type==='keydown';e.preventDefault()}};
q('.again').onclick=()=>{begin();cam.focus({preventScroll:true})};
const her=(t,n)=>{const f=n+(still?0:(t/300|0)%2),w=S*fw/fh;g.drawImage(girl,f*fw,0,fw,fh,hx-w/2,hy-S/2,w,S)};
const disc=(r,f)=>{g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();f();g.restore()};
let on=true;new IntersectionObserver(e=>{const was=on;on=e[0].isIntersecting;if(on&&!was){last=performance.now();requestAnimationFrame(step)}}).observe(ui);
const step=t=>{if(!ui.isConnected||!on)return;const dt=cl((t-last)/1000,0,.05),k=1-Math.exp(-dt*9),ox=x;last=t;
if(!found){const v=W*.7*dt;tx=cl(tx+((held.ArrowRight?1:0)-(held.ArrowLeft?1:0))*v,0,W);ty=cl(ty+((held.ArrowDown?1:0)-(held.ArrowUp?1:0))*v,0,V)}
x+=(tx-x)*k;y+=(ty-y)*k;if(dt)tilt+=(cl((x-ox)/dt*.0006,-.34,.34)-tilt)*k;
// the beam slowly widens, so nobody stays stuck
const r=R*(1+.7*cl((t-t0-7000)/9000,0,1));
if(!found){near=Math.hypot(x-hx,y-hy)<r*.55?near+dt:0;if(near>.35){found=t;tx=hx;ty=hy;say('You found them. My model does this in drone footage, with over 80% precision.');ui.classList.add('done')}}
g.setTransform(d,0,0,d,0,0);g.drawImage(night,0,0,W,V);
disc(r,()=>{g.drawImage(heat,0,0,W,V);const w=g.createRadialGradient(hx,hy,0,hx,hy,S*.75);w.addColorStop(0,'#ff8a3c99');w.addColorStop(1,'#ff8a3c00');g.fillStyle=w;g.fillRect(0,0,W,V);her(t,2)});
const open=found?still?1:cl((t-found-250)/900,0,1):0,o=open*open*(3-2*open);
if(o>0)disc(r+o*Math.hypot(W,V),()=>{g.drawImage(lit,0,0,W,V);her(t,0)});
if(o<1){g.globalAlpha=1-o;g.lineWidth=12;g.strokeStyle='#ffe7bf33';g.beginPath();g.arc(x,y,r+3,0,TAU);g.stroke();g.lineWidth=4;g.strokeStyle='#ffe7bf';g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.globalAlpha=1}
const lift=found?Math.min(r,S*.62):r,bob=still?0:Math.sin(t/420)*4;g.save();g.translate(cl(x,dw*.4,W-dw*.4),Math.max(dh*.5+(W<560?92:78),y-lift-dh*.35)+bob);g.rotate(tilt);g.drawImage(drone,-dw/2,-dh/2,dw,dh);g.restore();
requestAnimationFrame(step)};
begin();requestAnimationFrame(step)};
window.demos.uav=host=>window.whenSeen(host,()=>fly(host));
})();
