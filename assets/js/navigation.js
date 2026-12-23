/* Native JavaScript, scoped solely to navigation. */
(() => {
 'use strict';
 const header=document.querySelector('.cf-header'),dock=document.querySelector('.cf-mobile-dock');
 if(!header||!dock)return;
 const tabs=[...dock.querySelectorAll('[data-dock-index]')],bag=dock.querySelector('.cf-dock-bag'),badge=dock.querySelector('.cf-dock-badge');
 const current=Number(dock.dataset.pageIndex);
 const motionOff=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let frame=0,scrolled=null;
 function onScroll(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const next=window.scrollY>32;if(next!==scrolled){header.classList.toggle('is-scrolled',next);scrolled=next;}})}
 window.addEventListener('scroll',onScroll,{passive:true});onScroll();
 function select(index){dock.style.setProperty('--cf-dock-index',String(index));tabs.forEach(el=>el.classList.toggle('is-active',Number(el.dataset.dockIndex)===index));}
 try{
   const last=sessionStorage.getItem('cf-dock-route');
   if(!motionOff&&last!==null&&[0,1,3,4].includes(Number(last))&&Number(last)!==current){
     dock.style.setProperty('--cf-dock-index',last);
     requestAnimationFrame(()=>requestAnimationFrame(()=>select(current)));
   } else select(current);
   sessionStorage.setItem('cf-dock-route',String(current));
 }catch{select(current)}
 function setCount(count){const n=Math.max(0,Math.floor(Number(count)||0));badge.textContent=n>99?'99+':String(n);badge.hidden=n===0;bag.setAttribute('aria-label','Bag, '+n+' '+(n===1?'item':'items'));}
 setCount(document.querySelector('.cf-header-order__count')?.textContent||0);
 document.addEventListener('cf:order-change',e=>setCount(e.detail.count));
 document.addEventListener('cf:drawer-change',e=>{const open=Boolean(e.detail.open);bag.setAttribute('aria-expanded',String(open));select(open?2:current);dock.inert=open;});
})();
