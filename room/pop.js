/* Words that hold work: point at one (or tap it) and the work behind it springs out and trails the cursor. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,WIDE=/^(matiks|ugc)/,FILM=/^(flags|roof|diwali)$/,src=n=>`room/pop/${n}.webp`;
// height over width, so the cards can be placed before they load
const TALL={groww:1.415,phone:2.016,'kadam-1':1.47,'kadam-2':1.47,'kadam-3':1.47,ugc:.631,flags:1.467,roof:1.467,diwali:1.467};
let cur=null;
function hide(){if(!cur)return;const c=cur;cur=null;c.word.classList.remove('on');c.word.setAttribute('aria-expanded','false');c.box.classList.add('off');setTimeout(()=>c.box.remove(),still?0:190)}
function show(word,x,y){if(cur?.word===word)return;hide();
const box=document.createElement('div'),vw=innerWidth,small=vw<=900,k=small?Math.min(1,vw/412):Math.min(1.15,Math.max(.8,vw/1440)),names=word.dataset.pop.split(' ');box.className='pops';box.setAttribute('aria-hidden','true');
let w=0;const cards=names.map((n,i)=>{const el=document.createElement('span'),wide=WIDE.test(n),cw=(wide?(small?158:names.length>1?258:330):n==='phone'?(small?80:122):(small?94:150))*k,ch=cw*(TALL[n]||.563),mid=i-(names.length-1)/2;
el.style.width=cw+'px';el.style.setProperty('--r',(mid*7+(i%2?-2:2))+'deg');el.style.setProperty('--d',i*55+'ms');if(n==='phone')el.className='bare';
if(FILM.test(n)&&!still){const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,autoplay:true,playsInline:true,poster:src(n)});v.setAttribute('width',360);v.setAttribute('height',528);for(const t of['mp4','webm']){const s=document.createElement('source');s.src=`loops/${n}.${t}`;s.type='video/'+t;v.append(s)}el.append(v)}else{const m=new Image;m.alt='';m.src=src(n);el.append(m)}
box.append(el);const c={el,cw,ch,dx:w,dy:Math.abs(mid)*14,ease:.2-i*.045,x:0,y:0};w+=cw*(wide&&names.length>1?.66:.86);return c});
const last=cards.at(-1),W=last.dx+last.cw,H=Math.max(...cards.map(c=>c.ch+c.dy));cards.forEach(c=>c.dx-=W/2);
cur={word,box,cards,W,H,x,y,run:false};aim();cards.forEach(c=>{c.x=c.tx;c.y=c.ty;put(c)});document.body.append(box);word.classList.add('on');word.setAttribute('aria-expanded','true')}
const put=c=>c.el.style.transform=`translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`;
// above the sentence if there is room, else below it, so the words stay readable, and never off the screen
function aim(){const{word,cards,W,H,x,y}=cur,r=word.closest('.lead').getBoundingClientRect(),m=innerWidth<=900?20:26,cx=Math.max(W/2+m,Math.min(innerWidth-W/2-m,x)),up=r.top-H-12>-24||r.top>innerHeight-r.bottom,sway=Math.max(-10,Math.min(6,(y-(r.top+r.bottom)/2)*.3));
for(const c of cards){c.tx=cx+c.dx;c.ty=Math.max(8,(up?r.top-12-c.dy-c.ch:r.bottom+18+c.dy)+sway)}}
function step(){if(!cur)return;let go=false;for(const c of cur.cards){c.x+=(c.tx-c.x)*c.ease;c.y+=(c.ty-c.y)*c.ease;if(Math.abs(c.tx-c.x)+Math.abs(c.ty-c.y)>.3)go=true;put(c)}cur.run=go;if(go)requestAnimationFrame(step)}
const words=[...document.querySelectorAll('.live')],centre=w=>{const r=w.getClientRects()[0];return[(r.left+r.right)/2,(r.top+r.bottom)/2]};
for(const w of words){w.setAttribute('aria-expanded','false');
w.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(w,e.clientX,e.clientY)});
w.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||cur?.word!==w||still)return;cur.x=e.clientX;cur.y=e.clientY;aim();if(!cur.run){cur.run=true;requestAnimationFrame(step)}});
w.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide()});
let mouse=false;w.addEventListener('pointerdown',e=>mouse=e.pointerType==='mouse');
w.addEventListener('click',()=>{if(mouse)return;cur?.word===w?hide():show(w,...centre(w))});
w.addEventListener('focus',()=>{if(w.matches(':focus-visible'))show(w,...centre(w))});w.addEventListener('blur',hide);
w.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cur?.word===w?hide():show(w,...centre(w))}})}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.live'))hide()});addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
addEventListener('scroll',()=>{if(cur&&Math.abs(scrollY-(cur.sy??=scrollY))>24)hide()},{passive:true});addEventListener('resize',hide);
// fetch the pictures shortly before they are needed
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.dataset.pop.split(' ').forEach(n=>new Image().src=src(n))}));words.forEach(w=>io.observe(w));
})();
// iPhones only show :active press styles when the page listens for touches
document.addEventListener('touchstart',()=>{},{passive:true});
