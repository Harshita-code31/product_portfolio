/* Each demo plays inside a box on its own project's page, and stops by itself once the page is closed. */
(()=>{
window.demos={};
window.inlineStage=(host,label,look)=>{const ui=document.createElement('div');ui.className='path in '+look;ui.setAttribute('role','group');ui.setAttribute('aria-label',label);ui.innerHTML='<div class="act"></div>';host.replaceChildren(ui);
return {ui,act:ui.firstChild,q:s=>ui.querySelector(s),later:(ms,f)=>setTimeout(()=>{if(ui.isConnected)f()},ms),anim:(el,k,o)=>el.animate(k,{fill:'both',...o}),W:host.clientWidth,V:host.clientHeight,small:true}};
// begin when the box is on screen, and begin again if its width changes (a turned phone)
window.whenSeen=(host,start)=>{const seen=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;seen.disconnect();let w=host.clientWidth;start(true);const fit=new ResizeObserver(()=>{if(!host.isConnected)return fit.disconnect();if(host.clientWidth&&Math.abs(host.clientWidth-w)>2){w=host.clientWidth;start(false)}});fit.observe(host)},{threshold:.35});seen.observe(host)};
// the photo of the room, cropped to fill a canvas
window.roomPhoto=(w,h)=>{const c=document.createElement('canvas'),im=document.getElementById('bg'),m=Math.max(w/im.naturalWidth,h/im.naturalHeight),a=im.naturalWidth*m,b=im.naturalHeight*m;c.width=w;c.height=h;c.getContext('2d',{willReadFrequently:true}).drawImage(im,(w-a)/2,(h-b)*.55,a,b);return c};
})();
