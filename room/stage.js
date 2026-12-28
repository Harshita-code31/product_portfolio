/* A dark room over the page for one demo at a time. Leaves on Escape, the close button or a deliberate scroll. */
(()=>{
const root=document.documentElement;let busy=false;
window.openStage=(from,label)=>{if(busy)return;busy=true;
const H=window.roomHunt,W=innerWidth,V=innerHeight,small=W<=900,ui=document.createElement('div');
ui.className='path';ui.setAttribute('role','dialog');ui.setAttribute('aria-label',label);ui.innerHTML='<div class="act"></div><button type="button" class="shut" aria-label="Close demo"></button>';
const act=ui.firstChild,q=s=>ui.querySelector(s);let timers=[],shut=false,dim=0,last=performance.now();
const later=(ms,f)=>timers.push(setTimeout(()=>{if(!shut)f()},ms));
const anim=(el,k,o)=>el.animate(k,{fill:'both',...o});
document.body.append(ui);root.classList.add('building');if(typeof lenis!=='undefined')lenis?.stop();
if(H&&root.classList.contains('gl'))Object.assign(H,{x:-999,y:-999,r:1,seen:0,px:-9999,py:-9999});
// a trackpad keeps gliding after a press, so only a deliberate scroll leaves
let roll=0;const born=performance.now(),wheel=e=>{if(performance.now()-born>900&&(roll+=Math.abs(e.deltaY))>140)end()};
const end=()=>{if(shut)return;shut=true;timers.forEach(clearTimeout);root.classList.remove('building');ui.classList.add('bye');if(typeof lenis!=='undefined')lenis?.start();
removeEventListener('wheel',wheel);removeEventListener('resize',turn);removeEventListener('keydown',key);if(ui.contains(document.activeElement))from.focus({preventScroll:true});setTimeout(()=>ui.remove(),450);if(!H||!dim)busy=false};
const key=e=>{if(e.key==='Escape')end();else if(e.key==='Tab'){const f=[...ui.querySelectorAll('button,a')].filter(x=>getComputedStyle(x).visibility!=='hidden'),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}};
// phones fire resize when the address bar moves, so only a new width counts
const turn=()=>{if(innerWidth!==W)end()};
addEventListener('wheel',wheel,{passive:true});addEventListener('resize',turn);addEventListener('keydown',key);q('.shut').onclick=end;
let ty=null;ui.addEventListener('touchstart',e=>ty=e.touches[0].clientY,{passive:true});ui.addEventListener('touchmove',e=>{if(ty!==null&&Math.abs(e.touches[0].clientY-ty)>70)end()},{passive:true});
if(H&&root.classList.contains('gl')){dim=.01;(function step(t){const dt=Math.min(.05,(t-last)/1000||.016);last=t;H.a+=((shut?0:.84)-H.a)*(1-Math.exp(-dt*5));if(shut&&H.a<.01){H.a=0;busy=false;return}requestAnimationFrame(step)})(last)}
return {ui,act,q,later,anim,end,W,V,small}};
})();
