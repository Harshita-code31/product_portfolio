/* Squish: places the toys and gives toys and cards soft-body springs. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,$$=s=>[...document.querySelectorAll(s)],S=$$('main section');
const NAME={kadam:['ka','Kadam'],matiks:['trophy','Matiks case study'],groww:['key','Groww KeyVault'],twinpulse:['heart','Predictive maintenance'],uav:['drone','Rescue UAV'],ai:['star','AI training'],ugc:['play','UGC'],effects:['alien','AR lenses'],snap:['camera','AR lenses'],abhyas:['hat','AR safety training']};
const make=(id,css,far)=>{const [pic,name]=NAME[id]||['mail','Email me'],mail=id==='mail',el=document.createElement(mail?'a':'button');
if(mail)el.href=document.querySelector('a[href^=mailto]').href;else{el.type='button';el.dataset.toy=id}
el.className='toy';el.style.cssText=css;el.setAttribute('aria-label',name);el.draggable=false;el.innerHTML=`<img src="room/toys/${pic}.webp" alt="" draggable="false"><em>${name}</em>`;el._far=far||0;return el};
const cardOf=id=>id==='ai'?document.querySelector('.strip.solo'):document.querySelector(`main .go[data-open="${id}"]`)?.closest('.win');

// one toy sits on top of each project card
const W={kadam:112,matiks:112,groww:150,twinpulse:104,uav:138,ai:104,ugc:112,effects:116,abhyas:132};
for(const id in W)cardOf(id)?.append(make(id,`--w:${W[id]}px`));
S[9].querySelector('.win').append(make('mail','--w:128px'));
S[0].querySelector('.sheets').append(make('mail','--w:92px'));
const go=y=>typeof lenis!=='undefined'&&lenis?lenis.scrollTo(y,{duration:1.8}):scrollTo({top:y});
const visit=c=>{let top=0;for(let n=c;n;n=n.offsetParent)top+=n.offsetTop;go(top-Math.max(130,(innerHeight-c.offsetHeight)/2))};
// first page: three flagship squishies around the card. Press one and its demo takes over the room.
// x is a share of the empty side beside the card, y a share of the page
const flags=S[0].querySelector('.flags'),flag=(id,label,side,x,y,w,far)=>{const el=make(id,`--w:${w}px;--y:${y}%;--x:calc(${side==='r'?'50% + 242px + ':''}(50% - 242px)*${x})`,far);
el.removeAttribute('data-toy');el.lastChild.textContent=label;el.setAttribute('aria-label',label);flags.append(el);return el};
const ka=flag('kadam','Build a path with Kadam','l',.4,17,180,.3),snap=flag('snap','Play my AR lenses','r',.6,49,216,.45),fly=flag('uav','Fly my rescue drone','l',.56,60,222,.2);
let hunting=false;
const hunt=()=>{const H=window.roomHunt;if(hunting)return;if(still||!H?.ok||!document.documentElement.classList.contains('gl')){visit(cardOf('uav'));return}
hunting=true;const root=document.documentElement,small=innerWidth<=900,b=fly.getBoundingClientRect(),ui=document.createElement('div');
ui.className='hunt';ui.innerHTML='<p role="status">Someone is in here. '+(small?'Drag to look around':'Move the drone to find them')+'.</p><img src="room/toys/drone.webp" alt=""><div><button type="button" class="go read">Read more</button><button type="button" class="go off">Lights on</button></div>';document.body.append(ui);
const say=ui.firstChild,pic=ui.children[1],off=ui.querySelector('.off'),R=small?88:140;
let x=b.left+b.width/2,y=b.top+b.height/2,tx=x,ty=y,t0=performance.now(),lt=t0,near=0,found=0,done=false,tilt=0;
// hide her somewhere new each time, but always well away from where the drone starts
let hx=0,hy=0,best=-1;for(let i=0;i<60&&best<(small?290:innerWidth*.36);i++){const a=innerWidth*(.17+Math.random()*.66),b=innerHeight*(.32+Math.random()*.42),d=Math.hypot(a-x,b-y);if(d>best){best=d;hx=a;hy=b}}
Object.assign(H,{x,y,r:R,seen:0,s:small?150:225,px:hx,py:hy});
root.classList.add('hunting');lenis?.stop();off.focus({preventScroll:true});
// a trackpad keeps gliding after a press, so only a deliberate scroll leaves
let roll=0;const born=performance.now(),wheel=e=>{if(performance.now()-born>900&&(roll+=Math.abs(e.deltaY))>140)end()};
const end=()=>{if(done)return;done=true;root.classList.remove('hunting');ui.classList.add('bye');lenis?.start();removeEventListener('wheel',wheel);removeEventListener('keydown',keys);setTimeout(()=>ui.remove(),500);if(ui.contains(document.activeElement))fly.focus({preventScroll:true})};
const keys=e=>{const k={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]}[e.key];if(e.key==='Escape')end();else if(k){e.preventDefault();tx=Math.max(0,Math.min(innerWidth,tx+k[0]));ty=Math.max(0,Math.min(innerHeight,ty+k[1]))}};
const aim=e=>{if(!found&&!e.target.closest('button')){tx=e.clientX;ty=e.clientY}};
ui.addEventListener('pointerdown',aim);ui.addEventListener('pointermove',aim);off.onclick=end;ui.querySelector('.read').onclick=()=>{end();document.querySelector('main [data-open=uav]').click()};addEventListener('wheel',wheel,{passive:true});addEventListener('keydown',keys);
(function step(t){const dt=Math.min(.05,(t-lt)/1000||.016),k=1-Math.exp(-dt*7),ox=x;lt=t;x+=(tx-x)*k;y+=(ty-y)*k;tilt+=(Math.max(-22,Math.min(22,(x-ox)/dt*.03))-tilt)*k;
H.seen+=((found?1:0)-H.seen)*(1-Math.exp(-dt*(t-found>350?6:0)));
H.a+=((done?0:1)-H.a)*(1-Math.exp(-dt*(done?4:5)));H.x=x;H.y=y;
// the beam slowly widens, so nobody stays stuck
H.r=R*(1+Math.min(1,Math.max(0,(t-t0-6000)/9000)))*(found?1.25:1);
pic.style.transform=`translate(${x}px,${y-H.r-(small?26:40)}px) translate(-50%,-50%) rotate(${tilt}deg)`;
if(!done&&!found){near=Math.hypot(x-H.px,y-H.py)<H.r*.5?near+dt:0;if(near>.45){found=t;tx=H.px;ty=H.py;say.textContent='You found them. My model does this in drone footage, with over 80% precision.';ui.classList.add('got')}}
if(done&&H.a<.01){H.a=0;hunting=false;return}requestAnimationFrame(step)})(t0)};
// a few float around the last card: x, y, width, depth; then the phone spot, if any
const FREE=[
[9,[['effects','9%','60%',160,.8],['uav','15%','34%',130,.3],['ai','19%','87%',88,.1],['groww','77%','66%',180,.9],['matiks','76%','35%',128,.4]]]];
FREE.forEach(([n,list])=>list.forEach(([id,x,y,w,far,mx,my,mw])=>S[n].prepend(make(id,`--w:${w}px;--x:${x};--y:${y};`+(mx?`--mx:${mx};--my:${my};--mw:${mw}px`:''),far+.01))));

const toys=$$('.toy').map((el,i)=>({el,img:el.firstChild,i,card:el.closest('.win'),x:0,y:0,vx:0,vy:0,q:0,vq:0,r:0,vr:0,seen:false,flag:flags.contains(el),next:3500+i%3*2200}));
const cards=$$('main .win').map(el=>({el,q:0,vq:0,press:0}));
let grab=null,moved=0,mx=null,my=null,ls=scrollY,lt=0;

// a tap on a flagship starts its demo; on a project toy it opens the project if its card is on screen, otherwise it takes you there
document.addEventListener('click',e=>{const t=e.target.closest('.toy');if(!t)return;if(moved>8){e.preventDefault();e.stopPropagation();return}
if(t===fly){hunt();return}
if(t===snap){window.lensDemo?.(snap);return}
if(t===ka){window.kadamDemo?.(ka);return}
const id=t.dataset.toy;if(!id)return;const c=cardOf(id),r=c.getBoundingClientRect(),btn=c.querySelector('.go');
if(r.top>-60&&r.bottom<innerHeight+60){if(btn)btn.click();return}
visit(c)},true);
if(still)return;

const by=new Map(toys.map(t=>[t.el,t]));
addEventListener('pointerdown',e=>{moved=0;const t=by.get(e.target.closest?.('.toy'));
if(t){grab={t,x:e.clientX,y:e.clientY,ox:t.x,oy:t.y,tx:t.x,ty:t.y};t.vq-=2;return}
const c=cards.find(c=>c.el===e.target.closest?.('main .win'));if(c){c.press=1;c.vq-=.4}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY}
if(grab){const dx=e.clientX-grab.x,dy=e.clientY-grab.y,d=Math.hypot(dx,dy);moved=Math.max(moved,d);const k=d?260*(1-Math.exp(-d/260))/d:0;grab.tx=grab.ox+dx*k;grab.ty=grab.oy+dy*k}},{passive:true});
const drop=()=>{if(grab){grab.t.vq+=5;grab=null}cards.forEach(c=>{if(c.press){c.press=0;c.vq+=.7}})};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
document.documentElement.addEventListener('pointerleave',()=>{mx=my=null});
const cl=(v,m)=>Math.max(-m,Math.min(m,v));

(function live(t){requestAnimationFrame(live);const dt=Math.min(.034,(t-lt)/1000||.016),sv=cl((scrollY-ls)/dt,3500);lt=t;ls=scrollY;
if(!document.getElementById("veil").hidden)return;
cards.forEach(c=>{const r=c.el.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;
// q > 0 is tall and thin, q < 0 is flat and wide; volume stays roughly the same
const to=-c.press*.07+cl(sv*.000022,.05);c.vq+=((to-c.q)*210-c.vq*9)*dt;c.q+=c.vq*dt;c.el._q=[1-c.q*.8,1+c.q];c.el.style.setProperty('--br',(30+cl(-c.q*260,18)).toFixed(1)+'px')});
toys.forEach(o=>{const r=o.el.getBoundingClientRect();if(!r.width||r.bottom<-260||r.top>innerHeight+260)return;
const free=!o.card;
if(!o.seen){if(o.card&&o.card.classList.contains('rise')&&!o.card.classList.contains('on'))return;o.seen=true;o.y=-150-o.i%4*50;o.r=o.i%2?14:-14}
let hx=0,hy=0;
if(free){const d=o.el._far;hy=Math.sin(t/1500+o.i*1.7)*6-(r.top+r.height/2-innerHeight/2)*-.12*d;if(mx!==null)hx=-(mx/innerWidth-.5)*46*d}
if(grab?.t===o){hx=grab.tx;hy=grab.ty}
else if(mx!==null){const dx=r.left+r.width/2+o.x-mx,dy=r.top+r.height/2+o.y-my,d=Math.hypot(dx,dy),R=r.width*1.1;if(d<R&&d>r.width*.5){const f=(1-d/R)*(free?60:16);hx+=dx/d*f;if(free)hy+=dy/d*f}}
const k=grab?.t===o?420:free?60:130,c=grab?.t===o?26:free?5.5:9,pvy=o.vy;
o.vx+=((hx-o.x)*k-o.vx*c)*dt;o.vy+=((hy-o.y)*k-o.vy*c+(free?0:-sv*.35))*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;
// toys on a card land on it: they flatten, bounce, and the card feels the weight
if(!free&&grab?.t!==o&&o.y>0){o.y=0;if(o.vy>60){o.vq-=Math.min(9,o.vy*.013);const c=cards.find(c=>c.el===o.card);c.vq-=Math.min(.5,o.vy*.0006)}o.vy*=-.42}
const over=mx!==null&&o.el.matches(':hover')?-.05:0,sq=grab?.t===o?cl(Math.hypot(o.vx,o.vy)*.0004,.22)-(moved<8?.24:0):cl(Math.abs(o.vy)*.0004,.16)+over;
// the flagships twitch now and then, one after another, so they look worth pressing
if(o.flag&&!grab&&t>o.next){o.vq-=3.4;o.next=t+6600}
o.vq+=((sq-o.q)*260-o.vq*8.5)*dt;o.q=cl(o.q+o.vq*dt,.42);
o.vr+=((cl(o.vx*.035,24)+(free?Math.sin(t/1900+o.i)*4:0)-o.r)*120-o.vr*8)*dt;o.r+=o.vr*dt;
o.img.style.transform=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) rotate(${o.r.toFixed(2)}deg) scale(${(1-o.q*.75).toFixed(3)},${(1+o.q).toFixed(3)})`})
})(0)
})();
