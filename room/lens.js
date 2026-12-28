/* Two of my Snapchat lenses, playable: Room Raiders and Colour Hunt. The photo of the room stands in for the camera. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const G={raiders:['Room Raiders','alien','cb2e5234e0ce4564a305e9d6a5cf3e87'],hunt:['Colour Hunt','hunt','55a6732004854076b76d3e8751a56376']};
const pic=n=>{const i=new Image();i.src=`room/toys/${n}.webp`;return i},art={alien:pic('alien'),ship:pic('ship')};
// colour distance the way eyes see it (CIE Lab)
const lab=(r,g,b)=>{[r,g,b]=[r,g,b].map(v=>(v/=255)>.04045?((v+.055)/1.055)**2.4:v/12.92);const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((r*.4124+g*.3576+b*.1805)/.9505),y=f(r*.2126+g*.7152+b*.0722),z=f((r*.0193+g*.1192+b*.9505)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

window.lensDemo=from=>{const stage=window.openStage(from,'Snapchat lens games');if(!stage)return;
const {ui,act,q,later,anim,end,W,V,small}=stage,played=new Set();
const choose=()=>{act.innerHTML=`<div class="goals two"><p>Pick one of my lenses to play</p>${Object.keys(G).map((k,i)=>`<button type="button" data-game="${k}" style="--i:${i}"><img src="room/toys/${G[k][1]}.webp" alt="" draggable="false"><span>${G[k][0]}</span></button>`).join('')}</div>`;
act.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>play(b.dataset.game));q('[data-game]').focus({preventScroll:true})};

const play=k=>{ui.classList.remove('done');const top=small?100:108,fh=Math.round(cl(V-top-160,240,620)),fw=Math.round(Math.min(W-28,fh*(small?.92:1.3)));
act.innerHTML=`<p class="goal">${G[k][0]}</p><p class="now" role="status"></p><div class="cam" style="top:${top}px;width:${fw}px;height:${fh}px;margin-left:${-fw/2}px"><canvas></canvas><i class="fan" aria-hidden="true"></i></div><div class="outro"><p>These two games get shared over 3x more often than my most-played lens.</p><div></div></div>`;
const cam=q('.cam'),cv=q('canvas'),g=cv.getContext('2d',{willReadFrequently:k==='hunt'}),d=k==='hunt'?1:Math.min(2,devicePixelRatio||1),say=t=>q('.now').textContent=t;
cv.width=fw*d;cv.height=fh*d;g.scale(d,d);q('.shut').focus({preventScroll:true});
// the camera view: the room photo, filling the frame
const room=document.getElementById('bg'),view=document.createElement('canvas');view.width=cv.width;view.height=cv.height;const vg=view.getContext('2d',{willReadFrequently:true}),m=Math.max(cv.width/room.naturalWidth,cv.height/room.naturalHeight),rw=room.naturalWidth*m,rh=room.naturalHeight*m;
vg.drawImage(room,(cv.width-rw)/2,(cv.height-rh)*.5,rw,rh);
let px=fw/2,py=fh/2,over=false,last=performance.now();const held={};
const aim=e=>{const r=cam.getBoundingClientRect();px=cl(e.clientX-r.left,0,fw);py=cl(e.clientY-r.top,0,fh)};
ui.onpointermove=ui.onpointerdown=e=>{if(!e.target.closest('button,a'))aim(e)};
// a drag inside the game steers it, so it must not count as a swipe to leave
cam.ontouchstart=cam.ontouchmove=e=>e.stopPropagation();
const key=e=>{if(!cam.isConnected){removeEventListener('keydown',key);removeEventListener('keyup',key);return}if(e.key.startsWith('Arrow')){held[e.key]=e.type==='keydown';e.preventDefault()}};addEventListener('keydown',key);addEventListener('keyup',key);
const win=t=>{if(over)return;over=true;played.add(k);say(t);
const other=Object.keys(G).find(x=>!played.has(x)),box=q('.outro div'),snap=`<a class="get${other?' more':''}" href="https://www.snapchat.com/unlock/?type=SNAPCODE&uuid=${G[k][2]}&metadata=01" target="_blank" rel="noopener">Try it on Snapchat</a>`;
box.innerHTML=other?`<button type="button" class="next">Play ${G[other][0]}</button>${snap}`:`${snap}<button type="button" class="more read">Read more</button>`;
if(other)q('.next').onclick=()=>play(other);else q('.read').onclick=()=>{end();document.querySelector('main [data-open=effects]').click()};
q('.fan').classList.add('on');later(still?0:700,()=>ui.classList.add('done'))};
const tick=(k==='raiders'?raiders:hunt)({g,fw,fh,view,say,win,small,px:()=>px,py:()=>py});
(function loop(t){if(!cam.isConnected||ui.classList.contains('bye'))return;const dt=Math.min(.04,(t-last)/1000||.016),v=fw*.8*dt;last=t;
px=cl(px+((held.ArrowRight?1:0)-(held.ArrowLeft?1:0))*v,0,fw);py=cl(py+((held.ArrowDown?1:0)-(held.ArrowUp?1:0))*v,0,fh);
g.globalAlpha=1;g.drawImage(view,0,0,fw,fh);tick(dt,t,over);requestAnimationFrame(loop)})(last)};

// Room Raiders: steer left and right, the ship fires by itself
const raiders=({g,fw,fh,say,win,px,small})=>{const cols=6,rows=3,s=Math.min(fw/9.5,fh/8.5),gap=s*1.3,ship=s*1.45,foes=[],shots=[],bits=[];
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)foes.push({c,r,q:0,vq:0,in:-(r*.12+c*.05)});
let x=fw/2,ox=x,wait=.7,time=0,tilt=0,kick=0;say(small?'Drag to aim. It fires by itself.':'Move to aim. It fires by itself.');
return(dt,t,over)=>{time+=dt;g.fillStyle='#0a040152';g.fillRect(0,0,fw,fh);
x+=(cl(px(),ship/2,fw-ship/2)-x)*(1-Math.exp(-dt*14));tilt+=(cl((x-ox)/dt*.0006,-.35,.35)-tilt)*(1-Math.exp(-dt*12));ox=x;kick*=Math.exp(-dt*14);
const sway=Math.sin(time*1.15)*Math.max(0,(fw-gap*cols)/2-4),top=s*.95+Math.min(fh*.2,time*fh*.014),y=fh-ship*.72;
wait-=dt;if(!over&&wait<=0){wait=.19;kick=1;shots.push({x,y:y-ship*.5})}
for(const f of foes){f.in+=dt;const e=cl(f.in/.45,0,1);f.x=fw/2+(f.c-(cols-1)/2)*gap+sway;f.y=top+f.r*gap*.92-(1-e)*(1-e)*fh*.5;const w=Math.sin(time*7+f.c+f.r)*.06;g.save();g.translate(f.x,f.y+s*.4);g.scale(1+w,1-w);g.drawImage(art.alien,-s/2,-s*.8,s,s*.82);g.restore()}
g.fillStyle='#ffe27a';for(const b of shots){b.y-=fh*1.25*dt;g.beginPath();g.roundRect(b.x-s*.07,b.y-s*.24,s*.14,s*.48,s*.07);g.fill();
const hit=foes.findIndex(f=>f.in>.4&&Math.abs(f.x-b.x)<s*.56&&Math.abs(f.y-b.y)<s*.45);if(hit>=0){const f=foes.splice(hit,1)[0];b.y=-99;bits.push({x:f.x,y:f.y,a:0,big:true});for(let i=0;i<7;i++){const a=i/7*6.28+Math.random();bits.push({x:f.x,y:f.y,vx:Math.cos(a)*s*3.4,vy:Math.sin(a)*s*3.4,a:0,c:['#93ab6c','#fff6e6','#ffe27a'][i%3]})}}}
for(let i=shots.length;i--;)if(shots[i].y<-20)shots.splice(i,1);
for(const b of bits){b.a+=dt;if(b.big){const k=b.a/.22;if(k<1){g.save();g.globalAlpha=1-k;g.translate(b.x,b.y);g.scale(1+k*.9,1-k*.6);g.drawImage(art.alien,-s/2,-s*.41,s,s*.82);g.restore()}}else{b.vy+=s*13*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;g.globalAlpha=cl(1-b.a/.7,0,1);g.fillStyle=b.c;const z=s*.17;g.beginPath();g.roundRect(b.x-z/2,b.y-z/2,z,z,z*.3);g.fill();g.globalAlpha=1}}
for(let i=bits.length;i--;)if(bits[i].a>.7)bits.splice(i,1);
g.save();g.translate(x,y+ship*.5);g.rotate(tilt);g.scale(1+kick*.08,1-kick*.1);g.drawImage(art.ship,-ship/2,-ship,ship,ship);g.restore();
if(!foes.length&&!over)win('Room cleared.')}};

// Colour Hunt: move the frame onto something in the room that matches the colour
const hunt=({g,fw,fh,view,say,win,px,py,small})=>{const vg=view.getContext('2d'),R=small?34:40,z=16,N=26;
const read=(x,y)=>{const d=vg.getImageData(cl(Math.round(x-z/2),0,fw-z),cl(Math.round(y-z/2),0,fh-z),z,z).data;let r=0,G=0,b=0,n=d.length/4;for(let i=0;i<d.length;i+=4){r+=d[i];G+=d[i+1];b+=d[i+2]}return[r/n,G/n,b/n]};
// targets come from the view itself, so each one can really be found: vivid, different from each other, and big enough to hit
const all=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=R+(fw-2*R)*i/(N-1),y=R+20+(fh-2*R-20)*j/(N-1),c=read(x,y);all.push({x,y,c,l:lab(...c)})}
const good=all.map(a=>({...a,n:all.filter(b=>far(a.l,b.l)<11).length/all.length,v:Math.hypot(a.l[1],a.l[2])})).filter(a=>a.n>.012&&a.n<.22&&a.l[0]>24);
const pick=[good.reduce((a,b)=>b.v>a.v?b:a)];while(pick.length<3)pick.push(good.reduce((a,b)=>{const s=o=>Math.min(...pick.map(p=>far(p.l,o.l)))+o.v*.35;return s(b)>s(a)?b:a}));
window.huntTargets=pick;let i=0,x=fw/2,y=fh/2,hold=0,time=0,pop=0,flash=0;const tell=()=>say(small?'Drag the frame onto a match.':'Move the frame onto a match.');tell();
return(dt,t,over)=>{time+=dt;pop+=dt;flash=Math.max(0,flash-dt*3);const k=1-Math.exp(-dt*16);x+=(cl(px(),R,fw-R)-x)*k;y+=(cl(py(),R,fh-R)-y)*k;
const T=pick[Math.min(i,2)],rgb=c=>`rgb(${c.map(Math.round)})`,near=far(lab(...read(x,y)),T.l),ok=!over&&time>.6&&near<13+Math.min(12,Math.max(0,pop-7)*1.2);
hold=cl(hold+(ok?dt/.45:-dt*3),0,1);
if(hold>=1&&!over){i++;hold=0;pop=0;flash=1;if(i===3)win('All three found.');else tell()}
// frame: corners close in as the match is confirmed
const r=R*(1-hold*.16+flash*.14);g.lineCap='round';g.lineWidth=4;for(const[c,w]of[['#0008',8],[ok||flash?'#ffe27a':'#fff',4]]){g.strokeStyle=c;g.lineWidth=w;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.beginPath();g.moveTo(x+a*r,y+b*r*.45);g.lineTo(x+a*r,y+b*r);g.lineTo(x+a*r*.45,y+b*r);g.stroke()}}
g.fillStyle=ok?'#ffe27a':'#fff';g.beginPath();g.arc(x,y,3.5,0,7);g.fill();
if(hold>0){g.strokeStyle='#ffe27a';g.lineWidth=5;g.beginPath();g.arc(x,y,r*.55,-1.57,-1.57+hold*6.28);g.stroke()}
// FIND: badge with the colour, and a dot for each one found
if(!over){const s=1+Math.max(0,.3-pop)*1.1,bx=fw/2,by=38;g.save();g.translate(bx,by);g.scale(s,s);g.fillStyle='#e2558f';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.roundRect(-74,-21,92,42,14);g.fill();g.stroke();g.fillStyle='#fff';g.font='600 19px HG,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('FIND',-28,1);
g.fillStyle=rgb(T.c);g.lineWidth=5;g.beginPath();g.arc(46,0,25,0,7);g.fill();g.stroke();g.restore()}
for(let j=0;j<3;j++){g.beginPath();g.arc(fw/2+(j-1)*22,fh-20,7,0,7);g.fillStyle=j<i?rgb(pick[j].c):'#0006';g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}}};
choose()};
})();
