/* Cushion edges: every field's top is a soft curve that sags a little when you scroll, then settles.
   Also tells the music button which colour it is sitting on. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
// resting shape of each edge: left, left handle, right handle, right (0 top, 100 bottom)
const REST=[[58,8,30,66],[20,78,6,44],[62,20,88,14],[12,60,34,72],[66,4,60,24],[24,82,20,58],[58,18,74,10],[14,58,2,60],[50,10,80,22]];
const F=[...document.querySelectorAll('.field')].filter(f=>f.querySelector('.edge')).map((el,i)=>({el,p:[...el.querySelectorAll('.edge path')],k:REST[i%REST.length],q:0,v:0,on:false}));
const draw=f=>{const[a,b,c,d]=f.k,q=f.q,top=`M-20 ${a}C300 ${b+q} 640 ${c+q*1.15} 1020 ${d}`;f.p.forEach((p,i)=>p.setAttribute('d',i===3?top:top+'V101H-20Z'))};
F.forEach(draw);
const all=[...document.querySelectorAll('.field')];let last='';
const ink=()=>{const y=scrollY+34;let f=all[0];for(const s of all)if(s.offsetTop-30<=y)f=s;const c=getComputedStyle(f).getPropertyValue('--ink');if(c!==last)root.style.setProperty('--now',last=c)};
addEventListener('scroll',ink,{passive:true});addEventListener('resize',ink);ink();
if(still)return;
const io=new IntersectionObserver(es=>es.forEach(e=>F.find(f=>f.p[0].parentNode===e.target).on=e.isIntersecting));F.forEach(f=>io.observe(f.p[0].parentNode));
let ls=scrollY,lt=0,run=false;
const step=t=>{const dt=Math.min(.034,(t-lt)/1000||.016),sv=Math.max(-2600,Math.min(2600,(scrollY-ls)/dt));lt=t;ls=scrollY;let busy=Math.abs(sv)>4;
for(const f of F){if(!f.on){f.q=f.v=0;continue}const to=sv*.011;for(let n=0;n<2;n++){f.v+=((to-f.q)*150-f.v*9)*dt/2;f.q+=f.v*dt/2}if(Math.abs(f.q)>.05||Math.abs(f.v)>.4)busy=true;else f.q=f.v=0;draw(f)}
run=busy;if(busy)requestAnimationFrame(step)};
addEventListener('scroll',()=>{if(!run){run=true;lt=performance.now();requestAnimationFrame(step)}},{passive:true});
})();
