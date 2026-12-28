/* The first page wakes up: the light comes up on the wall, the name inflates letter by letter, the words arrive,
   then the three toys come in their own way. It starts only once everything it needs has loaded, and never runs
   for a link straight to a project or for people who turn motion off (the class is set in the page head). */
(()=>{
const h=document.documentElement;if(!h.classList.contains('opening'))return;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),toys=[...document.querySelectorAll('.star img')].map(i=>i.decode().catch(()=>{}));
// loading ends with a hitch while everything is drawn for the first time: begin after three smooth frames in a row
const calm=()=>new Promise(r=>{let n=0,last=0;const f=t=>{n=last&&t-last<45?n+1:0;last=t;n>2?r():requestAnimationFrame(f)};requestAnimationFrame(f)});
Promise.race([Promise.all([window.titled,...toys]).then(calm),wait(1500)]).then(()=>{h.classList.add('go');dispatchEvent(new Event('opening'));return wait(3600)}).then(()=>h.classList.remove('opening','go'));
})();
