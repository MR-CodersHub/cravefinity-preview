/* Homepage hero micro-motion only. */
(() => {
 'use strict';
 const hero=document.querySelector('.cf-premium-hero'), art=hero?.querySelector('.cf-premium-hero__art');
 if(!hero||!art)return;
 const desktop=matchMedia('(min-width: 1024px) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let frame=0;
 function update(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!desktop.matches||reduce.matches){art.style.removeProperty('--ph-y');return}const box=hero.getBoundingClientRect();if(box.bottom>0&&box.top<innerHeight){const offset=Math.min(16,Math.max(-12,-box.top*.03));art.style.setProperty('--ph-y',offset+'px')}})}
 window.addEventListener('scroll',update,{passive:true});desktop.addEventListener('change',update);reduce.addEventListener('change',update);update();
})();
