/* Contact: the toys from every project drop into a pile on the floor. Grab them, throw them, or press one to open it. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,box=document.getElementById('pile'),home=box.parentNode,$=s=>document.querySelector(s);
document.addEventListener('click',e=>{if(e.target.closest('[data-contact]'))go(document.documentElement.scrollHeight-innerHeight)});
// id, picture, label, width on a 1440px screen, width on a phone, where it drops (0 left, 1 right)
const L=[['kadam','ka','Kadam',134,74,.46],['uav','drone','Rescue drone',168,84,.8],['effects','alien','AR lenses',160,80,.3],['matiks','trophy','Matiks case study',136,66,.36],['groww','key','Groww KeyVault',158,78,.16],['twinpulse','heart','Predictive maintenance',124,60,.88],['ugc','play','UGC',116,56,.27],['abhyas','hat','AR safety training',136,66,.72],['ai','star','AI training',120,58,.56],['mail','mail','Email me',126,62,.06]];
const tip=document.createElement('span');tip.id='tip';tip.setAttribute('aria-hidden','true');home.append(tip);
const go=y=>typeof lenis!=='undefined'&&lenis?lenis.scrollTo(y,{duration:1.7}):scrollTo({top:y});
// pulling a squishy around is not the same as pressing it
let pulled=0,from=null;addEventListener('pointerdown',e=>{pulled=0;from=[e.clientX,e.clientY]},true);addEventListener('pointermove',e=>{if(from)pulled=Math.max(pulled,Math.hypot(e.clientX-from[0],e.clientY-from[1]))},true);for(const n of['pointerup','pointercancel'])addEventListener(n,()=>from=null,true);
document.addEventListener('click',e=>{if(e.detail&&pulled>12&&e.target.closest('.pick,.star')){e.stopPropagation();e.preventDefault()}},true);
let moved=0;
const toys=L.map(([id,pic,name,w,pw,at])=>{const mail=id==='mail',el=document.createElement(mail?'a':'button');if(mail)el.href=$('a[href^=mailto]').href;else{el.type='button';el.dataset.open=id}
el.className='puff';el.setAttribute('aria-label',name);el.draggable=false;el.innerHTML=`<img src="room/big/${pic}-s.webp" alt="" draggable="false">`;
el.addEventListener('click',e=>{if(moved>8){e.preventDefault();e.stopPropagation();return}hush()});
const o={id,el,img:el.firstChild,name,w0:w,pw,at,q:0,vq:0,body:null};
el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))show(o)});el.addEventListener('blur',()=>hush());
o.img.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!grab){show(o);o.vq-=1.6;wake()}});o.img.addEventListener('pointerleave',()=>{if(!grab)hush()});return o});
let named=null,grab=null;const hush=()=>{named=null;tip.classList.remove('on')};
const show=o=>{named=o;tip.textContent=o.name;place();tip.classList.add('on')};
const place=()=>{if(!named)return;const b=home.getBoundingClientRect(),r=named.img.getBoundingClientRect(),w=tip.offsetWidth;tip.style.transform=`translate(${Math.max(10,Math.min(b.width-w-10,r.left-b.left+r.width/2-w/2))}px,${Math.max(8,r.top-b.top-46)}px)`};
// outline of a picture, as a convex shape
const hull=img=>{const n=60,k=n/Math.max(img.naturalWidth,img.naturalHeight),w=Math.round(img.naturalWidth*k),h=Math.round(img.naturalHeight*k),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,h);const d=g.getImageData(0,0,w,h).data,p=[];
for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128)p.push([x+.5,y+.5]);p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
const half=q=>{const s=[];for(const v of q){while(s.length>1&&cr(s.at(-2),s.at(-1),v)<=0)s.pop();s.push(v)}s.pop();return s};return[...half(p),...half(p.reverse())].map(([x,y])=>({x:x/w,y:y/h}))};
const {Engine,Bodies,Body,Composite,Vertices,Events,Sleeping,Query}=window.Matter||{};
let eng=null,W=0,H=0,run=false,lt=0,acc=0,seen=true;
const draw=o=>{const b=o.body,c=o.c;o.el.style.transformOrigin=`${c.x}px ${c.y}px`;o.el.style.transform=`translate(${(b.position.x-c.x).toFixed(1)}px,${(b.position.y-c.y).toFixed(1)}px) scale(${(1-o.q*.7).toFixed(3)},${(1+o.q).toFixed(3)}) rotate(${b.angle.toFixed(4)}rad)`};
const build=()=>{W=home.clientWidth;H=home.clientHeight;const phone=W<=900,room=H-$('.sheets').offsetTop-$('.sheets').offsetHeight,area=toys.reduce((a,o)=>{const w=phone?o.pw:o.w0;return a+w*w*o.img.naturalHeight/o.img.naturalWidth},0),k=Math.max(.5,Math.min(1.3,Math.sqrt(W*Math.max(100,room)*(phone?.56:.5)/area)));
eng=Engine.create({enableSleeping:true,gravity:{x:0,y:1.15}});eng.positionIterations=10;
const st={isStatic:true,friction:.9};
Composite.add(eng.world,[Bodies.rectangle(W/2,H+52,W+400,120,st),Bodies.rectangle(-60,H/2-1500,120,H+4000,st),Bodies.rectangle(W+60,H/2-1500,120,H+4000,st)]);
toys.forEach((o,i)=>{const w=(phone?o.pw:o.w0)*k,h=w*o.img.naturalHeight/o.img.naturalWidth,v=o.hull.map(p=>({x:p.x*w,y:p.y*h}));o.w=w;o.c=Vertices.centre(v);o.el.style.width=w+'px';
o.body=Bodies.fromVertices(0,0,[v],{restitution:.22,friction:.55,frictionStatic:.8,density:.0012,sleepThreshold:40});o.body.toy=o;
Body.setPosition(o.body,{x:Math.max(w/2,Math.min(W-w/2,o.at*W)),y:-140-i*(phone?52:64)});Body.setAngle(o.body,(i%2?1:-1)*(.12+i*.05));Composite.add(eng.world,o.body)});
Events.on(eng,'collisionStart',e=>{for(const p of e.pairs)for(const b of[p.bodyA,p.bodyB])if(b.toy){const s=Math.min(1,(b.speed||0)/16);b.toy.vq-=s*2.6}})};
const push=()=>{if(!grab)return;const b=grab.o.body,p={x:grab.x-b.position.x,y:grab.y-b.position.y};Sleeping.set(b,false);const c=Math.cos(b.angle),s=Math.sin(b.angle),ax=grab.lx*c-grab.ly*s,ay=grab.lx*s+grab.ly*c,vx=(p.x-ax)*.24,vy=(p.y-ay)*.24;Body.setVelocity(b,{x:Math.max(-34,Math.min(34,vx)),y:Math.max(-34,Math.min(34,vy))});Body.setAngularVelocity(b,b.angularVelocity*.9);for(const o of toys)if(o.body.isSleeping&&Math.hypot(o.body.position.x-b.position.x,o.body.position.y-b.position.y)<o.w+grab.o.w)Sleeping.set(o.body,false)};
const tick=()=>{push();Engine.update(eng,1000/60)};
const live=t=>{const dt=Math.min(50,t-lt);lt=t;acc+=dt;while(acc>=1000/60){tick();acc-=1000/60}
let busy=!!grab;for(const o of toys){const d=Math.min(.034,dt/1000);for(let n=0;n<2;n++){o.vq+=(((grab?.o===o&&moved<8?-.16:0)-o.q)*300-o.vq*10)*d/2;o.q=Math.max(-.3,Math.min(.3,o.q+o.vq*d/2))}if(!o.body.isSleeping||Math.abs(o.q)>.002||Math.abs(o.vq)>.02)busy=true;
if(o.body.position.y>H+400||o.body.position.x<-80||o.body.position.x>W+80){Body.setPosition(o.body,{x:W/2,y:-200});Body.setVelocity(o.body,{x:0,y:0})}draw(o)}place();
run=busy&&seen;if(run)requestAnimationFrame(live)};
const wake=()=>{if(!run&&eng&&fell&&seen&&!still){run=true;lt=performance.now();acc=0;requestAnimationFrame(live)}};
// skip to the settled pile, for reduced motion and after a resize
const settle=()=>{for(let i=0;i<700;i++)Engine.update(eng,1000/60);toys.forEach(o=>{o.q=o.vq=0;draw(o)})};
// until the floor is on screen the toys wait, already in place, just above the page
let ready=false,fell=false;const enter=()=>{if(ready&&near&&!fell){fell=true;wake()}};
const start=quiet=>{build();if(still||quiet&&fell)settle();else toys.forEach(draw)};
if(!window.Matter)return;
Promise.all(toys.map(o=>o.img.decode().catch(()=>{}))).then(()=>{toys.forEach(o=>{o.hull=hull(o.img);});start();toys.forEach(o=>box.append(o.el));ready=true;enter()});
box.addEventListener('pointerdown',e=>{const el=e.target.closest('.puff'),o=toys.find(o=>o.el===el);moved=0;if(!o||still)return;hush();const r=box.getBoundingClientRect(),b=o.body,x=e.clientX-r.left,y=e.clientY-r.top,c=Math.cos(-b.angle),s=Math.sin(-b.angle),dx=x-b.position.x,dy=y-b.position.y;grab={o,x,y,sx:e.clientX,sy:e.clientY,lx:dx*c-dy*s,ly:dx*s+dy*c};o.vq-=2;wake()});
addEventListener('pointermove',e=>{if(!grab)return;const r=box.getBoundingClientRect();moved=Math.max(moved,Math.hypot(e.clientX-grab.sx,e.clientY-grab.sy));grab.x=e.clientX-r.left;grab.y=e.clientY-r.top},{passive:true});
const drop=()=>{if(grab){const b=grab.o.body,v=b.velocity;Body.setVelocity(b,{x:Math.max(-20,Math.min(20,v.x)),y:Math.max(-Math.min(13,Math.sqrt(Math.max(0,b.position.y)*.6)),Math.min(20,v.y))});grab.o.vq+=2;grab=null}};addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)wake()}).observe(home);
// they fall once the floor is on screen
let near=false;new IntersectionObserver(e=>{near=e[0].isIntersecting;enter()},{rootMargin:'0px 0px -45% 0px'}).observe(home);
let timer;addEventListener('resize',()=>{if(!eng||home.clientWidth===W&&(innerWidth<=900||home.clientHeight===H))return;clearTimeout(timer);timer=setTimeout(()=>start(true),160)});
})();
