// Footer accordion: responsive, accessible, and usable without JavaScript.
(function(){
const mq=window.matchMedia('(max-width:767px)');
document.querySelectorAll('.cf-luxe-footer').forEach(footer=>{
 const groups=[...footer.querySelectorAll('.lf-group')].map(group=>({button:group.querySelector('.lf-toggle'),panel:group.querySelector('.lf-panel')}));
 function set(g,open){g.button.setAttribute('aria-expanded',String(open));g.panel.toggleAttribute('data-open',open);g.panel.inert=!open;g.panel.setAttribute('aria-hidden',String(!open));}
 function sync(){groups.forEach(g=>set(g,!mq.matches));}
 groups.forEach(g=>g.button.addEventListener('click',()=>{if(mq.matches)set(g,g.button.getAttribute('aria-expanded')!=='true');}));
 footer.setAttribute('data-lf-ready','');sync();
 if(mq.addEventListener)mq.addEventListener('change',sync);else mq.addListener(sync);
});
})();