/* Public site */
const grid=(items,fn,empty='Nothing here yet.')=>items.length?`<div class="grid">${items.map(fn).join('')}</div>`:`<p class="empty">${empty}</p>`;
const SCENE={'rug-chair':'A rug draped over a chair in the sun','plates-rugs':'Rugs above a stall of painted plates','plates-wall':'A wall of painted plates','bag-pompoms':'A straw bag with red pompoms','mirror-shop':'Brass lamps and mirrors in a shop','rug-alley':'Rugs stacked along a narrow lane','textile-shop':'A shop lined with rugs and textiles','lantern-shop':'A shop of brass lamps and trays','pottery-stalls':'Pottery stalls outside a whitewashed wall','pink-wall':'A pink wall hung with woven plates and rugs','blue-alley':'A blue lane with baskets and bags','tannery-vats':'Dye vats at a tannery','weaver-blue':'A weaver at her loom in a blue dress','weave-colour':'Weaving a colourful rug on a loom','hands-loom':'Hands knotting thread on a loom, close up'};
const CRAFT_SCENES={Rugs:['rug-chair','rug-alley','textile-shop'],'Lanterns & lighting':['lantern-shop','mirror-shop'],'Leather goods':['tannery-vats','bag-pompoms'],'Copper & brass':['lantern-shop','mirror-shop'],'Ceramic crafts':['plates-rugs','plates-wall','pottery-stalls'],Gifts:['bag-pompoms','pink-wall','blue-alley']};
const scenes=(title,list)=>list.length?`<section class="scenes-wrap"><h2>${title}</h2><div class="scenes" style="--n:${list.length}">${list.map((n,i)=>`<figure class="rv" style="--d:${i*80}ms"><div class="ph">${pic(n,SCENE[n],'center 40%')}<i>Illustrative image</i></div></figure>`).join('')}</div></section>`:'';
const pband=(n,pos='center')=>`<div class="pband rv"><div class="ph">${pic(n,SCENE[n],pos)}<i>Illustrative image</i></div></div>`;
const head=(t,line)=>`<header class="phead"><h1>${t}</h1>${line?`<p>${line}</p>`:''}</header>`;
const orderCount=pid=>db.orders.filter(o=>o.payment==='paid'&&!o.cancelled).reduce((n,o)=>n+(o.items?o.items.filter(i=>i.pid===pid).reduce((m,i)=>m+i.qty,0):(o.pid===pid?1:0)),0);
const PAGES={};

PAGES['']=()=>{
 const c=db.content,best=liveProducts().filter(p=>orderCount(p.id)>=c.bestMin).sort((a,b)=>orderCount(b.id)-orderCount(a.id)).slice(0,c.bestCount);
 const row=best.length?best:[...liveProducts()].filter(p=>p.status==='live').sort((a,b)=>b.created.localeCompare(a.created)).slice(0,4);
 const stack=liveProducts().filter(p=>p.craft==='Rugs').slice(0,3),fm=liveArtisans().find(x=>x.id==='a1')||liveArtisans()[0];
 return `<section class="hero2"><div class="h2img"><video class="h2vid" src="img/hero.mp4" poster="img/hero-poster.jpg" autoplay muted loop playsinline preload="auto" aria-label="Hands working at a loom in a Moroccan workshop"></video></div><div class="h2veil" aria-hidden="true"></div>
 <p class="h2meta"><span>${ic('pin',16)} Marrakech &amp; the Atlas</span><span>${liveArtisans().length} makers · ${liveProducts().filter(p=>p.status==='live'&&p.stock>0).length} pieces available</span></p>
 <div class="h2text"><h1 class="display">${esc(c.heroTitle)}</h1><p class="lead">${esc(c.heroLine)}</p><p class="row"><a class="btn primary" href="#/shop">Shop the pieces</a><a class="btn" href="#/artisans">Meet the artisans</a></p></div>
 <aside class="h2stack glass" aria-label="Rugs">
  ${stack.map(p=>`<a class="h2thumb" href="#/products/${p.slug}">${photo(p,0)}<span>${esc(p.title)}</span></a>`).join('')}
  ${fm?`<a class="h2foot" href="#/artisans/${fm.slug}"><span class="cap">${isFeatured(fm)?'Featured maker':'Meet the makers'} ${ic('next',16)}</span><b>${esc(fm.name)}</b><span class="cap">${esc(fm.craft)} · ${esc(fm.area)}</span></a>`:''}
 </aside></section>
 <section><h2>How it works</h2><ol class="steps">${c.how.map((s,i)=>`<li><div class="stepimg">${pic(['step-photo','step-pack','step-door'][i]||'step-photo',['A brass lamp being photographed in a workshop','A rug being wrapped in paper for shipping','A parcel on a doorstep abroad'][i]||'')}</div>${ic(s[0],32)}<b>${i+1}. ${esc(s[1])}</b></li>`).join('')}</ol></section>
 ${artisanFlow()}
 <section><h2>${best.length?'Bestsellers':'New in the workshop'}</h2>${grid(row,card)}</section>
 <section><div class="bar"><h2>Collections</h2><a href="#/collections">All collections ${ic('next')}</a></div>${strip()}</section>
 <section class="inside"><div class="bar"><h2>Inside the workshops</h2><a href="#/story">Our story ${ic('next')}</a></div>
 <div class="mosaic">${[['potter-zellige','A potter shaping a vase by a zellige wall','center 40%'],['lantern-seller','Checking a pierced brass lantern in the souk','center 35%'],['hands-loom','Hands knotting thread on a loom, close up','center 38%'],['tagine-seller','Painting a cup among stacked tagines','center 40%'],['wool-baskets','Raw wool, yarn and a finished blanket','center'],['maker-rugs','Hands knotting wool on a loom','center']].map(([n,t,p],i)=>`<figure class="m${i}">${pic(n,t,p)}<figcaption>${t}</figcaption></figure>`).join('')}</div>
 <p class="cap">Scenes from Moroccan workshops and souks. Some images are illustrative.</p></section>
 <section class="band"><h2>${esc(c.trust)}</h2><a href="#/shipping">Read about shipping and customs ${ic('next')}</a></section>
 <section class="join"><div class="joinpic">${pic('fatima-loom','A weaver knotting a diamond rug on an upright loom','center 35%')}<span class="joinmark">${mark(40,1.3)}</span></div><div><p class="cap">For makers in and around Marrakech</p><h2>Are you an artisan?</h2><p class="lead">Would you like to be part of the program? Listing is free and you keep the price you set. We take the photos, sell, pack and ship.</p><p class="row"><a class="btn" href="#/apply">Apply to join ${ic('next')}</a><a href="#/for-artisans">How it works for artisans</a></p></div></section>
 <section class="two"><div><h2>Our story</h2><p>${esc(c.teaser)}</p><a href="#/story">Read more ${ic('next')}</a></div>
 <form class="panel" data-form="news"><h3>News from the workshops</h3>${field('email','Email','','email','required autocomplete="email"')}<label class="check"><input type="checkbox" required name="consent"> I agree to receive emails from Yad Atlas. I can unsubscribe at any time.</label><button class="btn">Sign up</button></form></section>`;
};
function tiles(){
 return ['craft','room','custom'].filter(k=>db.collections.some(c=>c.kind===k)).map(k=>`<h3 class="sub csub rv">${k==='custom'?'Selections':k==='craft'?'Crafts':'By '+k}</h3><div class="cgrid">${db.collections.filter(c=>c.kind===k).map((c,i)=>{const list=inCol(c);return `<a class="ctile rv" style="--d:${i*70}ms" href="#/collections/${c.slug}"><span class="cimg">${c.cover?`<div class="ph">${coverImg(c.cover)}</div>`:list[0]?photo(list[0]):`<div class="ph blank">${ic('image',32)}</div>`}</span><span class="cinfo glass"><b>${esc(c.title)}</b><small>${esc(c.line||'')}</small><span class="cgo">${list.length} piece${list.length===1?'':'s'} ${ic('next',16)}</span></span></a>`}).join('')}</div>`).join('');
}
/* Meet the artisans: 3D card carousel */
let flowIdx=0;
function artisanFlow(){
 const as=liveArtisans();if(!as.length)return '';
 flowIdx=Math.min(flowIdx,as.length-1);
 return `<section class="flow"><div class="bar"><h2>Meet the artisans</h2><a href="#/artisans">All artisans ${ic('next')}</a></div>
 <div class="flow-stage" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Artisans. Use the arrow keys to move.">
 ${as.map((a,i)=>`<article class="flow-card" data-i="${i}" aria-label="${esc(a.name)}">${maker(a)}
  <a class="flow-open glass" href="#/artisans/${a.slug}" tabindex="-1">Open profile ${ic('next',16)}</a>
  <div class="flow-info glass"><h3>${esc(a.name)}</h3><p class="flow-sub">${esc(a.workshop)} · ${esc(a.craft)}</p>
  <p class="flow-quote">“${esc(a.quote)}”</p><p class="cap">${ic('pin',16)} ${esc(a.area)}${isFeatured(a)?' · <span class="badge">Featured maker</span>':''}${DEMO?' · Demo maker':''}${/^portrait-/.test(a.photo||'')?' · AI portrait':''}</p></div></article>`).join('')}
 </div>
 <div class="flow-ctrl glass"><button class="flow-btn" data-act="flow" data-d="-1" aria-label="Previous artisan">${ic('next',20)}</button>
  <a class="flow-now" href="#/artisans/${as[flowIdx].slug}"><span class="flow-thumb">${maker(as[flowIdx])}</span><span><b>${esc(as[flowIdx].name)}</b><small>${esc(as[flowIdx].craft)} · ${esc(as[flowIdx].area)}</small></span></a>
  <button class="flow-btn" data-act="flow" data-d="1" aria-label="Next artisan">${ic('next',20)}</button></div>
 <div class="flow-dots">${as.map((a,i)=>`<button data-act="flowTo" data-i="${i}" aria-label="${esc(a.name)}"></button>`).join('')}</div></section>`;
}
function setFlow(i){
 const cards=$$('.flow-card');if(!cards.length)return;
 const n=cards.length,as=liveArtisans();flowIdx=((i%n)+n)%n;
 cards.forEach((c,k)=>{let d=k-flowIdx;if(d>n/2)d-=n;if(d<-n/2)d+=n;const ad=Math.abs(d),s=Math.sign(d);
  const x=[0,.62,1.1][ad]??1.4*s,sc=[1,.82,.68][ad]??.6,r=[0,24,32][ad]??34;
  c.style.setProperty('--x',ad>2?s*1.4:s*x);c.style.setProperty('--s',sc);c.style.setProperty('--r',(-s*r)+'deg');
  c.style.zIndex=10-ad;c.classList.toggle('on',d===0);c.classList.toggle('far',ad>2);c.setAttribute('aria-hidden',d!==0);
  $('.flow-open',c).tabIndex=d===0?0:-1});
 const a=as[flowIdx],now=$('.flow-now');
 if(a&&now){now.href='#/artisans/'+a.slug;$('.flow-thumb',now).innerHTML=maker(a);$('b',now).textContent=a.name;$('small',now).textContent=a.craft+' · '+a.area}
 $$('.flow-dots button').forEach((b,k)=>b.setAttribute('aria-current',k===flowIdx))
}
ACT.flow=el=>setFlow(flowIdx+ +el.dataset.d);
ACT.flowTo=el=>setFlow(+el.dataset.i);
let flowX=null;
document.addEventListener('pointerdown',e=>{if(e.target.closest('.flow-stage'))flowX=e.clientX});
let flowSwiped=0;
document.addEventListener('pointerup',e=>{if(flowX===null)return;const dx=e.clientX-flowX;flowX=null;if(Math.abs(dx)>40){flowSwiped=Date.now();setFlow(flowIdx+(dx<0?1:-1))}});
document.addEventListener('click',e=>{const c=e.target.closest('.flow-card');if(!c)return;if(Date.now()-flowSwiped<400){e.preventDefault();e.stopPropagation();return}if(e.target.closest('.flow-open'))return;e.preventDefault();
 if(c.classList.contains('on'))go('/artisans/'+liveArtisans()[flowIdx].slug);else setFlow(+c.dataset.i)},true);
document.addEventListener('keydown',e=>{if(!e.target.closest||!e.target.closest('.flow-stage'))return;if(e.key==='ArrowRight'){setFlow(flowIdx+1);e.preventDefault()}if(e.key==='ArrowLeft'){setFlow(flowIdx-1);e.preventDefault()}if(e.key==='Enter')go('/artisans/'+liveArtisans()[flowIdx].slug)});

function strip(){
 const cs=db.collections.map(c=>[c,inCol(c)]).filter(([c,l])=>l.length);
 return `<div class="strip">${cs.map(([c,l])=>{const p=l[0];
  const img=c.cover?`<div class="ph">${coverImg(c.cover)}</div>`:p?photo(p,p.photos.length?0:2):'';
  return `<a href="#/collections/${c.slug}">${img}<span class="glass sl"><b>${esc(c.title)}</b><small>${l.length} piece${l.length===1?'':'s'}</small><span class="go">${esc(c.line)} ${ic('next')}</span></span></a>`}).join('')}</div>`;
}
const inCol=c=>liveProducts().filter(p=>c.kind==='craft'?p.craft===c.title:p.rooms.includes(c.title));

let F={craft:'',room:'',artisan:'',price:'',size:'',avail:'',sort:'newest'};
function filtered(){
 let l=liveProducts().filter(p=>(!F.craft||p.craft===F.craft)&&(!F.room||p.rooms.includes(F.room))&&(!F.artisan||p.artisan===F.artisan)
  &&(!F.size||(band(p)==='L'?'large':'small')===F.size)&&(!F.avail||(p.status==='live'&&p.stock>0)));
 if(F.price){const [a,b]=F.price.split('-').map(Number);l=l.filter(p=>{const t=quote(p).total;return t>=a&&(!b||t<b)})}
 const t=p=>quote(p).total;
 const s={newest:(a,b)=>b.created.localeCompare(a.created),low:(a,b)=>t(a)-t(b),high:(a,b)=>t(b)-t(a),featured:(a,b)=>!!isFeatured(artisan(b.artisan))-!!isFeatured(artisan(a.artisan))};
 return l.sort(s[F.sort]);
}
PAGES.shop=()=>{
 const cur=country()[2];
 const sel=(k,label,opts)=>`<select aria-label="${label}" data-filter="${k}">${[['',label],...opts].map(([v,t])=>`<option value="${v}" ${F[k]===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
 const l=filtered();
 return `${head('Shop',`Prices include delivery to ${country()[0]}.`)}<div class="filters glass">
 ${sel('craft','Craft',crafts().map(c=>[c,c]))}${groups().length?sel('room','Selection',groups().map(c=>[c,c])):''}${sel('artisan','Artisan',liveArtisans().map(a=>[a.id,a.name]))}
 ${sel('price','Price',[['0-100',`Under ${money(100,cur)}`],['100-250',`${money(100,cur)} to ${money(250,cur)}`],['250-500',`${money(250,cur)} to ${money(500,cur)}`],['500-0',`${money(500,cur)} and up`]])}
 ${sel('size','Size',[['small','Small'],['large','Large']])}${sel('avail','Availability',[['yes','Available now']])}
 <select aria-label="Sort" data-filter="sort">${[['newest','Newest'],['low','Price: low to high'],['high','Price: high to low'],['featured','Featured first']].map(([v,t])=>`<option value="${v}" ${F.sort===v?'selected':''}>${t}</option>`).join('')}</select></div>
 <p class="cap">${l.length} piece${l.length===1?'':'s'}</p>${grid(l,card,'No piece matches these filters. <button class="link" data-act="clearF">Clear filters</button>')}`;
};
ACT.clearF=()=>{F={craft:'',room:'',artisan:'',price:'',size:'',avail:'',sort:'newest'};go(route,true)};

let Q='';
function results(){
 const q=Q.trim().toLowerCase();
 if(!q) return `<p class="cap">Try</p><p class="row">${['rug','brass','leather','thuya','jellaba'].map(s=>`<button class="chip" data-act="suggest" data-q="${s}">${s}</button>`).join('')}</p>`;
 const has=(...x)=>x.join(' ').toLowerCase().includes(q);
 const pr=liveProducts().filter(p=>has(p.title,p.craft,p.materials,artisan(p.artisan).name,artisan(p.artisan).workshop));
 const ar=liveArtisans().filter(a=>has(a.name,a.workshop,a.craft,a.area));
 const co=db.collections.filter(c=>has(c.title,c.line));
 if(!pr.length&&!ar.length&&!co.length) return `<div class="empty"><h3>No match for “${esc(Q)}”.</h3><p>Try a craft or a material, or tell us what you are looking for.</p><a class="btn" href="#/request/custom">Ask for a custom piece</a></div>`;
 return `${co.length?`<p class="row">${co.map(c=>`<a class="chip" href="#/collections/${c.slug}">${esc(c.title)}</a>`).join('')}</p>`:''}${pr.length?`<h2>Pieces</h2>${grid(pr,card)}`:''}${ar.length?`<h2>Artisans</h2>${grid(ar,makerCard)}`:''}`;
}
PAGES.search=()=>`${head('Search')}<input id="q" class="bigsearch" type="search" placeholder="Pieces, crafts, materials, artisans" aria-label="Search" value="${esc(Q)}" autocomplete="off"><div id="results" aria-live="polite">${results()}</div>`;
ACT.suggest=el=>{Q=el.dataset.q;go('/search',true)};

let craftF='';
PAGES.artisans=slug=>{
 if(slug) return profile(slug);
 return `${head('The artisans','The makers behind each piece.')}<p class="row">${['',...crafts()].map(c=>`<button class="chip ${craftF===c?'on':''}" data-act="craft" data-c="${c}" aria-pressed="${craftF===c}">${c||'All crafts'}</button>`).join('')}</p>${grid(liveArtisans().filter(a=>!craftF||a.craft===craftF),makerCard,'No maker in this craft yet.')}`;
};
ACT.craft=el=>{craftF=el.dataset.c;go(route,true)};
/* Artisan profile */
const CRAFT_TONE={Rugs:['#F8EBE3','#B4532A'],Basketry:['#F7EFE0','#9C6B2B'],'Lanterns & lighting':['#FBF2DC','#B7791F'],'Leather goods':['#F5E9DE','#8B5A2B'],'Copper & brass':['#FAEBE0','#C0622B'],'Thuya wood':['#F6ECDB','#9A6A2F'],'Ceramic crafts':['#E7EFFA','#3F6FB5'],Jellabas:['#E8EFFA','#4573C9']};
const COVER_OF={a1:'cooperative-looms'};
const speaks=l=>l==='ar'?'Darija':l==='fr'?'French':'English';
function apCover(a){
 if(COVER_OF[a.id])return `<div class="ph">${pic(COVER_OF[a.id],'','center 40%',true)}<i>Illustrative image</i></div>`;
 const cv=db.collections.find(c=>c.title===a.craft)?.cover;
 return cv?`<div class="ph">${coverImg(cv)}<i>Illustrative image</i></div>`:`<div class="ph">${maker(a,true)}</div>`;
}
function processSteps(a){
 const order={a1:['Wash','Card and spin','Dye','Knot']}[a.id],pp=order?order.map(t=>PROCESS[a.id].find(x=>x[2]===t)).filter(Boolean):PROCESS[a.id];
 return `<section class="ap-sec"><div class="ap-h"><h2>How it is made</h2><p>${esc(a.process)}</p></div><ol class="psteps">${pp.map(([n,alt,t],i)=>`<li class="rv" style="--d:${i*90}ms"><div class="ph">${pic(n,alt)}<i>Illustrative image</i></div><b><span>${i+1}</span>${t}</b><p>${STEP_TEXT[t]}</p></li>`).join('')}</ol></section>`;
}
ACT.scrollto=el=>{const t=document.getElementById(el.dataset.t);if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})};
function profile(slug){
 const a=liveArtisans().find(x=>x.slug===slug); if(!a) return notFound();
 const br=a.branding==='branded',tone=CRAFT_TONE[a.craft]||['#F4F7FA','#4573C9'];
 const mine=liveProducts().filter(p=>p.artisan===a.id),first=mine[0],rest=mine.slice(1),n=mine.length;
 const L=liveArtisans(),ix=L.findIndex(x=>x.id===a.id),others=[1,2,3].map(k=>L[(ix+k)%L.length]).filter((x,k,arr)=>x.id!==a.id&&arr.indexOf(x)===k);
 const q=first&&quote(first);
 return `<article class="ap" style="--tint:${tone[0]};--deep:${tone[1]}">
 <section class="ap-hero">
  <div class="ap-cover">${apCover(a)}</div>
  <div class="ap-id glass">
   <div class="ap-arch">${maker(a)}</div>
   <div class="ap-who">
    <p class="ap-eye"><span>${esc(a.craft)}</span><span>${ic('pin',16)} ${esc(a.area)}</span></p>
    <h1>${esc(a.name)}</h1>
    <p class="ap-ws">${esc(a.workshop)}</p>
    ${isFeatured(a)?'<p><span class="badge">Featured maker</span></p>':''}

    <p class="row">${n?`<button class="btn primary" data-act="scrollto" data-t="ap-pieces">See the pieces ${ic('next')}</button>`:''}${ext(wa(`Salam Yad Atlas, I would like to know more about ${a.name} (${a.workshop}).`),'Ask about this maker')}</p>
   </div>
   <dl class="ap-facts"><div><dt>${a.years}</dt><dd>years of practice</dd></div><div><dt>${n}</dt><dd>${n===1?'piece available':'pieces available'}</dd></div><div><dt class="sm">${speaks(a.lang)}</dt><dd>Speaks</dd></div></dl>
  </div>
 </section>
 <p class="cap ap-demo">Demo profile. The person, workshop and words are fictional.</p>
 <section class="ap-words rv"><div class="ap-qm" aria-hidden="true">“</div>
  <div class="ap-q"><h2 class="sr">In their words</h2><blockquote>${esc(a.quote)}</blockquote><p class="cap">Demo text. Real stories are translated from Darija voice notes.</p></div>
  <div class="ap-story"><p class="ap-lede">${esc(a.story)}</p>${br&&a.longStory?`<p>${esc(a.longStory)}</p>`:''}</div>
 </section>
 <div class="ap-sep" aria-hidden="true"></div>
 ${PROCESS[a.id]&&PROCESS[a.id].length>=4?processSteps(a):`<section class="ap-sec"><div class="ap-h"><h2>How it is made</h2><p>${esc(a.process)}</p></div><div class="ap-todo">${[['image','Process photo to add'],['play',br?'Workshop video to add':'Process photo to add']].map(([k,t])=>`<div class="rv">${ic(k,30)}<i>${t}</i></div>`).join('')}</div></section>`}
 <div class="ap-sep" aria-hidden="true"></div>
 <section class="ap-sec" id="ap-pieces"><div class="ap-h"><h2>Pieces by ${esc(a.name.split(' ')[0])}</h2></div>
  ${first?`<a class="ap-spot glass rv" href="#/products/${first.slug}"><div class="ap-spotimg">${photo(first)}</div><div class="ap-spotbody"><p class="ap-eye"><span>Start with this piece</span></p><h3>${esc(first.title)}</h3><p>${esc(first.note)}</p><p class="cap">${esc(first.materials)}</p><p class="price">${money(q.total,q.cur)} <span>delivered</span></p><span class="btn primary">View this piece ${ic('next')}</span></div></a>`:'<p class="cap">No piece is listed for this maker yet.</p>'}
  ${rest.length?`<div class="ap-more">${grid(rest,card)}</div>`:''}
 </section>
 ${others.length?`<section class="ap-sec"><div class="ap-h"><h2>Meet another maker</h2></div><div class="ap-next">${others.map(o=>`<a class="ap-mini glass" href="#/artisans/${o.slug}"><span class="ap-dot">${maker(o)}</span><span><b>${esc(o.name)}</b><small>${esc(o.craft)}</small></span>${ic('next',20)}</a>`).join('')}</div></section>`:''}
 <aside class="ap-note"><p>Yad Atlas photographs, lists and ships for this maker. The maker receives the price they set.</p></aside>
 </article>`;
}

let G=0,lastViewed='';
PAGES.products=slug=>{
 const p=liveProducts().find(x=>x.slug===slug); if(!p) return notFound();
 if(lastViewed!==p.id){lastViewed=p.id;G=0;track('view',p.id)}
 const a=artisan(p.artisan),q=quote(p),tone=CRAFT_TONE[p.craft]||['#F4F7FA','#4573C9'];
 const n=Math.max(p.photos.length,p.photos.length?0:4);
 const i=Math.min(G,n-1),real=p.photos[i]?.real;
 const inch=p.dims.map(d=>(d/2.54).toFixed(1));
 const avail=p.status==='live'&&p.stock>0;
 const mine=liveProducts().filter(x=>x.artisan===a.id&&x.id!==p.id);
 const more=mine.slice(0,4);
 const like=liveProducts().filter(x=>x.artisan!==a.id&&x.id!==p.id&&(x.craft===p.craft||x.rooms.some(r=>p.rooms.includes(r)))).slice(0,4);
 const steps=PROCESS[a.id]||[];
 const facts=[['tag','Materials',esc(p.materials)],['ruler','Size',`${p.dims.join(' × ')} cm<small>${inch.join(' × ')} in</small>`],
  ['box','Weight',p.weight+' kg'],['image','Colours',esc(p.colours)],['clock','Time to make',esc(p.hours)],['info','Care',esc(p.care)]];
 return `<article class="pd" style="--tint:${tone[0]};--deep:${tone[1]}">
 <div class="pd-wash" aria-hidden="true"></div>
 <p class="pd-crumb"><a href="#/shop">Shop</a> ${ic('next',14)} <a href="#/collections/${slugify(p.craft)}">${esc(p.craft)}</a></p>
 <section class="pd-hero">
  <div class="pd-gal">
   <figure class="pd-main vt-piece">${photo(p,i)}</figure>
   ${n>1?`<div class="thumbs">${Array.from({length:n},(_,k)=>`<button class="${k===i?'on':''}" data-act="thumb" data-i="${k}" aria-label="Photo ${k+1}" aria-pressed="${k===i}">${photo(p,k)}</button>`).join('')}</div>`:''}
   <p class="cap">${real?`Photographed in ${esc(a.workshop)}, ${day(p.photos[i].date)}. This is the piece you will receive.`:'Placeholder image. Real photos of the exact piece, taken in the workshop, go here before launch.'}</p>
  </div>
  <aside class="pd-rail">
   <p class="pd-eye"><span>${esc(p.craft)}</span>${p.stock===1?'<span>One of a kind</span>':''}</p>
   <h1>${esc(p.title)}</h1>
   <p class="pd-note">${esc(p.note)}.</p>
   <a class="pd-by" href="#/artisans/${a.slug}"><span class="pd-dot">${maker(a)}</span><span><b>${esc(a.name)}</b><small>${esc(a.workshop)} · ${esc(a.area)}</small></span>${ic('next',20)}</a>
   <div class="pd-price glass">
    <p class="cap">One total price, delivered to ${country()[0]}</p>
    <p class="big" id="pd-amount">${money(q.total,q.cur)}</p>
    <details><summary>See what is in the price ${ic('expand')}</summary><table><tr><td>Artisan’s price</td><td>${money(q.artisan,q.cur)}</td></tr><tr><td>Packing</td><td>${money(q.packing,q.cur)}</td></tr><tr><td>Shipping</td><td>${money(q.shipping,q.cur)}</td></tr><tr><td>Yad Atlas service</td><td>${money(q.service,q.cur)}</td></tr></table></details>
    <p class="${avail?'ok':'cap'}">${avail?ic('check')+' Available'+(p.stock===1?', one of a kind':''):p.status==='reserved'?'Reserved for another buyer':'Sold'}</p>
    <div class="col" id="pd-buy">${avail?buyBtns(p,true):`<a class="btn primary" href="#/request/custom">Ask for a similar piece</a>`}
    <span data-track="wa" data-pid="${p.id}">${ext(wa(`Hello Yad Atlas, I have a question about "${p.title}" (ref ${p.ref}).`),'Ask on WhatsApp')}</span></div>
   </div>
   <ul class="pd-sure"><li>${ic('truck',18)} Delivered in ${esc(db.pricing.eta[q.zone])}</li><li>${ic('info',18)} ${esc(duties())}</li><li>${ic('shield',18)} Packed by hand and insured where possible</li></ul>
   <p class="cap">Reference ${esc(p.ref)}</p>
  </aside>
 </section>

 <section class="pd-facts rv">${facts.map(([k,t,v],x)=>`<div class="rv" style="--d:${x*60}ms">${ic(k,22)}<p class="cap">${t}</p><p>${v}</p></div>`).join('')}</section>

 <section class="pd-hands rv">
  <div class="pd-hpic"><div class="ph">${steps[0]?pic(steps[0][0],steps[0][1],'center 40%'):maker(a,true)}${steps[0]?'<i>Illustrative image</i>':''}</div></div>
  <div class="pd-hbody">
   <p class="pd-eye"><span>The hands behind it</span></p>
   <h2>${esc(a.name)} made this one.</h2>
   <blockquote class="pd-quote">${esc(a.quote)}</blockquote>
   <p class="pd-lede">${esc(a.story)}</p>
   <dl class="pd-hints"><div><dt>${a.years}</dt><dd>years of practice</dd></div><div><dt class="sm">${esc(a.area.split(',')[0])}</dt><dd>works in</dd></div><div><dt class="sm">${speaks(a.lang)}</dt><dd>speaks</dd></div><div><dt>${mine.length+1}</dt><dd>${mine.length?'pieces here':'piece here'}</dd></div></dl>
   <p class="row"><a class="btn primary" href="#/artisans/${a.slug}">See ${esc(a.name.split(' ')[0])}’s profile ${ic('next',18)}</a>${mine.length?`<button class="btn" data-act="scrollto" data-t="pd-more">More from this maker</button>`:''}</p>
   <p class="cap">Demo profile. The person, workshop and words are fictional.</p>
  </div>
 </section>

 ${steps.length>=3?`<section class="pd-proc rv"><div class="pd-h"><h2>How a piece like this is made</h2><p>${esc(a.process)}</p></div>
  <ol class="psteps">${steps.map(([src,alt,t],x)=>`<li class="rv" style="--d:${x*90}ms"><div class="ph">${pic(src,alt)}<i>Illustrative image</i></div><b><span>${x+1}</span>${t}</b><p>${STEP_TEXT[t]||''}</p></li>`).join('')}</ol></section>`
  :`<section class="pd-proc rv"><div class="pd-h"><h2>How a piece like this is made</h2><p>${esc(a.process)}</p></div></section>`}

 ${more.length?`<section class="pd-sec" id="pd-more"><div class="pd-h"><h2>More from ${esc(a.name.split(' ')[0])}</h2><a class="link" href="#/artisans/${a.slug}">See the profile</a></div>${grid(more,card)}</section>`:''}
 ${like.length?`<section class="pd-sec"><div class="pd-h"><h2>You may also like</h2></div>${grid(like,card)}</section>`:''}

 ${avail?`<div class="pdbar glass" id="pdbar"><div class="pdbar-in"><span class="pdbar-ph">${photo(p)}</span><span class="pdbar-t"><b>${esc(p.title)}</b><small>${money(q.total,q.cur)} · delivered to ${country()[0]}</small></span>
  <span class="pdbar-b"><button class="btn" data-act="addcart" data-pid="${p.id}">${ic('cart',18)}<span class="sr">Add to cart</span></button><button class="btn primary" data-act="buynow" data-pid="${p.id}">Buy now</button></span></div></div>`:''}
 </article>`;
};
/* The bar at the bottom of a phone appears once the buy buttons have scrolled away. */
let pdOff=null;
function pdBar(){
 if(pdOff){removeEventListener('scroll',pdOff);pdOff=null}
 document.body.classList.remove('pdbar-on');
 const bar=$('#pdbar'),buy=$('#pd-buy');
 if(!bar||!buy)return;
 let tick=false;
 const check=()=>{tick=false;
  const past=buy.getBoundingClientRect().bottom<70;
  bar.classList.toggle('on',past);document.body.classList.toggle('pdbar-on',past)};
 pdOff=()=>{if(!tick){tick=true;requestAnimationFrame(check)}};
 addEventListener('scroll',pdOff,{passive:true});check();
}
ACT.thumb=el=>{G=+el.dataset.i;go(route,true)};

PAGES.request=slug=>{
 const custom=slug==='custom', p=custom?null:liveProducts().find(x=>x.slug===slug);
 if(!custom&&(!p||p.status!=='live'||p.stock<1)) return notFound();
 const q=p&&quote(p);
 return `${head(custom?'Custom request':'Request this piece',custom?'Tell us what you have in mind. We ask the maker and reply with a total price.':'No payment now. We confirm the total and send you a secure payment link.')}
 ${p?`<div class="summary panel">${photo(p)}<div><b>${esc(p.title)}</b><p class="cap">${p.ref}</p><p class="price">${money(q.total,q.cur)} <span>delivered to ${country()[0]}</span></p></div></div>`:''}
 <form class="panel form" data-form="request" data-pid="${p?.id||''}">
 ${field('name','Name','','text','required autocomplete="name"')}${field('email','Email','','email','required autocomplete="email"')}${field('whatsapp','WhatsApp number (optional)','','tel','autocomplete="tel"')}
 ${select('country','Country',Object.entries(COUNTRIES).map(([k,v])=>[k,v[0]]),ses.country,'data-ship')}
 ${area('address','Full delivery address','','required autocomplete="street-address"')}${area('notes',custom?'What would you like made?':'Notes','',custom?'required':'')}
 <p class="cap wide">We use these details only to handle your request. <a href="#/privacy">Privacy</a></p><button class="btn primary">Send request</button></form>`;
};
function mail(to,subject,body){db.outbox.push({to,subject,body,at:new Date().toISOString()})}
FORM.request=async(d,f)=>{
 const btn=f.querySelector('button.primary');btn.disabled=true;
 const p=product(f.dataset.pid);
 if(!p){const m={id:uid(),type:'Custom request',...d,text:d.notes,at:new Date().toISOString(),done:false};
  if(!await publicInsert('messages',{id:m.id,data:m})){btn.disabled=false;return}
  db.messages.push(m);save();return go('/confirmation/custom')}
 const z=COUNTRIES[d.country],q=quote(p,z[1],z[2]);
 const now=new Date().toISOString();
 const items=[{pid:p.id,ref:p.ref,title:p.title,artisan:p.artisan,qty:1,unit:q.total,line:q.total,cur:q.cur,mad:{artisan:q.mad.artisan,margin:q.mad.margin,total:q.mad.total}}];
 const o={ref:'YA-'+uid(),pid:p.id,items,title:p.title,artisan:p.artisan,buyer:{...d,phone:d.whatsapp||'',city:'',postcode:'',contact:d.whatsapp?'whatsapp':'email'},quote:q,status:0,payment:'unpaid',payLink:'',carrier:'',tracking:'',cancelled:false,at:now,events:[{s:STATUSES[0],at:now}]};
 if(!await publicInsert('orders',{ref:o.ref,data:o})){btn.disabled=false;return}
 db.orders.push(o);mail(d.email,`Your request ${o.ref}`,`Thank you, ${d.name}. We received your request for ${p.title}. Total shown: ${money(q.total,q.cur)}. A real person will confirm it and send a payment link within 24 hours.`);
 ses.mine.push(o.ref);saveS();save();go('/confirmation/'+o.ref);
};
/* PAGES.confirmation lives in shop.js */

const timeline=(steps,done,events=[])=>`<ol class="timeline">${steps.map((s,i)=>`<li class="${i<=done?'done':''}">${ic(i<=done?'check':'clock')}<span>${s}${events[i]?`<small>${day(events[i])}</small>`:''}</span></li>`).join('')}</ol>`;
let found=null,opened=null;
PAGES.track=()=>{
 const o=opened;
 if(o){const pay=o.payLink&&/^https:\/\//.test(o.payLink)&&o.payment!=='paid'&&!o.cancelled;
  return `${head('Order '+esc(o.ref),esc(o.title))}<div class="panel">${o.cancelled?'<p>This order was cancelled.</p>':timeline(STATUSES,o.status,STATUSES.map(s=>(o.events||[]).find(e=>e.s===s)?.at))}${o.tracking?`<p>${ic('truck')} ${esc(o.carrier)}: <b>${esc(o.tracking)}</b></p>`:''}
  ${(o.items||[]).map(i=>`<p class="coitem"><span>${esc(i.title)}${i.qty>1?` <b>× ${i.qty}</b>`:''}</span><b>${money(i.line,i.cur)}</b></p>`).join('')}<p>Total: <b>${money(o.quote.total,o.quote.cur)}</b> · ${o.payment==='paid'?'Paid':'Not paid yet'}</p>
  ${pay?`<p><a class="btn primary" href="${esc(o.payLink)}" target="_blank" rel="noopener">${ic('card')} Pay now</a></p>`:''}<p><button class="link" data-act="closeTrack">Track another order</button></p></div>`}
 return `${head('Track my order','Enter the email you used and your order reference.')}<form class="panel form" data-form="track">${field('email','Email','','email','required')}${field('ref','Order reference','','text','required placeholder="YA-XXXXXX"')}<button class="btn primary">Show my order</button></form>
 ${found===false?'<div class="panel" role="status"><p>We could not find an order with that email and reference. Check both and try again.</p></div>':''}
 ${ses.mine.length?`<p class="cap">Requests made in this browser: ${ses.mine.map(esc).join(', ')}</p>`:''}`;
};
FORM.track=async d=>{
 const ref=d.ref.trim().toUpperCase(),email=d.email.trim().toLowerCase();let o=null;
 if(SB){const {data,error}=await SB.rpc('track_order',{p_ref:ref,p_email:email});if(error){console.error(error);return toast('Could not check right now. Try again.')}o=data||null}
 else o=db.orders.find(x=>x.ref===ref&&x.buyer.email.toLowerCase()===email)||null;
 opened=o;found=o?null:false;go('/track',true)};
ACT.closeTrack=()=>{opened=null;found=null;go('/track')};

PAGES.collections=slug=>{
 if(!slug) return `<div class="chero rv">${head('Collections','Every craft, from the loom to the kiln.')}</div>${tiles()}`;
 const c=db.collections.find(x=>x.slug===slug); if(!c) return notFound();
 return `${c.cover?`<div class="cover"><div class="ph">${coverImg(c.cover)}</div></div>`:''}${head(esc(c.title),esc(c.line))}${grid(inCol(c),card,'No piece in this collection yet. <a href="#/request/custom">Ask for a custom piece</a>.')}${scenes('Around this craft',CRAFT_SCENES[c.title]||[])}`;
};
PAGES.story=()=>{
 const st=db.content.story,S=i=>st[i]||['',''],c=db.content,a=liveArtisans()[0];
 const steps=[['home','We visit the workshop','We meet the maker, watch the work and agree the price they want.'],['camera','We photograph the real piece','In the workshop, in daylight. The photo you see is the piece you get.'],['tag','You see one total price','Piece, packing, shipping and our service, before you pay.'],['box','We pack it by hand','Wrapped, boxed and insured where possible, in Marrakech.'],['truck','It arrives at your door','With tracking, and a real person on WhatsApp if you need one.']];
 const promises=[['image','Real photos of your piece','Never a stock image or a “similar” piece.'],['tag','One total price','Shown before you pay. No bargaining, no hidden fees.'],['chat','A real person answers',esc(c.promise)],['check','A fair price to the maker','The maker receives exactly the price they set.']];
 return `<section class="sh-hero rv"><div class="sh-img">${pic('souk-rugs','A man resting among hanging rugs in a Marrakech shop','center 40%',true)}</div>
  <div class="sh-card glass"><p class="cap">Our story</p><h1 class="display">The hand of the Atlas.</h1><p class="lead">${esc(c.teaser)}</p></div></section>

 <section class="sh-two rv"><div class="sh-side">${pic('souk-street','A street of craft shops in the Marrakech souk','center 55%')}<p class="cap">The buyer</p><h2>A piece left behind.</h2><p>You found it in a workshop in Marrakech: a rug, a lamp, a tray. It was too big for the suitcase, and from home there was no way to buy it again.</p></div>
  <div class="sh-join" aria-hidden="true">${mark(84,1.4)}</div>
  <div class="sh-side">${pic('woodturner','A craftsman turning wood in his workshop','center 40%')}<p class="cap">The maker</p><h2>A sale lost at the door.</h2><p>The maker had the piece and the skill, but no way to photograph it well, sell it abroad, take the payment or ship it safely.</p></div></section>

 <section class="sh-quote rv"><blockquote>${esc(S(0)[1])}</blockquote></section>

 <section class="rv"><p class="cap center">${esc(S(1)[0])}</p><h2 class="center">From the workshop to your door.</h2>
  <ol class="sh-steps">${steps.map(([i,t,d],n)=>`<li class="rv" style="--d:${n*90}ms"><span class="sh-dot">${ic(i,24)}</span><b>${t}</b><p>${d}</p></li>`).join('')}</ol></section>

 <section class="sh-name rv"><div class="sh-word"><span class="ar" lang="ar">يد</span><span class="sep">+</span><span>Atlas</span></div>
  <div><p class="cap">The name</p><h2>Yad means “hand”.</h2><p><b>Yad</b> (يد) is “hand” in Arabic and Darija. <b>Atlas</b> is the mountain range that rises behind Marrakech. Together, Yad Atlas means the hand of the Atlas: pieces made by hand by the makers of the region.</p><p class="cap">Our logo draws two Atlas peaks inside an open arc, in one continuous line: the thread between the workshop and your home.</p></div></section>

 <section class="sh-women rv"><div class="sw-text"><p class="cap">Women’s hands</p><h2>${esc(c.women.title)}</h2>
  <p>${esc(c.women.p1)}</p>
  <p>${esc(c.women.p2)}</p>
  <p>${esc(c.women.p3)}</p>
  <blockquote class="sw-quote">${esc(c.women.quote)}</blockquote>
  <p class="row"><a class="btn primary" href="#/artisans">Meet the women artisans</a><a class="btn" href="#/apply">Join us</a></p></div>
  <div class="sw-photos"><figure class="swa"><div class="ph">${pic('basket-weaver','A woman in a light blue scarf weaving a basket from palm strips','center 30%')}</div></figure><figure class="swb"><div class="ph">${pic('women-coop','Women weaving baskets and rugs together in a colourful room','center 35%')}</div></figure><figure class="swc"><div class="ph">${pic('shelf-pillows','A shelf of woven baskets, kilim cushions and plates','center')}</div></figure></div></section>
 <section class="sw-cards rv">${c.women.cards.map(([t,d],n)=>`<div class="rv" style="--d:${n*90}ms">${ic(['tag','image','clock'][n]||'tag',30)}<h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</section>
 <p class="cap center">Scenes from Moroccan women’s cooperatives and shops. Not every maker shown here works with Yad Atlas.</p>

 <section class="rv"><p class="cap center">${esc(S(2)[0])}</p><h2 class="center">Four promises we keep.</h2>
  <div class="sh-prom">${promises.map(([i,t,d],n)=>`<div class="rv" style="--d:${n*90}ms">${ic(i,32)}<h3>${t}</h3><p>${d}</p></div>`).join('')}</div></section>

 <section class="rv"><p class="cap center">Around the workshops</p><h2 class="center">Where the pieces begin.</h2>
  <div class="sh-gal">${[['loom-knot','Knotting wool on a loom'],['straw-stall','Straw bags, mirrors and rugs on a stall'],['pottery-shop','Plates and bowls stacked in a pottery shop'],['wood-carving','Hands carving a wooden box'],['rugs-house','Rugs drying on a white house'],['baskets','Woven baskets with tall lids'],['carpenter','A carpenter planing wood'],['rug-seller','Rugs hanging around a seller in the souk'],['tannery-worker','Working hides at the tannery'],['spinning-wool','Spinning wool by hand'],['maker-ceramics','Painting a plate by hand'],['cooperative-looms','Women weaving side by side in a cooperative'],['rugs-window','Rugs drying above blue shutters'],['pierced-brass','A pierced brass lamp shade'],['rolled-textiles','Rolled handwoven textiles'],['terracotta','Terracotta jars and painted dishes'],['pottery-yard','A pottery yard full of painted dishes'],['hat-maker','A craftsman finishing a straw hat'],['tailors','Tailors sewing braid by hand'],...['rug-chair','plates-rugs','pink-wall','weaver-blue','hands-loom','blue-alley','plates-wall','tannery-vats','mirror-shop','rug-alley','pottery-stalls','weave-colour','bag-pompoms','lantern-shop','textile-shop'].map(n=>[n,SCENE[n]])].map(([n,t],i)=>`<figure class="rv" style="--d:${(i%4)*80}ms">${pic(n,t)}<figcaption>${t}</figcaption></figure>`).join('')}</div>
  <p class="cap center">Scenes from Moroccan souks and workshops. Not every maker shown here works with Yad Atlas.</p></section>
 ${a?`<section class="sh-maker rv"><div>${maker(a)}</div><div><p class="cap">In their words</p><blockquote class="sh-big">“${esc(a.quote)}”</blockquote><p><a href="#/artisans/${a.slug}">${esc(a.name)}, ${esc(a.workshop)}</a> · ${esc(a.area)}</p>${DEMO?'<p class="cap">Demo maker and quote.</p>':''}</div></section>`:''}

 <section class="sh-words rv"><div><p class="cap">How we talk</p><h2>Words we leave out.</h2><p>We would rather tell you the size, the material, the delay and the total. So you will not read these here.</p></div>
  <p class="sh-strike">${['exotic','cheap','best price','certified authentic','luxury','last chance'].map(w=>`<s>${w}</s>`).join('')}</p></section>

 <section class="sh-end rv"><p class="cap">${esc(S(3)[0])}</p><h2>${esc(S(3)[1])}</h2><p class="lead">Every piece on this site comes from a workshop we have visited.</p>
  <p class="row center"><a class="btn primary" href="#/shop">Shop the pieces</a><a class="btn" href="#/artisans">Meet the artisans</a><a class="btn" href="#/apply">Are you an artisan?</a></p></section>`;
};
function reveal(){
 const els=$$('.rv');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return els.forEach(e=>e.classList.add('in'));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 els.forEach(e=>io.observe(e));
}
PAGES['for-artisans']=()=>`<div class="fa-pic">${pic('loom-wide','Hands knotting wool on a wooden loom','right center',true)}</div>${head('For artisans','Simple words. We explain everything in Darija on WhatsApp.')}<ul class="ticks">${db.content.forArtisans.map(t=>`<li>${ic('check',24)}${esc(t)}</li>`).join('')}</ul><p class="row"><a class="btn primary" href="#/apply">Apply to join</a>${ext(wa('Salam Yad Atlas, I make pieces and I would like to know more.'),'Message us on WhatsApp')}</p>${scenes('Makers at work',['weaver-blue','hands-loom','weave-colour'])}`;
PAGES.apply=sent=>sent==='sent'?`<div class="thanks">${ic('check',32)}<h1>Thank you.</h1><p class="lead">We received your application. A person from Yad Atlas will call or message you on WhatsApp, in Darija, French or English, to arrange a visit to your workshop.</p><p class="row center"><a class="btn primary" href="#/">Back to the home page</a></p></div>`
 :`<div class="apphead"><div>${head('Apply to join','Are you an artisan? Tell us about your work. It is free, and you keep the price you set.')}</div><div class="apparch"><div class="ph">${pic('hands-loom',SCENE['hands-loom'],'center 40%')}<i>Illustrative image</i></div></div></div>
 <form class="panel form" data-form="apply">
 ${field('name','Your name','','text','required autocomplete="name" maxlength="80"')}${field('workshop','Workshop or cooperative name (if any)','','text','maxlength="80"')}
 ${select('craft','Your craft',[...crafts(),'Other'],crafts()[0])}${field('area','Neighbourhood, town or village','','text','required maxlength="80" placeholder="Medina, Marrakech"')}
 ${field('whatsapp','WhatsApp number','','tel','required autocomplete="tel" placeholder="+212 6…"')}${field('email','Email (optional)','','email','autocomplete="email"')}
 ${field('years','Years of practice','','number','min="0" max="80"')}${select('lang','We can talk in',[['ar','Darija / Arabic'],['fr','French'],['en','English']],'ar')}
 ${area('work','What do you make? Sizes, materials, how long a piece takes','','required maxlength="1500"')}
 <label class="check wide"><input type="checkbox" name="consent" required> I agree that Yad Atlas keeps these details to contact me about joining.</label>
 <p class="cap wide">After this, we call you and visit your workshop. Nothing is published without your agreement. <a href="#/privacy">Privacy</a></p>
 <button class="btn primary">Send my application</button></form>`;
FORM.apply=async(d,f)=>{
 const btn=f.querySelector('button.primary');btn.disabled=true;
 const lang={ar:'Darija / Arabic',fr:'French',en:'English'}[d.lang];
 const m={id:uid(),type:'Artisan application',name:d.name,email:d.email,whatsapp:d.whatsapp,workshop:d.workshop,craft:d.craft,area:d.area,years:d.years,lang:d.lang,
  text:`${d.craft}${d.workshop?' · '+d.workshop:''} · ${d.area}${d.years?' · '+d.years+' years':''} · speaks ${lang}\n${d.work}`,at:new Date().toISOString(),done:false};
 if(!await publicInsert('messages',{id:m.id,data:m})){btn.disabled=false;return}
 db.messages.push(m);save();go('/apply/sent');
};
PAGES.shipping=()=>{
 const c=db.content,pr=db.pricing;
 return `${head('Shipping and customs')}<div class="prose"><h2>Where we ship</h2><p>${esc(c.zonesText)}</p>
 <table class="table"><tr><th>Zone</th><th>Delivery time</th></tr>${Object.entries(ZONES).map(([k,v])=>`<tr><td>${v}</td><td>${esc(pr.eta[k])}</td></tr>`).join('')}</table>
 <h2>How the total price is built</h2><p>${esc(c.priceText)}</p><h2>Duties by region</h2>${[['EU','eu'],['UK','uk'],['United States','us'],['Canada','ca'],['Rest of world','row']].map(([n,k])=>`<p><b>${n}.</b> ${esc(pr.duties[k])}</p>`).join('')}
 <h2>Packing and breakage</h2><p>${esc(c.packing)}</p><h2>Returns</h2><p>${esc(c.returns)}</p></div>`;
};
PAGES.contact=()=>`<section class="ct-hero"><div class="ct-bg">${pic('textile-shop',SCENE['textile-shop'],'70% 55%')}</div><div class="ct-veil" aria-hidden="true"></div><i class="ct-tag">Illustrative image</i>
 <div class="ct-body"><h1>Contact</h1><p class="lead">${esc(db.content.promise)}</p>
 <p class="row">${ext(wa('Hello Yad Atlas, I have a question.'),'WhatsApp '+esc(db.content.whatsapp||WA_DEFAULT),'btn primary')}<a class="btn" href="mailto:${esc(db.content.email)}">${ic('mail')} ${esc(db.content.email)}</a><a class="btn" href="${esc(igUrl())}" target="_blank" rel="noopener">${igIc()} Instagram</a></p></div></section>
 <form class="panel form" data-form="contact">${field('name','Name','','text','required')}${field('email','Email','','email','required')}${area('text','Message','','required')}<button class="btn primary">Send message</button></form>`;
FORM.contact=async(d,f)=>{const m={id:uid(),type:'Contact',...d,at:new Date().toISOString(),done:false};if(!await publicInsert('messages',{id:m.id,data:m}))return;db.messages.push(m);save();f.reset();toast('Message saved. In the live site a person answers within 24 hours.')};
FORM.news=async(d,f)=>{if(!await publicInsert('subscribers',{email:d.email.trim().toLowerCase()},true))return;db.subscribers.push({email:d.email,at:new Date().toISOString()});save();f.reset();toast('Signed up. Thank you.')};
PAGES.faq=()=>`${head('Questions')}${pband('lantern-shop','center 40%')}<div class="prose">${db.content.faq.map(([q,a])=>`<details class="panel"><summary>${esc(q)} ${ic('expand')}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
['terms','privacy','cookies'].forEach(k=>PAGES[k]=()=>`${head(k[0].toUpperCase()+k.slice(1))}<div class="prose"><p>${esc(db.content[k])}</p></div>`);
const notFound=()=>cstate==='loading'?'<div class="thanks"><p>Loading…</p></div>':`<div class="thanks"><h1>We could not find that page.</h1><p><a class="btn primary" href="#/shop">Go to the shop</a></p></div>`;

function shell(body){
 const seg=route.split('/')[1];
 const nav=[['shop','Shop'],['artisans','Artisans'],['collections','Collections'],['story','Our story'],['contact','Contact']];
 const reqs=ses.mine.length;
 return `<a class="skip" href="#main" data-act="skip">Skip to content</a>
 <header class="top glass"><a href="#/" aria-label="Yad Atlas home">${logo(38)}</a><nav aria-label="Main">${nav.map(([k,t])=>`<a href="#/${k}" ${seg===k?'aria-current="page"':''}>${seg===k?'<span class="navpill" aria-hidden="true"></span>':''}${t}</a>`).join('')}</nav>
 <div class="tools">${canWrite?`<a class="chip dashchip" href="#/admin" title="Dashboard" aria-label="Dashboard">${ic('shield',18)}<span>Dashboard</span></a>`:''}<a class="iconbtn" href="#/search" aria-label="Search">${ic('search',24)}</a><a class="iconbtn desk" href="#/track" aria-label="My orders">${ic('box',24)}${reqs?`<b>${reqs}</b>`:''}</a><a class="iconbtn cartbtn" href="#/cart" aria-label="Cart${cartCount()?', '+cartCount()+' pieces':', empty'}">${ic('cart',24)}${cartCount()?`<b>${cartCount()}</b>`:''}</a>
 ${langPicker()}<label class="ship"><span class="sr">Ship to</span>${ic('globe')}<select data-ship aria-label="Ship to">${Object.entries(COUNTRIES).map(([k,v])=>`<option value="${k}" ${ses.country===k?'selected':''}>${innerWidth<480?k:v[0]} · ${v[2]}</option>`).join('')}</select></label></div></header>
 <main id="main" tabindex="-1">${body}</main>
 <footer><div>${logo(56)}<p>From the workshop to your door.</p><p class="cap">Secure card and PayPal payment links.<br>Shipped from Marrakech with tracking.<br><a href="${esc(igUrl())}" target="_blank" rel="noopener">Instagram · @yadatlas</a></p></div>
 <nav aria-label="Footer">${[['shop','Shop'],['artisans','Artisans'],['collections','Collections'],['story','Our story'],['for-artisans','For artisans'],['shipping','Shipping and customs'],['faq','FAQ'],['contact','Contact'],['track','Track my order']].map(([k,t])=>`<a href="#/${k}">${t}</a>`).join('')}</nav>
 <nav aria-label="Legal"><a href="#/terms">Terms</a><a href="#/privacy">Privacy</a><a href="#/cookies">Cookies</a><a href="#/admin">Dashboard</a><a href="#/artisan">Artisan app</a></nav>
 <p class="cap">© Yad Atlas, Marrakech · Demo preview: makers, pieces, prices and images are fictional.</p></footer>
 <a class="wafab" href="${wa('Hello Yad Atlas, I have a question.')}" target="_blank" rel="noopener" aria-label="Chat with Yad Atlas on WhatsApp, ${esc(db.content.whatsapp||WA_DEFAULT)}" data-track="wa">${WA_LOGO}</a>
 <nav class="tabs glass" aria-label="Tabs">${[['','Home','home'],['shop','Shop','tag'],['artisans','Artisans','user'],['search','Search','search'],['cart','Cart','cart']].map(([k,t,i])=>`<a href="#/${k}" ${seg===k?'aria-current="page"':''}>${seg===k?'<span class="tabpill" aria-hidden="true"></span>':''}${ic(i,24)}<span>${t}</span>${k==='cart'&&cartCount()?`<b class="tabdot">${cartCount()}</b>`:''}</a>`).join('')}</nav>`;
}
