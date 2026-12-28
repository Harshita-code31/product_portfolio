/* Movement you cause: things roll, drift and turn because you scroll, swipe or open something, then they rest.
   1 the page: toys roll into their places, the first page has depth   2 a project: a carousel of screens, and work that swings in */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,veil=document.getElementById('veil'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),phone=()=>innerWidth<=900;

/* ---- 1 the page ---- */
if(!still){
const stars=[...document.querySelectorAll('.star')],intro=document.querySelector('.intro'),DEPTH=[.16,.3,.46],secs=[...document.querySelectorAll('.chapter,.end')].map(el=>({el,top:0,toys:[...el.querySelectorAll('.pick .sq')],lines:[...el.querySelectorAll('.facts .lead,.facts li')],papers:[...el.querySelectorAll('.sheets button')],off:true}));
let vh=innerHeight,s=scrollY,run=false,mx=0,my=0,cx=0,cy=0;
const measure=()=>{vh=innerHeight;for(const o of secs)o.top=o.el.offsetTop;wake()};
function place(){
if(s<vh*1.2){stars.forEach((e,i)=>e.style.transform=`translate(${(cx*DEPTH[i]*34).toFixed(1)}px,${(-s*DEPTH[i]*.55+cy*DEPTH[i]*24).toFixed(1)}px) rotate(${(s/vh*(i-1||.6)*16).toFixed(2)}deg)`);intro.style.transform=`translateY(${(s*.12).toFixed(1)}px)`}
for(const o of secs){const p=(o.top-s)/vh;if(p>1.15||p<-1.1){if(o.off)continue;o.off=true}else o.off=false;
const k=clamp((p-.08)/.86),n=o.toys.length;
o.toys.forEach((t,i)=>{const d=n===1?1:i<(n-1)/2?-1:i>(n-1)/2?1:(i%2?1:-1),q=clamp(k*1.25-(n===3&&i===1?.2:0)),x=d*q*q*(phone()?30:34),y=q*vh*.05;
t.parentNode.style.transform=p<0?`translateY(${(-p*vh*(phone()?.012:.03)*(i+1)).toFixed(1)}px)`:'';t.style.translate=q?`${x.toFixed(2)}vw ${y.toFixed(1)}px`:'';t.style.rotate=q?`calc(var(--t,0deg) + ${(d*q*130).toFixed(1)}deg)`:''});
o.lines.forEach((l,i)=>l.style.translate=k?`${((i?1:-1)*k*k*(70+i*46)).toFixed(1)}px 0`:'');
o.papers.forEach((b,i)=>{b.style.translate=k?`0 ${(k*k*(160+i*120)).toFixed(1)}px`:'';b.style.rotate=k?`${((i?1:-1)*k*22).toFixed(1)}deg`:''})}}
function tick(){s+=(scrollY-s)*.2;cx+=(mx-cx)*.07;cy+=(my-cy)*.07;if(Math.abs(scrollY-s)<.4)s=scrollY;place();
if(s!==scrollY||Math.abs(mx-cx)+Math.abs(my-cy)>.004)requestAnimationFrame(tick);else run=false}
function wake(){if(!run){run=true;requestAnimationFrame(tick)}}
addEventListener('scroll',wake,{passive:true});addEventListener('resize',measure);new ResizeObserver(measure).observe(document.querySelector('main'));
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||scrollY>vh)return;mx=e.clientX/innerWidth*2-1;my=e.clientY/vh*2-1;wake()},{passive:true});measure()}

/* ---- 2 a project ---- */
let stop=null;
window.liven=show=>{stop?.();const strip=show.querySelector('.strip'),shots=strip?[...strip.children]:[],off=new AbortController(),on={signal:off.signal,passive:true};// each card tilts inside its own slot, so the slots the browser snaps to never move
const cards=shots.map(f=>{const c=document.createElement('div');c.className='card';c.append(...f.childNodes);f.append(c);return c});let raf=0,born=performance.now(),alive=true;stop=()=>{alive=false;off.abort();cancelAnimationFrame(raf)};
// work below the fold swings in as it arrives; what is there at the start does it as the project opens
const swing=still?[]:[...show.querySelectorAll('.wall>.item,.wall>img,.lenses a')].concat(show.parentNode.querySelector('.next')||[]).map((el,i)=>({el,y:0,d:i%2?1:-1,lens:el.matches('a'),next:el.matches('.next'),i}));
const wide=()=>shots[0].offsetWidth+parseFloat(getComputedStyle(strip).columnGap||0),mid=i=>shots[i].offsetLeft+shots[i].offsetWidth/2-strip.clientWidth/2;
let now=0,slip=0,slipAt=0;
function frame(t){raf=0;if(!alive)return;const age=(t-born)/1000,vh=innerHeight,left=clamp((veil.scrollHeight-veil.clientHeight-veil.scrollTop)/(vh*.3)),e=slip*Math.pow(1-clamp((t-slipAt)/480),3);let busy=age<1.8||Math.abs(e)>.001;
for(const o of swing){const r=o.el.getBoundingClientRect(),top=r.top-o.y,arrive=Math.min(left,clamp((top-vh*.62)/(vh*.42))),open=top<vh?Math.pow(1-clamp((age-.25-Math.min(o.i,6)*.07)/.9),3):0,q=Math.max(o.next||top>vh*.9?arrive:arrive*.5,open);
if(o.next){o.el.lastElementChild.style.transform=q>.002?`translateX(${(q*46).toFixed(1)}vw) rotate(${(q*300).toFixed(1)}deg)`:'';continue}
o.y=q*(o.lens?70:110);o.el.style.transform=q>.002?`translateY(${o.y.toFixed(1)}px) rotate(${(o.d*q*(o.lens?34:7)).toFixed(2)}deg)`:'';if(q<=.002)o.y=0}
if(shots.length){const c=strip.scrollLeft+strip.clientWidth/2,w=wide(),deal=still?0:Math.pow(1-clamp((age-.3)/1.1),3);let best=9;
shots.forEach((f,i)=>{const n=shots.length,raw=(f.offsetLeft+f.offsetWidth/2-c)/w,at=raw-e,d=n>2&&!still?at-Math.round(at/n)*n:at,a=Math.abs(d),k=clamp(d,-2,2);if(a<best){best=a;now=i}
f.style.zIndex=20-Math.round(a*4);if(still)return;
// the row is a ring: past the last screen comes the first. Neighbours turn towards the middle one; on opening they are dealt out from a single stack
const g=cards[i];g.style.opacity=clamp((Math.min(2,n>2?n/2:2)-a)/.5);g.lastElementChild.style.opacity=clamp(1.25-a*1.6);g.style.transform=`translateX(${((d-raw)*w-d*w*deal-k*w*(phone()?.05:.29)).toFixed(1)}px) perspective(1100px) rotateY(${(k*-19*(1-deal)).toFixed(2)}deg) rotate(${(k*deal*9).toFixed(2)}deg) scale(${(1.03-Math.min(a,2)*.085).toFixed(4)})`});}
if(busy)wake()}
const wake=()=>{if(!raf&&alive)raf=requestAnimationFrame(frame)};
let back,fwd;
if(shots.length>1){const bar=document.createElement('div');bar.className='turn';bar.innerHTML='<button type="button" aria-label="Previous screen"></button><button type="button" aria-label="Next screen"></button>';strip.after(bar);[back,fwd]=bar.children;
// the strip jumps to its new place at once and the cards glide there, so one press is always one screen
const n=shots.length,ring=n>2&&!still,go=i=>{i=clamp(i,0,n-1);const t=performance.now(),e=slip*Math.pow(1-clamp((t-slipAt)/480),3);let gap=(strip.scrollLeft-mid(0))/wide()+e-i;if(ring)gap-=Math.round(gap/n)*n;strip.scrollLeft=mid(i);now=i;slip=still?0:gap;slipAt=t;wake()};
const hop=d=>go(ring?(now+d+n)%n:now+d);back.onclick=()=>hop(-1);fwd.onclick=()=>hop(1);
strip.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();hop(d)}},{signal:off.signal});
strip.style.scrollSnapType='none';strip.scrollLeft=phone()?0:mid(Math.min(1,shots.length-1));requestAnimationFrame(()=>strip.style.scrollSnapType='');
// a mouse can pull it too, and a flick carries on to the next one
let g=null,moved=0;strip.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;g={x:e.clientX,l:strip.scrollLeft,v:0,t:e.timeStamp,px:e.clientX};moved=0},on);
addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x;moved=Math.max(moved,Math.abs(dx));if(moved<5)return;if(!strip.classList.contains('held')){strip.classList.add('held');strip.setPointerCapture(e.pointerId)}g.v=(e.clientX-g.px)/Math.max(1,e.timeStamp-g.t);g.px=e.clientX;g.t=e.timeStamp;strip.scrollLeft=g.l-dx},on);
const drop=()=>{if(!g)return;const v=g.v,m=moved;g=null;if(m<5)return;const i=Math.round((strip.scrollLeft-clamp(v*220,-200,200)-mid(0))/wide());go(i);strip.classList.remove('held')};
addEventListener('pointerup',drop,on);addEventListener('pointercancel',drop,on);
strip.addEventListener('click',e=>{const f=e.target.closest('.shot');if(f&&moved<5&&shots.indexOf(f)!==now)go(shots.indexOf(f))},{signal:off.signal});
strip.addEventListener('scroll',wake,on)}
veil.addEventListener('scroll',wake,on);addEventListener('resize',wake,on);wake()};
})();
