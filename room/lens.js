/* Two of my Snapchat lenses, playable: Room Raiders and Colour Hunt. The photo of the room stands in for the camera. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const G={raiders:['Room Raiders','alien','cb2e5234e0ce4564a305e9d6a5cf3e87'],hunt:['Colour Hunt','hunt','55a6732004854076b76d3e8751a56376']};
const pic=n=>{const i=new Image();i.src=`room/big/${n}-s.webp`;return i},art={alien:pic('alien'),ship:pic('ship')};
// colour distance the way eyes see it (CIE Lab)
const lab=(r,g,b)=>{[r,g,b]=[r,g,b].map(v=>(v/=255)>.04045?((v+.055)/1.055)**2.4:v/12.92);const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((r*.4124+g*.3576+b*.1805)/.9505),y=f(r*.2126+g*.7152+b*.0722),z=f((r*.0193+g*.1192+b*.9505)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
// a cushion that rises from the bottom when a game is won
const cushion=(inner,her)=>{const c='M-20 58C300 14 640 26 1020 62',d=c+'V102H-20Z';return `<div class="cush"><i class="her" aria-hidden="true"></i><svg class="edge" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/><path d="${d}"/><path d="${d}"/><path d="${c}"/></svg><div class="outro">${inner}</div></div>`};
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

const lenses=host=>{const {ui,act,q,later,W,V,small}=window.inlineStage(host,'Snapchat lens games','leaf'),touch=matchMedia('(pointer:coarse)').matches||W<560,played=new Set();
const choose=()=>{act.innerHTML=`<div class="goals two"><p>Pick one of my lenses to play</p>${Object.keys(G).map((k,i)=>`<button type="button" data-game="${k}" style="--i:${i}"><img src="room/big/${G[k][1]}-s.webp" alt="" draggable="false"><span>${G[k][0]}</span></button>`).join('')}</div>`;
act.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>play(b.dataset.game))};

const play=k=>{ui.classList.remove('done');const fw=W,fh=V,head=small?(k==='hunt'?176:118):(k==='hunt'?210:130);
act.innerHTML=`<div class="cam" tabindex="0" aria-label="Game. Use the arrow keys to move."><canvas></canvas><canvas></canvas></div><div class="top"><p class="goal">${G[k][0]}</p><p class="now" role="status"></p>${k==='hunt'?'<div class="balls" aria-hidden="true"><i></i><i></i><i></i></div>':''}</div>`+cushion('<p>These two games get shared over 3x more often than my most-played lens.</p><div class="ends"></div>',true);
const cam=q('.cam'),[back,cv]=cam.children,g=cv.getContext('2d'),d=Math.min(2,devicePixelRatio||1),say=t=>q('.now').textContent=t;
back.width=cv.width=fw*d;back.height=cv.height=fh*d;g.scale(d,d);cam.focus({preventScroll:true});
// the camera view: the room photo, filling the screen. A second copy at 1:1 is what Colour Hunt reads
const view=window.roomPhoto(fw,fh);back.getContext('2d').drawImage(window.roomPhoto(back.width,back.height),0,0);
let px=fw/2,py=fh/2,over=false,last=performance.now();const held={};
const aim=e=>{const r=cam.getBoundingClientRect();px=cl(e.clientX-r.left,0,fw);py=cl(e.clientY-r.top,0,fh)};
ui.onpointermove=ui.onpointerdown=e=>{if(!e.target.closest('button,a'))aim(e)};
cam.onkeydown=cam.onkeyup=e=>{if(e.key.startsWith('Arrow')){held[e.key]=e.type==='keydown';e.preventDefault()}};
const win=t=>{if(over)return;over=true;played.add(k);say(t);
const other=Object.keys(G).find(x=>!played.has(x)),box=q('.ends'),snap=`<a class="btn quiet" href="https://www.snapchat.com/unlock/?type=SNAPCODE&uuid=${G[k][2]}&metadata=01" target="_blank" rel="noopener">Try it on Snapchat</a>`;
box.innerHTML=other?`<button type="button" class="btn next-game">Play ${G[other][0]}</button>${snap}`:`<button type="button" class="btn next-game">Play again</button>${snap}`;
q('.next-game').onclick=()=>{if(other)play(other);else{played.clear();ui.classList.remove('done');choose()}};
later(still?0:700,()=>ui.classList.add('done'))};
const tick=(k==='raiders'?raiders:hunt)({g,fw,fh,view,say,win,small,touch,head,balls:q('.balls'),px:()=>px,py:()=>py});
(function loop(t){if(!cam.isConnected||!cam.offsetWidth)return;const dt=Math.min(.04,(t-last)/1000||.016),v=fw*.8*dt;last=t;
px=cl(px+((held.ArrowRight?1:0)-(held.ArrowLeft?1:0))*v,0,fw);py=cl(py+((held.ArrowDown?1:0)-(held.ArrowUp?1:0))*v,0,fh);
g.globalAlpha=1;g.clearRect(0,0,fw,fh);tick(dt,t,over);requestAnimationFrame(loop)})(last)};

// Room Raiders: steer left and right, the ship fires by itself
const raiders=({g,fw,fh,say,win,px,small,touch,head})=>{const cols=6,rows=3,s=Math.min(fw/8.6,(fh-head)/7),gap=s*1.3,ship=s*(small?1.7:1.45),foes=[],shots=[],bits=[];
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)foes.push({c,r,q:0,vq:0,in:-(r*.12+c*.05)});
let x=fw/2,ox=x,wait=.7,time=0,tilt=0,kick=0,leave=0;say(touch?'Drag to aim. It fires by itself.':'Move to aim. It fires by itself.');
return(dt,t,over)=>{time+=dt;g.fillStyle='#0a040166';g.fillRect(0,0,fw,fh);
x+=(cl(px(),ship/2,fw-ship/2)-x)*(1-Math.exp(-dt*14));tilt+=(cl((x-ox)/dt*.0006,-.35,.35)-tilt)*(1-Math.exp(-dt*12));ox=x;kick*=Math.exp(-dt*14);
const sway=Math.sin(time*1.15)*Math.max(0,(fw-gap*cols)/2-4),top=head+s*.35+Math.min(fh*.2,time*fh*.014),y=fh-ship*.72-(small?26:10);
wait-=dt;if(!over&&wait<=0){wait=.19;kick=1;shots.push({x,y:y-ship*.5})}
for(const f of foes){f.in+=dt;const e=cl(f.in/.45,0,1);f.x=fw/2+(f.c-(cols-1)/2)*gap+sway;f.y=top+f.r*gap*.92-(1-e)*(1-e)*fh*.5;const w=Math.sin(time*7+f.c+f.r)*.06;g.save();g.translate(f.x,f.y+s*.4);g.scale(1+w,1-w);g.drawImage(art.alien,-s/2,-s*.8,s,s*.82);g.restore()}
g.fillStyle='#ffe27a';for(const b of shots){b.y-=fh*1.25*dt;g.beginPath();g.roundRect(b.x-s*.07,b.y-s*.24,s*.17,s*.5,s*.085);g.fill();
const hit=foes.findIndex(f=>f.in>.4&&Math.abs(f.x-b.x)<s*.56&&Math.abs(f.y-b.y)<s*.45);if(hit>=0){const f=foes.splice(hit,1)[0];b.y=-99;bits.push({x:f.x,y:f.y,a:0,big:true});for(let i=0;i<7;i++){const a=i/7*6.28+Math.random();bits.push({x:f.x,y:f.y,vx:Math.cos(a)*s*3.4,vy:Math.sin(a)*s*3.4,a:0,c:['#8fb35a','#fff6e6','#ffe27a'][i%3]})}}}
for(let i=shots.length;i--;)if(shots[i].y<-20)shots.splice(i,1);
for(const b of bits){b.a+=dt;if(b.big){const k=b.a/.22;if(k<1){g.save();g.globalAlpha=1-k;g.translate(b.x,b.y);g.scale(1+k*.9,1-k*.6);g.drawImage(art.alien,-s/2,-s*.41,s,s*.82);g.restore()}}else{b.vy+=s*13*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;g.globalAlpha=cl(1-b.a/.7,0,1);g.fillStyle=b.c;const z=s*.17;g.beginPath();g.roundRect(b.x-z/2,b.y-z/2,z,z,z*.3);g.fill();g.globalAlpha=1}}
for(let i=bits.length;i--;)if(bits[i].a>.7)bits.splice(i,1);
if(over)leave+=dt*(.3+leave*5);g.save();g.translate(x,y+ship*.5-leave*fh);g.rotate(tilt);g.scale(1+kick*.08,1-kick*.1);g.drawImage(art.ship,-ship/2,-ship,ship,ship);g.restore();
if(!foes.length&&!over)win('Room cleared.')}};

// Colour Hunt: move the frame onto something in the room that matches the colour
const hunt=({g,fw,fh,view,say,win,px,py,small,touch,head,balls})=>{const vg=view.getContext('2d'),R=small?46:66,z=16,N=26;
const read=(x,y)=>{const d=vg.getImageData(cl(Math.round(x-z/2),0,fw-z),cl(Math.round(y-z/2),0,fh-z),z,z).data;let r=0,G=0,b=0,n=d.length/4;for(let i=0;i<d.length;i+=4){r+=d[i];G+=d[i+1];b+=d[i+2]}return[r/n,G/n,b/n]};
// targets come from the view itself, so each one can really be found: vivid, different from each other, and big enough to hit
const all=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=R+(fw-2*R)*i/(N-1),y=head+R*.4+(fh-head-R*1.7)*j/(N-1),c=read(x,y);all.push({x,y,c,l:lab(...c)})}
const good=all.map(a=>({...a,n:all.filter(b=>far(a.l,b.l)<11).length/all.length,v:Math.hypot(a.l[1],a.l[2])})).filter(a=>a.n>.012&&a.n<.22&&a.l[0]>24);
const pick=[good.reduce((a,b)=>b.v>a.v?b:a)];while(pick.length<3)pick.push(good.reduce((a,b)=>{const s=o=>Math.min(...pick.map(p=>far(p.l,o.l)))+o.v*.35;return s(b)>s(a)?b:a}));
let i=0,x=fw/2,y=fh/2,hold=0,time=0,pop=0,flash=0;const tell=()=>{[...balls.children].forEach((b,j)=>{b.className=(j<=i?'on':'')+(j===i?' now':'');b.style.setProperty('--c',`rgb(${pick[j].c.map(Math.round)})`)});say(touch?'Drag the frame onto a match.':'Move the frame onto a match.')};tell();
return(dt,t,over)=>{time+=dt;pop+=dt;flash=Math.max(0,flash-dt*3);const k=1-Math.exp(-dt*16);x+=(cl(px(),R,fw-R)-x)*k;y+=(cl(py(),R,fh-R)-y)*k;
const T=pick[Math.min(i,2)],rgb=c=>`rgb(${c.map(Math.round)})`,near=far(lab(...read(x,y)),T.l),ok=!over&&time>.6&&near<13+Math.min(12,Math.max(0,pop-7)*1.2);
hold=cl(hold+(ok?dt/.45:-dt*3),0,1);
if(hold>=1&&!over){i++;hold=0;pop=0;flash=1;if(i===3){win('All three found.');[...balls.children].forEach(b=>b.className='on')}else tell()}
// frame: corners close in as the match is confirmed
if(over)return;const r=R*(1-hold*.16+flash*.14);g.lineCap='round';for(const[c,w]of[['#1a0a0699',small?13:18],[ok||flash?'#ffd45c':'#fff6e6',small?8:12]]){g.strokeStyle=c;g.lineWidth=w;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.beginPath();g.moveTo(x+a*r,y+b*r*.45);g.lineTo(x+a*r,y+b*r);g.lineTo(x+a*r*.45,y+b*r);g.stroke()}}
g.fillStyle=ok?'#ffe27a':'#fff';g.beginPath();g.arc(x,y,small?5:7,0,7);g.fill();
if(hold>0){g.strokeStyle='#ffe27a';g.lineWidth=small?7:10;g.beginPath();g.arc(x,y,r*.5,-1.57,-1.57+hold*6.28);g.stroke()}
}};
choose()};
window.demos.effects=host=>window.whenSeen(host,()=>lenses(host));
})();
