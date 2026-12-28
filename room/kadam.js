/* Kadam demo, on its own page: watch a path build itself, in the same order the real app works:
   plan the topics, search, drop weak and repeated videos, put the rest in order. Staged: nothing is fetched. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// topic: videos found, videos kept per step, the steps from first to last, closing line
const T={
os:['Operating systems for my exam',77,3,['Processes','Threads','Scheduling','Deadlocks','Memory'],'In a real test, Kadam cut one exam unit from 77 videos to 15.'],
guitar:['Guitar chords for my first song',44,1,['Hold the guitar','Three easy chords','Switch smoothly','Strum in time','Play a song'],'The real Kadam picks live YouTube videos in about 45 seconds.'],
pm:['How to become a product manager',44,1,['What a PM does','Talk to users','Pick one problem','Prototype it','Measure it'],'The real Kadam picks live YouTube videos in about 45 seconds.']};
const INK=['#ef7431','#d8402c','#f3ab30','#6fa03f','#e76a9c','#5aa7e6'],rnd=(a,b)=>a+Math.random()*(b-a);
const play=stage=>{const {ui,act,q,later,anim,W,V,small}=stage,k=W>560?1.4:1;
// three separate squishies, one per topic; steps only appear once a path is being built
const choose=()=>{act.innerHTML=`<div class="goals"><p>What do you want to learn?</p>${[['os','computer'],['guitar','guitar'],['pm','rocket']].map(([id,pic],i)=>`<button type="button" data-goal="${id}" style="--i:${i}"><img src="room/big/${pic}-s.webp" alt="" draggable="false"><span>${T[id][0]}</span></button>`).join('')}</div>`;act.querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{run(b.dataset.goal)});q('[data-goal]').focus({preventScroll:true})};
const run=id=>{ui.classList.remove('done');const [goal,found,per,names,note]=T[id],n=names.length;
const hs=small?Math.min(118*k,V*.16)*(k===1?.9:1):Math.min(210,V*.24),hw=hs*.88,h=small?Math.min(64*k,(V-(k>1?176:236)-hs)/n):Math.min(108,(V-60-hs)/n),dent=small?W*.08:Math.min(92,W*.058),L=small?20:W*.42,base=V,tw=small?(per>1?25:34)*k:(per>1?Math.min(56,W*.042):74),th=tw*.66,mid=small?W/2:(L+W)/2,wide=small?W-40:W-L-60,big=small?k:1.25;ui.style.setProperty('--x0',L+'px');
const at=i=>({x:L+dent*i,y:base-h*(i+1),w:W-L-dent*i});
act.innerHTML=`<div class="head"><p class="goal">${goal}</p><p class="now" role="status"></p><div class="outro"><p>${note}</p><div><button type="button" class="btn quiet more">Pick another topic</button></div></div></div><ol>${names.map((s,i)=>{const p=at(i);return `<li style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${h}px"><b>${i+1}</b>${s}</li>`}).join('')}</ol><div class="bits" aria-hidden="true"></div><i class="her" aria-hidden="true"></i>`;
const say=q('.now'),li=[...ui.querySelectorAll('li')],bits=q('.bits'),her=q('.her');q('.more').onclick=()=>{ui.classList.remove('done');choose()};
const spot=i=>{const p=at(i);return[(i===n-1?p.x+Math.min(p.w*.36,190):p.x+dent/2)-hw/2,p.y-hs+3]};
her.style.width=hw+'px';her.style.height=hs+'px';
const done=()=>{say.textContent='Your path is ready.';ui.classList.add('done')};
const slot=(i,j)=>{const p=at(i);return[p.x+p.w-(small?12:30)-(per-j)*(tw+(small?4:8)),p.y+(h-th)/2]};
const tile=()=>{const b=document.createElement('i');b.style.cssText=`width:${tw}px;height:${th}px;--c:${INK[Math.random()*INK.length|0]}`;bits.append(b);return b};
if(still){li.forEach(x=>x.classList.add('plan','set'));li.forEach((_,i)=>{for(let j=0;j<per;j++){const s=slot(i,j);tile().style.transform=`translate(${s[0]}px,${s[1]}px)`}});const s=spot(n-1);her.style.transform=`translate(${s[0]}px,${s[1]}px)`;her.style.opacity=1;done();return}
// 1. plan
say.textContent='Planning the topics';li.forEach((x,i)=>later(250+i*170,()=>x.classList.add('plan')));
// 2. search: videos rain into a heap
const all=[];
later(1600,()=>{say.textContent='Searching YouTube';for(let k=0;k<found;k++){const b=tile(),a=k/found*6.283*7,r=Math.sqrt(Math.random()),x=mid+Math.cos(a)*r*wide*.43-tw/2,y=base-h*n*.5+Math.sin(a)*r*h*n*.5-th/2,z=rnd(-38,38),s=rnd(1.25,1.75)*big;all.push({b,x,y,z,s});
anim(b,[{transform:`translate(${x+rnd(-60,60)}px,${-90-Math.random()*V*.3}px) rotate(${z*3}deg) scale(${s})`,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${x}px,${y+8}px) rotate(${z}deg) scale(${s*1.18},${s*.72})`,offset:.62,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:`translate(${x}px,${y-5}px) rotate(${z}deg) scale(${s*.93},${s*1.08})`,offset:.8},{transform:`translate(${x}px,${y}px) rotate(${z}deg) scale(${s})`}],{duration:760,delay:k/found*900})}});
// 3. drop most of them
const keep=n*per;
later(3700,()=>{say.textContent='Dropping weak and repeated videos';all.slice(keep).forEach((o,k)=>{const d=rnd(-1,1)*W*.22,up=rnd(30,110);anim(o.b,[{transform:`translate(${o.x}px,${o.y}px) rotate(${o.z}deg) scale(${o.s})`,easing:'cubic-bezier(.2,.7,.6,1)'},{transform:`translate(${o.x+d*.35}px,${o.y-up}px) rotate(${o.z+d*.3}deg) scale(${o.s})`,offset:.32,easing:'cubic-bezier(.5,0,.9,.7)'},{transform:`translate(${o.x+d}px,${V+90}px) rotate(${o.z+d}deg) scale(${o.s})`}],{duration:950,delay:k/(found-keep)*620}).onfinish=()=>o.b.remove()})});
// 4. order: the ones left become steps, first step first
later(5200,()=>{say.textContent='Putting the rest in order';all.slice(0,keep).forEach((o,k)=>{const i=k/per|0,s=slot(i,k%per),d=i*190+k%per*50;anim(o.b,[{transform:`translate(${o.x}px,${o.y}px) rotate(${o.z}deg) scale(${o.s})`,easing:'cubic-bezier(.5,0,.2,1)'},{transform:`translate(${s[0]}px,${s[1]}px) rotate(0deg) scale(1.22,.76)`,offset:.72},{transform:`translate(${s[0]}px,${s[1]}px) rotate(0deg) scale(.94,1.08)`,offset:.86},{transform:`translate(${s[0]}px,${s[1]}px)`}],{duration:620,delay:d})});
li.forEach((x,i)=>later(i*190+380,()=>x.classList.add('set')))});
// she climbs it
later(6650,()=>{let p=[L-hw*1.6,V+20];const hop=(i,s,d)=>{const f=k=>`translate(${p[0]+(s[0]-p[0])*k}px,`;anim(her,[{opacity:1,transform:`${f(0)}${p[1]}px) scale(1.12,.86)`,easing:'cubic-bezier(.2,.7,.5,1)'},{opacity:1,transform:`${f(.5)}${Math.min(p[1],s[1])-h*.55}px) scale(.94,1.07)`,offset:.48,easing:'cubic-bezier(.5,0,.8,.4)'},{opacity:1,transform:`${f(1)}${s[1]}px) scale(1.14,.84)`,offset:.86},{opacity:1,transform:`${f(1)}${s[1]}px) scale(1)`}],{duration:d});p=s;if(i>=0){li[i].classList.remove('dip');void li[i].offsetWidth;li[i].classList.add('dip')}};
for(let i=0;i<n;i++)later(i*330,()=>hop(i,spot(i),330));later(n*330+60,()=>{her.classList.add('wave');done()})});
};
return {choose,run}};
// it plays by itself, once, when it comes into view; after that people can pick a topic
window.demos.kadam=host=>window.whenSeen(host,first=>{const p=play(window.inlineStage(host,'Kadam building a path','ka'));if(first)setTimeout(()=>host.isConnected&&p.run('os'),still?0:500);else p.choose()});
})();
