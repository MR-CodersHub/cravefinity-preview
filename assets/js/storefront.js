/* Cravefinity storefront - native browser JS, no framework or runtime dependencies. */
(() => {
  'use strict';
  const catalogue=window.CRAVEFINITY_CATALOGUE;
  if(!catalogue)return;
  const {products,settings}=catalogue;
  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rupees=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:n%100?2:0}).format(n/100);
  const icon=(path,size=16)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  const icons={arrow:icon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),x:icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',20),minus:icon('<path d="M5 12h14"/>',14),plus:icon('<path d="M5 12h14"/><path d="M12 5v14"/>',14),bag:icon('<path d="M6 7h12l2 14H4L6 7Z"/><path d="M9 9V5a3 3 0 0 1 6 0v4"/>',26),message:icon('<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',18),copy:icon('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a2 2 0 0 1 2-2h11"/>',15),lock:icon('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',13),trash:icon('<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6"/>',14)};
  const productForVariant=id=>products.find(p=>p.variants.some(v=>v.id===id));
  const variantFor=id=>productForVariant(id)?.variants.find(v=>v.id===id);
  const available=v=>v&&(v.availability==='enquiry'||(v.availability==='available'&&Number.isSafeInteger(v.pricePaise)&&v.pricePaise>0));
  const storeKey='cravefinity-plain-selection-v1';
  const qty=n=>Math.min(99,Math.max(1,Math.floor(Number(n)||1)));
  let items=[];
  try {
    const saved=JSON.parse(localStorage.getItem(storeKey)||'[]');
    if(Array.isArray(saved)) items=saved.filter(x=>Number.isSafeInteger(x.id)&&available(variantFor(x.id))).map(x=>({id:x.id,quantity:qty(x.quantity)}));
  } catch {}
  let preferences={fulfilment:'',date:'',note:''}, drawer=null, previousFocus=null;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&drawer){e.preventDefault();closeDrawer();return;}
    if(e.key==='Tab'&&drawer){const controls=$$('a[href],button:not([disabled]),input,select,textarea,summary',drawer).filter(x=>x.getClientRects().length&&x.tabIndex!==-1);const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}
  });
  // Owner and birthday pages stay behind the original server; never implement a browser password check.
  const local=location.protocol==='file:'||['localhost','127.0.0.1','::1'].includes(location.hostname);
  const configured=String(window.CRAVEFINITY_BACKEND_ORIGIN||'').trim();
  let backend='';
  try {const u=new URL(configured);if(u.protocol==='https:'&&!u.username&&!u.password)backend=u.origin;}catch{}
  if(!backend&&local)backend='http://127.0.0.1:3001';
  $$('[data-private-path]').forEach(a=>{if(backend)a.href=backend+a.dataset.privatePath;else a.addEventListener('click',e=>{e.preventDefault();alert('The secure server has not been configured for this preview. Please contact the owner.')})});
  // Category filters are genuine page URLs; JavaScript applies the selection without changing the grid markup.
  const grid=$('.cf-shop-grid'),search=$('#cf-product-search'),sort=$('#cf-product-sort'),noResults=$('.cf-shop-no-results');
  const initialCards=grid?$$('.cf-product-card',grid):[];
  const params=()=>new URLSearchParams(location.search);
  const validSort=['menu','az','za'];
  if(search)search.value=params().get('q')||'';
  if(sort)sort.value=validSort.includes(params().get('sort'))?params().get('sort'):'menu';
  function filterGrid(){
    if(!grid)return;
    let wanted=params().get('category')||'';
    if(!catalogue.categories.some(c=>c.slug===wanted))wanted='';
    const query=(search?.value||'').trim().toLowerCase();
    const order=sort?.value||'menu';
    const cards=[...initialCards];
    if(order==='az'||order==='za')cards.sort((a,b)=>{let result=($('h3',a)?.textContent||'').localeCompare($('h3',b)?.textContent||'');return order==='za'?-result:result});
    let count=0;
    cards.forEach(card=>{
      const p=products.find(p=>p.slug===card.dataset.productSlug||p.name===$('h3',card)?.textContent.trim());
      const searchable=[p?.name,p?.category.name,$('.cf-product-card__tagline',card)?.textContent].filter(Boolean).join(' ').toLowerCase();
      const visible=(!wanted||p?.category.slug===wanted)&&(!query||searchable.includes(query));
      card.hidden=!visible;card.style.display=visible?'':'none';if(visible)count++;grid.append(card);
    });
    $$('.cf-filter').forEach(a=>{const active=(new URL(a.href,location.href).searchParams.get('category')||'')===wanted;a.classList.toggle('is-active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    const result=$('.cf-shop-toolbar__result');if(result)result.textContent=count+' '+(count===1?'creation':'creations');
    if(noResults)noResults.hidden=count>0;
  }
  function updateFilterUrl(category,replace=false){
    const url=new URL(location.href);if(category!==undefined){if(category)url.searchParams.set('category',category);else url.searchParams.delete('category')}
    if(search?.value.trim())url.searchParams.set('q',search.value.trim());else url.searchParams.delete('q');
    if(sort?.value&&sort.value!=='menu')url.searchParams.set('sort',sort.value);else url.searchParams.delete('sort');
    url.searchParams.delete('product');
    try{history[replace?'replaceState':'pushState']({},'',url)}catch{location.href=url.href;return}
    filterGrid();
  }
  if(grid){
    $$('.cf-filter').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();updateFilterUrl(new URL(a.href,location.href).searchParams.get('category')||'')}));
    search?.addEventListener('input',()=>updateFilterUrl(undefined,true));
    sort?.addEventListener('change',()=>updateFilterUrl(undefined,true));
    $$('.cf-shop-reset,[data-reset-search]').forEach(button=>button.addEventListener('click',()=>{if(search)search.value='';if(sort)sort.value='menu';updateFilterUrl('');search?.focus()}));
    window.addEventListener('popstate',()=>{if(search)search.value=params().get('q')||'';if(sort)sort.value=validSort.includes(params().get('sort'))?params().get('sort'):'menu';filterGrid()});
  }
  // The exact server-rendered card, size chip and modal markup is reused.
  $$('.cf-product-card').forEach(card=>{
    const product=products.find(p=>p.name===$('h3',card)?.textContent.trim());
    const dialog=$('dialog',card);if(!product||!dialog)return;
    const chips=$$('.cf-size-chip',dialog), variants=product.variants.filter(available);
    const add=$('.cf-card-add',dialog), group=$('.cf-quantity',dialog);
    let selected=variants[0],quantity=1,opener=null;
    function update(){
      chips.forEach((chip,index)=>{const active=variants[index]?.id===selected?.id;chip.classList.toggle('is-selected',active);chip.setAttribute('aria-pressed',String(active))});
      const price=$('.cf-product-card__price',dialog);
      if(price)price.textContent=selected?.availability==='available'?rupees(selected.pricePaise):selected?'Price on request':'Unavailable';
      if(group){$('span[aria-live]',group).textContent=quantity;const buttons=$$('button',group);buttons[0].disabled=quantity<=1;buttons[1].disabled=quantity>=99}
      if(add){add.disabled=!selected;add.innerHTML=(selected?.availability==='enquiry'?'Add to enquiry':'Add to order')+' '+icons.arrow}
    }
    chips.forEach((chip,index)=>chip.addEventListener('click',()=>{selected=variants[index];update()}));
    if(group){const buttons=$$('button',group);buttons[0].addEventListener('click',()=>{quantity=qty(quantity-1);update()});buttons[1].addEventListener('click',()=>{quantity=qty(quantity+1);update()})}
    $$('.cf-card-media-button,.cf-card-bottom button',card).forEach(button=>button.addEventListener('click',()=>{opener=button;quantity=1;update();if(!dialog.open)dialog.showModal();if(button.hasAttribute('data-choose-options'))chips[0]?.focus()}));
    $('.cf-product-dialog__close',dialog)?.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>{if(!drawer)opener?.focus()});
    add?.addEventListener('click',()=>{if(!selected)return;const line=items.find(i=>i.id===selected.id);if(line)line.quantity=qty(line.quantity+quantity);else items.push({id:selected.id,quantity});save();dialog.close();openDrawer(opener);quantity=1;update()});
  });
  function save(){
    try{localStorage.setItem(storeKey,JSON.stringify(items))}catch{}
    const count=items.reduce((sum,x)=>sum+x.quantity,0);
    const order=$('.cf-header-order'),badge=$('.cf-header-order__count');
    if(order)order.setAttribute('aria-label','Your order, '+count+' items');
    if(badge){badge.textContent=count;badge.setAttribute('aria-label',count+' items')}
    document.dispatchEvent(new CustomEvent('cf:order-change',{detail:{count}}));
  }
  const lineData=()=>items.map(i=>({...i,variant:variantFor(i.id),product:productForVariant(i.id)})).filter(x=>x.product&&available(x.variant));
  const priceLine=l=>l.variant.availability==='available'?rupees(l.variant.pricePaise*l.quantity):'Price on request';
  function draftText(lines){
    const parts=["Hi Cravefinity! I'd like to enquire about an order.",""];
    lines.forEach(l=>{const details=[l.variant.sizeLabel,l.variant.eggLabel].filter(Boolean).join(' · ');const price=l.variant.availability==='available'?rupees(l.variant.pricePaise)+' each - '+priceLine(l):'Price on request';parts.push('• '+l.product.name+' ('+details+') x '+l.quantity+' - '+price)});
    parts.push('');
    const priced=lines.filter(l=>l.variant.availability==='available');
    if(priced.length)parts.push('Estimated subtotal for priced items: '+rupees(priced.reduce((s,l)=>s+l.variant.pricePaise*l.quantity,0)));
    if(lines.some(l=>l.variant.availability==='enquiry'))parts.push('Some items are enquiries - please confirm their price and availability.');
    if(preferences.fulfilment==='pickup'&&settings.pickupEnabled)parts.push('Preferred fulfilment: pickup (please confirm location and time).');
    if(preferences.fulfilment==='delivery'&&settings.deliveryEnabled)parts.push('Preferred fulfilment: delivery (please confirm service area and charges).');
    if(/^\d{4}-\d{2}-\d{2}$/.test(preferences.date))parts.push('Preferred date: '+preferences.date+' (subject to confirmation).');
    if(preferences.note.trim()&&settings.giftBoxesActive)parts.push('Gift note request: '+preferences.note.replace(/\s+/g,' ').trim().slice(0,250));
    if(settings.leadTimeNote)parts.push('Please confirm lead time: '+settings.leadTimeNote);
    parts.push('Please confirm availability, total and the next steps. Thank you!');
    return parts.join('\n').trim();
  }
  function quantityControl(line){const label=esc(line.product.name+' quantity');return '<div class="cf-quantity cf-quantity--compact" role="group" aria-label="'+label+'"><button type="button" data-dec="'+line.id+'" aria-label="Decrease '+label.toLowerCase()+'" '+(line.quantity<=1?'disabled':'')+'>'+icons.minus+'</button><span aria-live="polite">'+line.quantity+'</span><button type="button" data-inc="'+line.id+'" aria-label="Increase '+label.toLowerCase()+'" '+(line.quantity>=99?'disabled':'')+'>'+icons.plus+'</button></div>'}
  function openDrawer(from){
    if(drawer)return;
    previousFocus=from||document.activeElement;
    drawer=document.createElement('div');drawer.className='cf-order-layer';document.body.append(drawer);document.body.classList.add('cf-drawer-open');
    renderDrawer();$('.cf-icon-button',drawer)?.focus();
    document.dispatchEvent(new CustomEvent('cf:drawer-change',{detail:{open:true}}));
  }
  function closeDrawer(){
    if(!drawer)return;
    drawer.remove();drawer=null;document.body.classList.remove('cf-drawer-open');document.dispatchEvent(new CustomEvent('cf:drawer-change',{detail:{open:false}}));previousFocus?.focus();
  }
  function renderDrawer(){
    if(!drawer)return;
    const lines=lineData(),priced=lines.filter(l=>l.variant.availability==='available'),subtotal=priced.reduce((sum,l)=>sum+l.variant.pricePaise*l.quantity,0);
    const number=String(settings.whatsappNumber||'').replace(/\D/g,''),validNumber=/^[1-9]\d{7,14}$/.test(number);
    const list=lines.map(l=>'<li class="cf-order-line cf-order-line--'+l.variant.availability+'"><div class="cf-order-line__main"><div><h3>'+esc(l.product.name)+'</h3><p>'+esc([l.variant.sizeLabel,l.variant.eggLabel].filter(Boolean).join(' · '))+'</p></div><div class="cf-order-line__price">'+priceLine(l)+'</div></div><div class="cf-order-line__controls">'+quantityControl(l)+'<button type="button" class="cf-remove-button" data-remove="'+l.id+'" aria-label="Remove '+esc(l.product.name)+'">'+icons.trash+' Remove</button></div></li>').join('');
    const delivery=(settings.pickupEnabled||settings.deliveryEnabled)?'<div class="cf-order-summary__delivery">'+(settings.pickupEnabled&&settings.pickupArea?'<p><strong>Pickup:</strong> '+esc(settings.pickupArea)+'</p>':'')+(settings.deliveryEnabled&&settings.deliveryAreas?'<p><strong>Delivery:</strong> '+esc(settings.deliveryAreas)+'</p>':'')+(settings.leadTimeNote?'<p>'+esc(settings.leadTimeNote)+'</p>':'')+'</div>':'';
    const fields='<fieldset class="cf-order-preferences"><legend>Make it yours (optional)</legend>'+((settings.pickupEnabled||settings.deliveryEnabled)?'<label>Preferred fulfilment<select data-preference="fulfilment"><option value="">Please advise</option>'+(settings.pickupEnabled?'<option value="pickup">Pickup</option>':'')+(settings.deliveryEnabled?'<option value="delivery">Delivery</option>':'')+'</select></label>':'')+'<label>Preferred date <input type="date" data-preference="date"></label>'+(settings.giftBoxesActive?'<label>Gift note request <textarea rows="2" maxlength="250" placeholder="A little message for the recipient" data-preference="note"></textarea></label>':'')+'<p>All dates, fulfilment details and gift requests are subject to owner confirmation. These preferences stay in this draft until you choose to share it.</p></fieldset>';
    const draft='<div class="cf-draft">'+fields+'<div class="cf-draft__heading"><span class="cf-draft__icon" aria-hidden="true">'+icons.message+'</span><div><h3>Send it as a WhatsApp draft</h3><p>Nothing is sent automatically. You review the message and press send in WhatsApp.</p></div></div>'+(!validNumber?'<p class="cf-notice cf-notice--warning">WhatsApp ordering has not been switched on yet. You can still copy the draft to send once a number is added.</p>':'')+'<div class="cf-draft__actions"><button type="button" class="cf-button cf-button--outline cf-button--sm" data-copy>'+icons.copy+' Copy draft</button>'+(validNumber?'<a class="cf-button cf-button--primary cf-button--sm" data-whatsapp target="_blank" rel="noopener noreferrer">Open WhatsApp '+icons.arrow+'</a>':'<button type="button" class="cf-button cf-button--primary cf-button--sm" disabled>Open WhatsApp '+icons.arrow+'</button>')+'</div><details class="cf-draft__preview"><summary>Preview message</summary><pre></pre></details><p class="cf-draft__privacy">'+icons.lock+' No order is created on this website. No payment is taken here.</p></div>';
    const empty='<div class="cf-order-empty"><span class="cf-order-empty__icon" aria-hidden="true">'+icons.bag+'</span><h3>Your order is empty.</h3><p>Choose a brownie, sweet or gift box from the menu to begin.</p><button type="button" class="cf-button cf-button--primary" data-close>Browse the menu '+icons.arrow+'</button></div>';
    drawer.innerHTML='<button type="button" class="cf-order-backdrop" aria-label="Close order drawer" tabindex="-1" data-close></button><aside class="cf-order-drawer" role="dialog" aria-modal="true" aria-labelledby="order-drawer-title"><header class="cf-order-drawer__head"><div><span class="cf-eyebrow">Your selection</span><h2 id="order-drawer-title">Your order</h2></div><button type="button" class="cf-icon-button" aria-label="Close order drawer" data-close>'+icons.x+'</button></header><div class="cf-order-drawer__body">'+(lines.length?'<ul class="cf-order-lines">'+list+'</ul><section class="cf-order-summary" aria-label="Order summary"><div class="cf-order-summary__row"><span>Estimated subtotal</span><strong>'+(priced.length?rupees(subtotal):'Price on request')+'</strong></div><p class="cf-order-summary__fineprint">Only owner-confirmed prices are included. Items marked "Price on request" are not included in this estimate and are confirmed by Cravefinity on WhatsApp.</p>'+delivery+'</section>'+draft:empty)+'</div>'+(lines.length?'<footer class="cf-order-drawer__foot"><button type="button" class="cf-link-button cf-link-button--quiet" data-clear>Clear selection</button><button type="button" class="cf-link-button" data-close>Keep browsing</button></footer>':'')+'</aside>';
    const updateDraft=()=>{const text=draftText(lineData());const pre=$('.cf-draft__preview pre',drawer);if(pre)pre.textContent=text;const a=$('[data-whatsapp]',drawer);if(a)a.href='https://wa.me/'+number+'?text='+encodeURIComponent(text)};
    $$('[data-preference]',drawer).forEach(input=>{input.value=preferences[input.dataset.preference]||'';input.addEventListener('input',()=>{preferences[input.dataset.preference]=input.value;updateDraft()})});
    updateDraft();
    $$('[data-close]',drawer).forEach(button=>button.addEventListener('click',closeDrawer));
    const refresh=(button)=>{save();renderDrawer();if(drawer&&button){const attr=['data-inc','data-dec','data-remove'].find(a=>button.hasAttribute(a));const next=attr?$('[ '+attr+'="'+button.getAttribute(attr)+'"]',drawer):null;if(next&&!next.disabled)next.focus();else $('.cf-icon-button',drawer)?.focus()}};
    $$('[data-inc],[data-dec],[data-remove]',drawer).forEach(button=>button.addEventListener('click',()=>{const id=Number(button.dataset.inc||button.dataset.dec||button.dataset.remove);const l=items.find(x=>x.id===id);if(!l)return;if(button.dataset.remove)items=items.filter(x=>x.id!==id);else l.quantity=qty(l.quantity+(button.dataset.inc?1:-1));if(!items.length)preferences={fulfilment:'',date:'',note:''};refresh(button)}));
    $('[data-clear]',drawer)?.addEventListener('click',()=>{items=[];preferences={fulfilment:'',date:'',note:''};refresh()});
    $('[data-copy]',drawer)?.addEventListener('click',async e=>{const button=e.currentTarget;try{await navigator.clipboard.writeText(draftText(lineData()));button.textContent='Draft copied';setTimeout(()=>{if(button.isConnected)button.innerHTML=icons.copy+' Copy draft'},1800)}catch{const detail=$('.cf-draft__preview',drawer);if(detail)detail.open=true;const pre=$('.cf-draft__preview pre',drawer);if(pre){const range=document.createRange();range.selectNodeContents(pre);const selection=getSelection();selection.removeAllRanges();selection.addRange(range)}button.textContent='Copy selected text'}});
  }
  $('.cf-header-order')?.addEventListener('click',e=>openDrawer(e.currentTarget));
  $('.cf-dock-bag')?.addEventListener('click',e=>openDrawer(e.currentTarget));
  filterGrid();save();
  if(grid){const product=params().get('product');if(product){const card=initialCards.find(x=>x.dataset.productSlug===product);if(card&&!card.hidden)$('button.cf-card-options',card)?.click()}}

})();
