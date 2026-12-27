/* Squish: places the toys and gives toys and cards soft-body springs. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,$$=s=>[...document.querySelectorAll(s)],S=$$('main section');
const NAME={kadam:['steps','Kadam'],matiks:['trophy','Matiks case study'],groww:['key','Groww KeyVault'],twinpulse:['heart','Predictive maintenance'],uav:['drone','Rescue UAV'],ai:['star','AI training'],ugc:['play','UGC'],effects:['alien','AR lenses'],abhyas:['hat','AR safety training']};
const make=(id,css,far)=>{const [pic,name]=NAME[id]||['mail','Email me'],mail=id==='mail',el=document.createElement(mail?'a':'button');
if(mail)el.href=document.querySelector('a[href^=mailto]').href;else{el.type='button';el.dataset.toy=id}
el.className='toy';el.style.cssText=css;el.setAttribute('aria-label',name);el.draggable=false;el.innerHTML=`<img src="room/toys/${pic}.webp" alt="" draggable="false"><em>${name}</em>`;el._far=far||0;return el};
const cardOf=id=>id==='ai'?S[8].querySelector('.strip'):document.querySelector(`main .go[data-open="${id}"]`)?.closest('.win');

// one toy sits on top of each project card
const W={kadam:124,matiks:112,groww:150,twinpulse:104,uav:138,ai:104,ugc:112,effects:116,abhyas:132};
for(const id in W)cardOf(id)?.append(make(id,`--w:${W[id]}px`));
[0,10].forEach(n=>S[n].querySelector('.win').append(make('mail','--w:128px')));
// first page: four parents, each holding a few projects. Hover or tap one and they burst out.
// x is a share of the empty side beside the card, y a share of the page; m is the phone spot
const PODS=[
['lens','Product work','l',.36,17,150,12.5,[['kadam',.28,38,124],['groww',.75,42,138],['matiks',.2,57,104]]],
['sprout','Growth','l',.62,63,142,37.5,[['effects',.2,56,128],['ugc',.27,78,106]]],
['robot','Built for high stakes','r',.62,19,150,62.5,[['twinpulse',.2,37,100],['uav',.8,43,132],['abhyas',.42,56,122]]],
['coin','Contract work','r',.34,74,128,87.5,[['ai',.76,80,104]]]];
const wrap=document.createElement('div');wrap.className='pods';const pods=[];
const spot=(side,x,y,w)=>`--w:${w}px;--y:${y}%;--x:calc(${side==='r'?'50% + 242px + ':''}(50% - 242px)*${x})`;
PODS.forEach(([pic,name,side,x,y,w,m,kids],n)=>{NAME['pod'+n]=[pic,name];
const el=make('pod'+n,spot(side,x,y,w)+`;--mx:${m}%`,.15+n*.1),p={el,open:false,pin:false,t:0};
el.classList.add('pod');el.removeAttribute('data-toy');el.setAttribute('aria-expanded','false');wrap.append(el);
p.kids=kids.map(([id,kx,ky,kw],i)=>{const k=make(id,spot(side,kx,ky,kw)+`;--mx:${kids.length>1?20+60*i/(kids.length-1):80}%`,.01);k.classList.add('kid');k._pod=p;k._n=i;wrap.append(k);return k});pods.push(p)});
S[0].querySelector('.win').after(wrap);
let pop=()=>{};
const setPod=(p,on,pin=false)=>{p.pin=on&&pin;if(p.open===on)return;if(on)pods.forEach(q=>q!==p&&setPod(q,false));
p.open=on;p.at=performance.now();p.el.setAttribute('aria-expanded',on);p.el.classList.toggle('out',on);p.kids.forEach(k=>k.classList.toggle('out',on));wrap.parentNode.classList.toggle('burst',pods.some(q=>q.open));pop(p,on)};
const inside=(p,x,y)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;[p.el,...p.kids].forEach(k=>{const r=k.getBoundingClientRect();a=Math.min(a,r.left);b=Math.min(b,r.top);c=Math.max(c,r.right);d=Math.max(d,r.bottom)});return x>a-30&&x<c+30&&y>b-30&&y<d+50};
let played=false;
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const p=pods.find(p=>p.el===e.target.closest?.('.pod'));if(p&&!p.el.contains(e.relatedTarget)){played=true;setPod(p,true,p.pin)}});
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;pods.forEach(p=>{if(!p.open||p.pin||p.demo)return;if(inside(p,e.clientX,e.clientY)){clearTimeout(p.t);p.t=0}else if(!p.t)p.t=setTimeout(()=>{p.t=0;if(!p.pin)setPod(p,false)},350)})},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')pods.forEach(p=>{if(p.open){if(p.kids.includes(document.activeElement))p.el.focus();setPod(p,false)}})});
// a few float around the last card: x, y, width, depth; then the phone spot, if any
const FREE=[
[10,[['effects','10%','58%',160,.8,'5%','8%',78],['uav','17%','18%',130,.3],['ai','30%','74%',88,.1],['groww','76%','62%',180,.9,'58%','84%',110],['matiks','73%','16%',128,.4]]]];
FREE.forEach(([n,list])=>list.forEach(([id,x,y,w,far,mx,my,mw])=>S[n].prepend(make(id,`--w:${w}px;--x:${x};--y:${y};`+(mx?`--mx:${mx};--my:${my};--mw:${mw}px`:''),far+.01))));

const toys=$$('.toy').map((el,i)=>({el,img:el.firstChild,i,card:el.closest('.win'),x:0,y:0,vx:0,vy:0,q:0,vq:0,r:0,vr:0,seen:false,pod:el._pod,s:el._pod?0:1,vs:0}));
const cards=$$('main .win').map(el=>({el,q:0,vq:0,press:0}));
let grab=null,moved=0,mx=null,my=null,ls=scrollY,lt=0;

// a tap on a parent opens or closes it; on a project it opens it if its card is on screen, otherwise it takes you there
document.addEventListener('click',e=>{const t=e.target.closest('.toy');if(!t)return;if(moved>8){e.preventDefault();e.stopPropagation();return}
const p=pods.find(p=>p.el===t);if(p){played=true;setPod(p,!p.pin,true);return}
const id=t.dataset.toy;if(!id)return;const c=cardOf(id),r=c.getBoundingClientRect(),go=c.querySelector('.go');
if(r.top>-60&&r.bottom<innerHeight+60){if(go)go.click();return}
let top=0;for(let n=c;n;n=n.offsetParent)top+=n.offsetTop;const y=top-Math.max(130,(innerHeight-c.offsetHeight)/2);typeof lenis!=='undefined'&&lenis?lenis.scrollTo(y,{duration:1.8}):scrollTo({top:y})},true);
if(still)return;

const by=new Map(toys.map(t=>[t.el,t]));
const kidsOf=new Map(pods.map(p=>[p,p.kids.map(k=>by.get(k))]));
// where a kid hides: the middle of its parent, measured from its own resting place
const nest=o=>{const a=o.el.getBoundingClientRect(),q=by.get(o.pod.el),b=q.el.getBoundingClientRect();return[b.left+b.width/2-a.left-a.width/2+q.x,b.top+b.height*.6-a.top-a.height*.6+q.y]};
pop=(p,on)=>{const q=by.get(p.el);q.vq+=on?-7:4;if(on)q.vy-=120;kidsOf.get(p).forEach(o=>{if(on){[o.x,o.y]=nest(o);o.vx=0;o.vy=-420;o.s=0;o.vs=0;o.seen=true}})};
// once, soon after landing, the first one shows what they do
setTimeout(()=>{const p=pods[0];if(played||scrollY>60||document.hidden||location.hash)return;p.demo=true;setPod(p,true);setTimeout(()=>{p.demo=false;if(!p.pin&&!p.el.matches(':hover')&&!p.kids.some(k=>k.matches(':hover')))setPod(p,false)},2600)},2800);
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
const free=!o.card,out=!o.pod||o.pod.open,late=o.pod&&out&&t-o.pod.at<o.el._n*90;
if(o.pod){if(!out&&o.s<.02&&Math.abs(o.vs)<.1){o.img.style.transform='scale(0)';return}if(late)return;o.vs+=(((out?1:0)-o.s)*(out?150:260)-o.vs*(out?11:30))*dt;o.s=Math.max(0,o.s+o.vs*dt)}
if(o.el._pod===undefined&&o.el.classList.contains('pod')&&!grab&&Math.random()<dt/7&&!pods.some(p=>p.open)){o.vq+=3.2;o.vr+=60} // something is moving in there
if(!o.seen){if(o.card&&o.card.classList.contains('rise')&&!o.card.classList.contains('on'))return;o.seen=true;o.y=-150-o.i%4*50;o.r=o.i%2?14:-14}
let hx=0,hy=0;
if(free){const d=o.el._far;hy=Math.sin(t/1500+o.i*1.7)*6-(r.top+r.height/2-innerHeight/2)*-.12*d;if(mx!==null)hx=-(mx/innerWidth-.5)*46*d}
if(!out){[hx,hy]=nest(o)}
else if(grab?.t===o){hx=grab.tx;hy=grab.ty}
else if(mx!==null){const dx=r.left+r.width/2+o.x-mx,dy=r.top+r.height/2+o.y-my,d=Math.hypot(dx,dy),R=r.width*1.1;if(d<R&&d>r.width*.5){const f=(1-d/R)*(free?60:16);hx+=dx/d*f;if(free)hy+=dy/d*f}}
const k=grab?.t===o?420:!out?170:free?60:130,c=grab?.t===o?26:!out?22:free?5.5:9,pvy=o.vy;
o.vx+=((hx-o.x)*k-o.vx*c)*dt;o.vy+=((hy-o.y)*k-o.vy*c+(free?0:-sv*.35))*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;
// toys on a card land on it: they flatten, bounce, and the card feels the weight
if(!free&&grab?.t!==o&&o.y>0){o.y=0;if(o.vy>60){o.vq-=Math.min(9,o.vy*.013);const c=cards.find(c=>c.el===o.card);c.vq-=Math.min(.5,o.vy*.0006)}o.vy*=-.42}
const over=mx!==null&&o.el.matches(':hover')?-.05:0,sq=grab?.t===o?cl(Math.hypot(o.vx,o.vy)*.0004,.22)-(moved<8?.24:0):cl(Math.abs(o.vy)*.0004,.16)+over;
o.vq+=((sq-o.q)*260-o.vq*8.5)*dt;o.q=cl(o.q+o.vq*dt,.42);
o.vr+=((cl(o.vx*.035,24)+(free?Math.sin(t/1900+o.i)*4:0)-o.r)*120-o.vr*8)*dt;o.r+=o.vr*dt;
o.img.style.transform=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) rotate(${o.r.toFixed(2)}deg) scale(${((1-o.q*.75)*o.s).toFixed(3)},${((1+o.q)*o.s).toFixed(3)})`})
})(0)
})();
