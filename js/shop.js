/* Cart, checkout and orders.
   Nobody pays online: the buyer places an order and the team contacts them to arrange payment. */

const sellable=p=>!!p&&p.status==='live'&&p.stock>0;
const cartRaw=()=>{if(!Array.isArray(ses.cart))ses.cart=[];return ses.cart};
const cartLive=()=>cartRaw().map(c=>({pid:c.pid,qty:Math.max(1,+c.qty||1),p:product(c.pid)}))
 .filter(x=>sellable(x.p)).map(x=>({pid:x.pid,p:x.p,qty:Math.min(x.qty,x.p.stock)}));
const cartCount=()=>cartLive().reduce((n,x)=>n+x.qty,0);
const inCart=pid=>cartRaw().some(c=>c.pid===pid);
const cartGone=()=>cartRaw().filter(c=>!sellable(product(c.pid))).map(c=>product(c.pid)).filter(Boolean);
function cartSet(pid,qty){ses.cart=cartRaw().filter(c=>c.pid!==pid);if(qty>0)ses.cart.push({pid,qty});saveS()}
function cartAdd(pid,n=1){
 const p=product(pid);if(!sellable(p))return 'gone';
 const cur=cartRaw().find(c=>c.pid===pid)?.qty||0,next=Math.min(p.stock,cur+n);
 if(next===cur)return 'max';
 cartSet(pid,next);return 'ok';
}
/* Each piece carries its own delivery, so the order total is the sum of the piece totals. */
function cartTotals(rows=cartLive()){
 const t={cur:country()[2],zone:country()[1],items:[],pieces:0,delivery:0,total:0,count:0,
  mad:{artisan:0,packing:0,shipping:0,margin:0,total:0}};
 rows.forEach(x=>{
  const q=quote(x.p),n=x.qty;
  t.items.push({pid:x.p.id,ref:x.p.ref,title:x.p.title,artisan:x.p.artisan,craft:x.p.craft,qty:n,
   unit:q.total,line:q.total*n,cur:q.cur,mad:{artisan:q.mad.artisan*n,margin:q.mad.margin*n,total:q.mad.total*n}});
  t.pieces+=(q.artisan+q.packing+q.service)*n;t.delivery+=q.shipping*n;t.total+=q.total*n;t.count+=n;
  for(const k of ['artisan','packing','shipping','margin','total'])t.mad[k]+=q.mad[k]*n;
 });
 return t;
}
/* Shape kept for the dashboard, the artisan app and "Track my order". */
const orderQuote=t=>({zone:t.zone,cur:t.cur,total:t.total,artisan:0,packing:0,shipping:t.delivery,service:0,
 mad:{artisan:t.mad.artisan,packing:t.mad.packing,shipping:t.mad.shipping,margin:t.mad.margin,total:t.mad.total},fx:db.pricing.fx[t.cur]});
const orderTitle=t=>t.items.length===1?(t.items[0].qty>1?`${t.items[0].title} × ${t.items[0].qty}`:t.items[0].title)
 :`${t.items[0].title} and ${t.items.length-1} more`;
const orderItems=o=>o.items||(o.pid?[{pid:o.pid,ref:product(o.pid)?.ref||'',title:o.title,artisan:o.artisan,qty:1,
 unit:o.quote.total,line:o.quote.total,cur:o.quote.cur,mad:{artisan:o.quote.mad.artisan,margin:o.quote.mad.margin,total:o.quote.mad.total}}]:[]);

ACT.addcart=el=>{
 const r=cartAdd(el.dataset.pid);
 if(r==='gone')return toast('That piece is no longer available');
 if(r==='max')return toast('That is all we have of this piece');
 track('cart',el.dataset.pid);go(route,true);toast('Added to your cart');
};
ACT.buynow=el=>{
 const r=cartAdd(el.dataset.pid);
 if(r==='gone')return toast('That piece is no longer available');
 track('buynow',el.dataset.pid);go('/checkout');
};
ACT.cartqty=el=>{const pid=el.dataset.pid,p=product(pid),cur=cartRaw().find(c=>c.pid===pid)?.qty||0,n=cur+ +el.dataset.d;
 if(n>(p?.stock||0))return toast('That is all we have of this piece');
 cartSet(pid,Math.max(0,n));go(route,true)};
ACT.cartdel=el=>{cartSet(el.dataset.pid,0);go(route,true);toast('Removed from your cart')};

const buyBtns=(p,wide)=>!sellable(p)?'':`<div class="buy${wide?' wide':''}">
 <button class="btn primary" data-act="buynow" data-pid="${p.id}">Buy now</button>
 ${inCart(p.id)?`<a class="btn incart" href="#/cart">${ic('check',18)} In your cart</a>`
  :`<button class="btn" data-act="addcart" data-pid="${p.id}">Add to cart</button>`}</div>`;

/* ---------- Cart ---------- */
const line=(label,value,cls='')=>`<p class="coline ${cls}"><span>${label}</span><b>${value}</b></p>`;
const demoNote=`<p class="nopay demo2">${ic('info',18)} <span>This is a demo for a student project. No real payment will ever be taken; no card or bank details are asked for.</span></p>`;

PAGES.cart=()=>{
 const rows=cartLive(),t=cartTotals(rows),gone=cartGone();
 if(!rows.length)return `${head('Your cart')}<div class="empty-cart"><div class="ph">${pic('straw-stall','Straw bags, mirrors and rugs on a stall','center 45%')}</div>
  <div><h2>Your cart is empty.</h2><p>Every piece is one of a kind and made by hand, so pieces you like today may be gone tomorrow.</p>
  <p class="row"><a class="btn primary" href="#/shop">Browse the pieces</a><a class="btn" href="#/collections">See the collections</a></p></div></div>`;
 return `${head('Your cart',`${t.count} ${t.count===1?'piece':'pieces'}, delivered to ${country()[0]}`)}
 ${gone.length?`<p class="warn" role="status">${ic('info',18)} ${gone.map(p=>esc(p.title)).join(', ')} ${gone.length===1?'is':'are'} no longer available and ${gone.length===1?'was':'were'} taken out of your cart.</p>`:''}
 <div class="cartwrap"><div class="cartlist">${rows.map(x=>{
  const q=quote(x.p),a=artisan(x.p.artisan);
  return `<article class="cartrow"><a class="cartpic" href="#/products/${x.p.slug}" aria-label="${esc(x.p.title)}">${photo(x.p)}</a>
  <div class="cartmain"><h3><a href="#/products/${x.p.slug}">${esc(x.p.title)}</a></h3>
   <p class="cap">${esc(x.p.craft)} · ${esc(a?.name||'')}${x.p.stock===1?' · one of a kind':''}</p>
   <p class="cap">${esc(x.p.ref)}</p>
   <div class="qty" role="group" aria-label="Quantity for ${esc(x.p.title)}">
    <button class="qbtn" data-act="cartqty" data-pid="${x.p.id}" data-d="-1" aria-label="One less" ${x.qty<2?'disabled':''}>−</button>
    <span aria-live="polite">${x.qty}</span>
    <button class="qbtn" data-act="cartqty" data-pid="${x.p.id}" data-d="1" aria-label="One more" ${x.qty>=x.p.stock?'disabled':''}>+</button>
   </div></div>
  <div class="cartend"><b>${money(q.total*x.qty,q.cur)}</b>${x.qty>1?`<small>${money(q.total,q.cur)} each</small>`:''}
   <button class="link" data-act="cartdel" data-pid="${x.p.id}">Remove</button></div></article>`}).join('')}</div>
 <aside class="cartsum panel"><h2>Order summary</h2>
  ${line('Pieces',money(t.pieces,t.cur))}${line(`Delivery to ${country()[0]}`,money(t.delivery,t.cur))}
  ${line('Total',money(t.total,t.cur),'big')}
  <p class="cap">${esc(duties())}</p>
  ${demoNote}
  <a class="btn primary wide" href="#/checkout">Checkout</a>
  <a class="btn wide" href="#/shop">Keep looking</a></aside></div>`;
};

/* ---------- Checkout ---------- */
const CO_KEY=KEY+'-co';
let CO=store.get(CO_KEY)||{};
let placing=false,coRef='';
const coSave=f=>{if(!f)return;for(const [k,v] of new FormData(f))CO[k]=v;store.set(CO_KEY,CO)};
const coSet=(k,v)=>{CO[k]=v;store.set(CO_KEY,CO)};
const CO_STEPS=[['','Your details'],['delivery','Delivery'],['review','Review']];
const RULES={
 name:v=>v.trim().length<2?'Enter your full name':'',
 email:v=>!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim())?'Enter an email address we can reply to':'',
 phone:v=>v.replace(/\D/g,'').length<7?'Enter your phone number with the country code':'',
 address:v=>v.trim().length<6?'Enter the street and house or flat number':'',
 city:v=>v.trim().length<2?'Enter your city or town':''
};
const STEP_FIELDS=[['name','email','phone'],['address','city'],[]];
function setErr(f,k,msg){
 const lab=f.querySelector(`[data-cf="${k}"]`);if(!lab)return;
 lab.classList.toggle('bad',!!msg);
 const e=lab.querySelector('.err');if(e)e.textContent=msg||'';
 const el=f.elements[k];if(el)msg?el.setAttribute('aria-invalid','true'):el.removeAttribute('aria-invalid');
}
function coCheck(f,keys){
 let first=null;
 keys.forEach(k=>{const el=f.elements[k];if(!el)return;const msg=(RULES[k]||(()=>''))(el.value||'');setErr(f,k,msg);if(msg&&!first)first=el});
 if(first){first.focus();first.scrollIntoView({block:'center',behavior:'smooth'});return false}
 return true;
}
const stepOk=i=>CO_STEPS.slice(0,i).every((s,n)=>STEP_FIELDS[n].every(k=>!(RULES[k]||(()=>''))(CO[k]||'')));
const cf=(name,label,type='text',extra='',hint='')=>`<label class="cfield" data-cf="${name}"><span>${label}</span>
 <input name="${name}" type="${type}" value="${esc(CO[name]||'')}" ${extra} aria-describedby="h-${name} e-${name}">
 <small class="hint" id="h-${name}">${hint}</small><small class="err" id="e-${name}" role="alert"></small></label>`;

function coSummary(t,open){
 const body=`<div class="cobody">${t.items.map(i=>`<p class="coitem"><span>${esc(i.title)}${i.qty>1?` <b>× ${i.qty}</b>`:''}</span><b>${money(i.line,i.cur)}</b></p>`).join('')}
  ${line('Pieces',money(t.pieces,t.cur))}${line(`Delivery to ${country()[0]}`,money(t.delivery,t.cur))}${line('Total',money(t.total,t.cur),'big')}
  <p class="cap">${esc(duties())}</p><p class="cap"><a href="#/cart">Change what is in the cart</a></p></div>`;
 return open?`<aside class="cosum panel"><h2>Order summary</h2>${body}</aside>`
  :`<details class="cosum panel"><summary><span>Order summary</span><b>${money(t.total,t.cur)}</b></summary>${body}</details>`;
}
const coProgress=i=>`<ol class="costeps">${CO_STEPS.map(([k,t],n)=>`<li class="${n<i?'done':n===i?'now':''}" ${n===i?'aria-current="step"':''}>
 ${n<i?`<a href="#/checkout${k?'/'+k:''}"><span class="con">${ic('check',14)}</span><span>${t}</span></a>`:`<span class="con">${n+1}</span><span>${t}</span>`}</li>`).join('')}</ol>`;

PAGES.checkout=(step='')=>{
 const rows=cartLive();
 if(!rows.length)return `${head('Checkout')}<div class="empty-cart"><div class="ph">${pic('straw-stall','Straw bags, mirrors and rugs on a stall','center 45%')}</div>
  <div><h2>There is nothing to order yet.</h2><p>Add a piece to your cart and come back.</p><p class="row"><a class="btn primary" href="#/shop">Browse the pieces</a></p></div></div>`;
 let i=CO_STEPS.findIndex(s=>s[0]===step);if(i<0)i=0;
 while(i>0&&!stepOk(i))i--;
 const t=cartTotals(rows),wide=innerWidth>=700;
 const back=i?`<a class="btn" href="#/checkout${CO_STEPS[i-1][0]?'/'+CO_STEPS[i-1][0]:''}">${ic('next',18)} Back</a>`:`<a class="btn" href="#/cart">${ic('next',18)} Back to cart</a>`;
 let body;
 if(i===0) body=`<fieldset><legend>Your details</legend>
  ${cf('name','Full name','text','required autocomplete="name" autocapitalize="words" enterkeyhint="next"')}
  ${cf('email','Email','email','required autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" enterkeyhint="next"','We send your order confirmation here.')}
  ${cf('phone','Phone number','tel','required autocomplete="tel" inputmode="tel" enterkeyhint="next"','With the country code, so we can reach you about payment.')}
  </fieldset>`;
 else if(i===1) body=`<fieldset><legend>Delivery</legend>
  ${cf('address','Street address','text','required autocomplete="street-address" enterkeyhint="next"','Street, number, and flat or floor.')}
  ${cf('city','City','text','required autocomplete="address-level2" autocapitalize="words" enterkeyhint="next"')}
  ${cf('postcode','Postcode (if you have one)','text','autocomplete="postal-code" autocapitalize="characters" enterkeyhint="next"')}
  <label class="cfield" data-cf="country"><span>Country</span><select name="country" data-ship autocomplete="country">${Object.entries(COUNTRIES).map(([k,v])=>`<option value="${k}" ${ses.country===k?'selected':''}>${esc(v[0])}</option>`).join('')}</select>
   <small class="hint">Prices and delivery change with the country.</small></label>
  <label class="cfield wide" data-cf="notes"><span>Anything we should know? (optional)</span><textarea name="notes" rows="3" enterkeyhint="done">${esc(CO.notes||'')}</textarea><small class="hint">A delivery instruction, a date to avoid, a gift message.</small></label>
  </fieldset>`;
 else body=`<fieldset><legend>Review your order</legend>
  <div class="coreview">${t.items.map(x=>{const p=product(x.pid);return `<p class="coitem"><span><a href="#/products/${p.slug}">${esc(x.title)}</a>${x.qty>1?` <b>× ${x.qty}</b>`:''}<small>${esc(x.ref)}</small></span><b>${money(x.line,x.cur)}</b></p>`}).join('')}
   ${line('Pieces',money(t.pieces,t.cur))}${line(`Delivery to ${country()[0]}`,money(t.delivery,t.cur))}${line('Total',money(t.total,t.cur),'big')}</div>
  <div class="codet"><h3>Your details</h3><p>${esc(CO.name)}<br>${esc(CO.email)}<br>${esc(CO.phone)}</p><a class="link" href="#/checkout">Change</a></div>
  <div class="codet"><h3>Delivery</h3><p>${esc(CO.address)}<br>${esc(CO.city)}${CO.postcode?' '+esc(CO.postcode):''}<br>${esc(country()[0])}</p>${CO.notes?`<p class="cap">${esc(CO.notes)}</p>`:''}<a class="link" href="#/checkout/delivery">Change</a></div>
  <fieldset class="coradio"><legend>How should we contact you about payment?</legend>
   ${[['phone','Phone call'],['whatsapp','WhatsApp'],['email','Email']].map(([v,t2])=>`<label class="check"><input type="radio" name="contact" value="${v}" ${((CO.contact||'whatsapp')===v?'checked':'')}> ${t2}</label>`).join('')}</fieldset>
  ${demoNote}
  <p class="cap">Placing an order does not charge you. We use your details only to complete this order.</p>
  <p class="cap"><a href="#/terms">Terms</a> · <a href="#/privacy">Privacy</a></p>
  </fieldset>`;
 return `${head('Checkout')}
 ${coProgress(i)}
 <div class="cowrap">${coSummary(t,wide)}
  <form class="panel form checkout" data-form="checkout" data-step="${i}" novalidate>${body}
   <div class="corow">${back}<button class="btn primary${i===2?' place':''}" type="submit">${i===2?'Place order':'Continue'}</button></div></form></div>`;
};

FORM.checkout=async(d,f)=>{
 const i=+f.dataset.step;
 coSave(f);
 if(i<2){
  if(!coCheck(f,STEP_FIELDS[i]))return toast('Check the fields marked in red');
  return go('/checkout/'+(i===0?'delivery':'review'));
 }
 if(placing)return;
 const rows=cartLive();
 if(!rows.length)return go('/checkout');
 if(!stepOk(2))return go('/checkout');
 placing=true;
 const btn=f.querySelector('button.primary');btn.disabled=true;btn.classList.add('busy');btn.textContent='Placing your order…';
 const t=cartTotals(rows),now=new Date().toISOString();
 coRef=coRef||'YA-'+uid();
 const o={ref:coRef,items:t.items,title:orderTitle(t),pid:t.items[0].pid,artisan:t.items[0].artisan,
  quote:orderQuote(t),
  buyer:{name:CO.name,email:CO.email.trim(),phone:CO.phone,whatsapp:CO.phone,address:CO.address,city:CO.city,
   postcode:CO.postcode||'',country:ses.country,countryName:country()[0],notes:CO.notes||'',contact:d.contact||'whatsapp'},
  status:0,payment:'unpaid',payLink:'',carrier:'',tracking:'',cancelled:false,at:now,events:[{s:STATUSES[0],at:now}]};
 const ok=await publicInsert('orders',{ref:o.ref,data:o});
 if(!ok){placing=false;btn.disabled=false;btn.classList.remove('busy');btn.textContent='Place order';return}
 const res=await sendOrderMail(o);
 o.mail=res;
 if(!db.orders.some(x=>x.ref===o.ref))db.orders.push(o);
 ses.mine.push(o.ref);ses.cart=[];saveS();save();
 CO={contact:o.buyer.contact};store.set(CO_KEY,CO);coRef='';placing=false;
 go('/confirmation/'+o.ref);
};

/* Field checking as the buyer types and when they leave a field. */
document.addEventListener('focusout',e=>{
 const f=e.target.closest?.('[data-form=checkout]');if(!f)return;
 const k=e.target.name;if(!k||!RULES[k])return;
 coSave(f);setErr(f,k,RULES[k](e.target.value||''));
},true);
document.addEventListener('input',e=>{
 const f=e.target.closest?.('[data-form=checkout]');if(!f)return;
 const k=e.target.name;if(!k)return;
 CO[k]=e.target.value;store.set(CO_KEY,CO);
 const lab=f.querySelector(`[data-cf="${k}"]`);
 if(lab&&lab.classList.contains('bad')&&RULES[k]&&!RULES[k](e.target.value||''))setErr(f,k,'');
});

/* ---------- Emails ---------- */
function orderLines(o){
 return orderItems(o).map(i=>`- ${i.title}${i.qty>1?` x ${i.qty}`:''} (${i.ref}): ${money(i.line,i.cur)}`).join('\n');
}
function mailBody(o){
 const b=o.buyer,cn=COUNTRIES[b.country]?.[0]||b.country;
 const how={phone:'a phone call',whatsapp:'WhatsApp',email:'email'}[b.contact]||'WhatsApp';
 return {
  subject:`Your Yad Atlas order ${o.ref}`,
  text:`Thank you, ${b.name}.\n\nWe have your order ${o.ref}.\n\n${orderLines(o)}\n\nTotal: ${money(o.quote.total,o.quote.cur)} delivered to ${cn}.\n\nNo payment has been taken. A person from Yad Atlas will contact you by ${how} within 24 hours to agree the payment method and confirm delivery.\n\nDelivery address\n${b.address}\n${b.city}${b.postcode?' '+b.postcode:''}\n${cn}\n\nYou can follow your order at ${location.origin+location.pathname}#/track with this reference and your email.\n\nYad Atlas, Marrakech`,
  teamSubject:`New order ${o.ref} — ${b.name} (${cn})`,
  team:`New order ${o.ref}\n\n${orderLines(o)}\n\nTotal: ${money(o.quote.total,o.quote.cur)} (${mad(o.quote.mad.total)})\nArtisans are owed: ${mad(o.quote.mad.artisan)}\n\nBuyer\n${b.name}\n${b.email}\n${b.phone}\nPrefers: ${how}\n\nDeliver to\n${b.address}\n${b.city}${b.postcode?' '+b.postcode:''}\n${cn}\n${b.notes?`\nNote from the buyer: ${b.notes}\n`:''}\nOpen it in the dashboard: #/admin/orders/${o.ref}`
 };
}
/* Returns what really happened. The confirmation page never claims an email was sent unless it was. */
async function sendOrderMail(o){
 const cfg=(window.YA_CONFIG||{}),b=mailBody(o);
 const keep=()=>{mail(o.buyer.email,b.subject,b.text);mail(db.content.email,b.teamSubject,b.team)};
 if(!(SB&&cfg.orderMail&&cfg.supabaseUrl)){keep();return {sent:false,why:SB?'off':'demo'}}
 try{
  const r=await fetch(cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/order-mail',{method:'POST',
   headers:{'Content-Type':'application/json',apikey:cfg.supabaseAnonKey,Authorization:'Bearer '+cfg.supabaseAnonKey},
   body:JSON.stringify({ref:o.ref,email:o.buyer.email})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.sent)throw new Error(j.error||('order-mail '+r.status));
  return {sent:true};
 }catch(e){console.error(e);keep();return {sent:false,why:'error'}}
}

/* ---------- Confirmation ---------- */
PAGES.confirmation=ref=>{
 if(ref==='custom')return `<div class="thanks">${ic('check',32)}<h1>Thank you.</h1><p class="lead">We have your request. A person from Yad Atlas will answer within 24 hours.</p><p class="row center"><a class="btn primary" href="#/shop">Back to the shop</a></p></div>`;
 const o=db.orders.find(x=>x.ref===ref);
 if(!o)return `<div class="thanks">${ic('check',32)}<h1>Thank you.</h1><p class="lead">Keep this order number: it is how you follow your order.</p><p class="oref" dir="ltr">${esc(ref)}</p><p class="row center"><a class="btn primary" href="#/shop">Back to the shop</a><a class="btn" href="#/track">Track my order</a></p></div>`;
 const b=o.buyer,m=o.mail||{},cn=COUNTRIES[b.country]?.[0]||b.countryName||b.country;
 const soon={phone:'We call you within 24 hours.',whatsapp:'We write to you on WhatsApp within 24 hours.',email:'We write to you by email within 24 hours.'}[b.contact]||'We write to you on WhatsApp within 24 hours.';
 const mailLine=m.sent?`<p>${ic('mail',18)} We sent a confirmation email to <b dir="ltr">${esc(b.email)}</b></p>`
  :m.why==='demo'?`<p class="cap">${ic('info',18)} Demo preview: no email was sent. The confirmation is waiting in the dashboard, under the order.</p>`
  :m.why==='off'?`<p class="cap">${ic('info',18)} Automatic emails are not switched on yet, so no email was sent. Your order is saved and the team can see it.</p>`
  :`<p class="cap">${ic('info',18)} We could not send the confirmation email just now. Your order is saved and the team can see it, so we will still contact you.</p>`;
 return `<div class="done"><div class="donehead">${ic('check',32)}<h1>Order placed. Thank you, ${esc(b.name.split(' ')[0])}.</h1>
  <p class="lead">Keep this order number: it is how you follow your order.</p><p class="oref" dir="ltr">${esc(o.ref)}</p>${mailLine}</div>
 <div class="two">
  <div class="panel"><h2>What you ordered</h2>${orderItems(o).map(i=>`<p class="coitem"><span>${esc(i.title)}${i.qty>1?` <b>× ${i.qty}</b>`:''}<small>${esc(i.ref)}</small></span><b>${money(i.line,i.cur)}</b></p>`).join('')}
   ${line('Total',money(o.quote.total,o.quote.cur),'big')}
   <p class="cap">Delivered to ${esc(b.address)}, ${esc(b.city)}, ${esc(cn)}.</p></div>
  <div class="panel"><h2>What happens next</h2>
   <ol class="nextsteps"><li><b>We check the pieces with the makers.</b> Usually the same day.</li>
   <li><b>${soon}</b> We agree how you pay: a card or PayPal link, or a bank transfer.</li>
   <li><b>You pay only when you are ready.</b> Nothing has been charged.</li>
   <li><b>We pack and ship from Marrakech.</b> You get the tracking number by email.</li></ol>
   ${demoNote}</div></div>
 <p class="row center"><a class="btn primary" href="#/track">Follow my order</a><a class="btn" href="#/shop">Keep looking</a>
  ${ext(wa(`Hello Yad Atlas, I placed order ${o.ref}.`),'Message us on WhatsApp')}</p></div>`;
};
