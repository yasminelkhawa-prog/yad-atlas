/* State, pricing rule, routing, shared components */
const KEY='yadatlas-demo-v1';
let mem={};
const store={get(k){try{const v=localStorage.getItem(k);return v?JSON.parse(v):mem[k]}catch(e){return mem[k]}},
 set(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast('This browser cannot save more. Changes last until you close the page.')}},
 del(k){delete mem[k];try{localStorage.removeItem(k)}catch(e){}}};
let db=migrate(store.get(KEY)||seed());
let ses=store.get(KEY+'-s')||{country:'FR',cookie:null,admin:null,artisan:null,lang:'ar',mine:[]};
{const sp0=seed().pricing,pr0=db.pricing;if(pr0){pr0.rates=pr0.rates||{};pr0.rates.ma=pr0.rates.ma||sp0.rates.ma;pr0.eta=pr0.eta||{};pr0.eta.ma=pr0.eta.ma||sp0.eta.ma;pr0.duties=pr0.duties||{};pr0.duties.ma=pr0.duties.ma||sp0.duties.ma;pr0.fx=pr0.fx||{};if(!pr0.fx.MAD)pr0.fx.MAD=1}}
{if(db.content&&!db.content.women){db.content.women=seed().content.women;store.set(KEY,db)}}
{/* new makers, pieces and collections shipped with an update are added once */
 const WANT=2;
 if((db.mAdd||0)<WANT){const s=seed();let n=0;
  s.artisans.forEach(a=>{if(!db.artisans.some(x=>x.id===a.id)){db.artisans.push(a);n++}});
  s.products.forEach(p=>{if(!db.products.some(x=>x.id===p.id)){db.products.push(p);n++}});
  s.collections.forEach(c=>{if(!db.collections.some(x=>x.slug===c.slug)){db.collections.push(c);n++}});
  db.mAdd=WANT;db.m7=1;store.set(KEY,db);
 }}
{/* orders made before the shop had a cart: one piece, the old six-step status list */
 if(!db.mOrd){db.mOrd=1;(db.orders||[]).forEach(o=>{
  o.status=[0,2,2,2,3,3][o.status]??0;
  const seen=new Set();o.events=(o.events||[]).map(e=>({s:STATUSES[[0,2,2,2,3,3][STATUSES.indexOf(e.s)]??0]||e.s,at:e.at}))
   .filter(e=>!seen.has(e.s)&&seen.add(e.s));
  if(!o.items&&o.pid)o.items=[{pid:o.pid,ref:product(o.pid)?.ref||'',title:o.title,artisan:o.artisan,qty:1,unit:o.quote.total,line:o.quote.total,cur:o.quote.cur,mad:{artisan:o.quote.mad.artisan,margin:o.quote.mad.margin,total:o.quote.mad.total}}];
 });store.set(KEY,db)}}
{const sa=seed().artisans;db.artisans.forEach(a=>{const s=sa.find(x=>x.id===a.id);if(s&&s.photo&&(a.photo===undefined||/^maker-/.test(a.photo)))a.photo=s.photo})}
{const sp=seed().products;db.products.forEach(p=>{const s=sp.find(x=>x.id===p.id);if(s&&(!p.photos||!p.photos.length))p.photos=s.photos})}
{const sc=seed().collections;db.collections.forEach(c=>{const s=sc.find(x=>x.slug===c.slug);if(s&&s.cover&&(c.cover===undefined||(/^img\//.test(c.cover)&&c.cover!==s.cover)))c.cover=s.cover})}
const save=()=>{store.set(KEY,db);push()}, saveS=()=>store.set(KEY+'-s',ses);

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(q,el=document)=>el.querySelector(q), $$=(q,el=document)=>[...el.querySelectorAll(q)];
const today=()=>new Date().toISOString().slice(0,10);
const day=d=>d?new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
const uid=()=>Math.random().toString(36).slice(2,8).toUpperCase();
const artisan=id=>db.artisans.find(a=>a.id===id);
const product=id=>db.products.find(p=>p.id===id);
const isFeatured=a=>a.featuredStart&&a.featuredEnd&&a.featuredStart<=today()&&today()<=a.featuredEnd;
const liveProducts=()=>db.products.filter(p=>p.status!=='draft'&&artisan(p.artisan)?.status==='active');
const slugify=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const crafts=()=>db.collections.filter(c=>c.kind==='craft').map(c=>c.title);
const rooms=()=>db.collections.filter(c=>c.kind==='room').map(c=>c.title);
const groups=()=>db.collections.filter(c=>c.kind!=='craft').map(c=>c.title);
const liveArtisans=()=>db.artisans.filter(a=>a.status==='active').sort((a,b)=>!!isFeatured(b)-!!isFeatured(a));
const country=()=>COUNTRIES[ses.country]||COUNTRIES.FR;

/* Pricing rule: (artisan + packing + shipping for zone and band) x (1 + margin), margin >= minimum,
   converted to the buyer's currency and rounded UP to the nearest step. */
function band(p){const [l,w,h]=p.packed;const kg=Math.max(+p.packedWeight,l*w*h/5000);const b=db.pricing.bands;return kg<=b.S?'S':kg<=b.M?'M':'L'}
function quote(p,zone=country()[1],cur=country()[2]){
 const pr=db.pricing,ship=+pr.rates[zone][band(p)],sub=+p.price+ +p.packing+ship;
 const margin=Math.max(sub*pr.margin/100,+pr.minMargin), totalMad=sub+margin, fx=+pr.fx[cur];
 const total=Math.ceil(+(totalMad/fx/pr.round).toFixed(9))*pr.round;
 const a=Math.round(p.price/fx), k=Math.round(p.packing/fx), s=Math.round(ship/fx);
 return {zone,cur,band:band(p),total,artisan:a,packing:k,shipping:s,service:total-a-k-s,
  mad:{artisan:+p.price,packing:+p.packing,shipping:ship,margin:Math.round(margin),total:Math.round(totalMad)},fx};
}
const money=(n,cur)=>new Intl.NumberFormat('en-GB',{style:'currency',currency:cur,maximumFractionDigits:0}).format(n);
const mad=n=>'MAD '+Math.round(n).toLocaleString('en-US');
const duties=()=>{const z=country()[1];return db.pricing.duties[z==='usca'?(ses.country==='US'?'us':'ca'):z]};

/* Icons and logo extracted from the Yad Atlas brand kit */
const ic=(n,s=20)=>`<svg class="ic ic-${n}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ASSETS.icons[n]}"/></svg>`;
const mark=(w,bold=1.3)=>`<svg width="${w}" viewBox="${ASSETS.logo.vb}" fill="none" stroke="#000" stroke-width="${ASSETS.logo.w*bold}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ASSETS.logo.d.map(d=>`<path d="${d}"/>`).join('')}</svg>`;
const logo=(w=40)=>`<span class="logo">${mark(w)}<span>Yad Atlas</span></span>`;

/* Photos shipped with the site, in img/ (800 px, some also 1600 px) */
const PHOTO_BIG=new Set(['souk-rugs','clay-wheel', 'cooperative-looms', 'fatima-loom', 'wool-river', 'wool-spinning', 'wool-dyeing', 'hands-loom', 'textile-shop', 'lantern-shop', 'tannery-vats', 'weaver-blue', 'hero-wide', 'lantern-seller', 'loom-wide', 'maker-ceramics', 'maker-clothing', 'maker-copper', 'maker-leather', 'maker-lighting', 'maker-rugs', 'maker-wood', 'pierced-brass', 'portrait-fatima', 'portrait-hassan', 'portrait-karim', 'portrait-naima', 'portrait-rachid', 'portrait-youssef', 'potter-zellige', 'pottery-yard', 'rug-atlas', 'rug-seller', 'souk-street', 'spinning-wool', 'step-door', 'step-pack', 'step-photo', 'straw-stall', 'tagine-seller', 'terracotta', 'wool-baskets']);
const pic=(n,alt,pos='center',eager)=>`<img src="img/${n}-800.jpg"${PHOTO_BIG.has(n)||/^prod-/.test(n)?` srcset="img/${n}-800.jpg 800w, img/${n}-1600.jpg 1600w" sizes="(max-width:900px) 100vw, 70vw"`:''} alt="${esc(alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async" style="object-position:${pos}">`;
const coverImg=src=>{const m=/^img\/([a-z0-9-]+)-800\.jpg$/.exec(src||'');return m?pic(m[1],''):`<img loading="lazy" src="${esc(src)}" alt="">`};
/* Placeholder illustrations. Replaced by real workshop photos uploaded in the admin. */
function shape(type,h){
 const c=`hsl(${h} 52% 46%)`,d=`hsl(${h} 48% 30%)`,l=`hsl(${h} 58% 70%)`;
 const S={
 rug:`<rect x="80" y="70" width="240" height="160" rx="4" fill="${c}"/><rect x="94" y="84" width="212" height="132" fill="none" stroke="${l}" stroke-width="6"/>${[140,200,260].map(x=>`<path d="M${x} 112l28 38-28 38-28-38z" fill="${l}" stroke="${d}" stroke-width="4"/>`).join('')}${Array.from({length:17},(_,i)=>`<path d="M${86+i*14} 70v-14M${86+i*14} 230v14" stroke="${d}" stroke-width="2"/>`).join('')}`,
 bag:`<path d="M135 130c0-90 130-90 130 0" fill="none" stroke="${d}" stroke-width="10"/><path d="M95 125h210l14 115q2 16-16 16H97q-18 0-16-16z" fill="${c}"/><path d="M95 125h210l-8 60q-97 34-194 0z" fill="${d}"/><rect x="187" y="178" width="26" height="30" rx="6" fill="#d8b56a"/>`,
 pouf:`<ellipse cx="200" cy="215" rx="125" ry="42" fill="${d}"/><path d="M75 155h250v60H75z" fill="${d}"/><ellipse cx="200" cy="155" rx="125" ry="48" fill="${c}"/><path d="M200 112l14 32 60 11-60 11-14 32-14-32-60-11 60-11z" fill="${l}"/>`,
 lamp:`<ellipse cx="200" cy="252" rx="70" ry="10" fill="${d}"/><path d="M186 250l6-40h16l6 40z" fill="${d}"/><path d="M200 45c-20 26-70 55-70 112 0 36 32 58 70 58s70-22 70-58c0-57-50-86-70-112z" fill="${c}"/>${[[200,110],[172,140],[228,140],[200,162],[155,170],[245,170],[178,188],[222,188]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#ffe9ad"/>`).join('')}`,
 lantern:`<path d="M200 20v40" stroke="${d}" stroke-width="4"/><path d="M160 95l40-40 40 40z" fill="${d}"/><path d="M145 95h110l-12 130h-86z" fill="${c}"/><path d="M170 110h24v100h-18zM206 110h24l-6 100h-18z" fill="#f3b64e"/><path d="M157 225h86l-43 38z" fill="${d}"/>`,
 tray:`<ellipse cx="200" cy="165" rx="140" ry="92" fill="${d}"/><ellipse cx="200" cy="158" rx="130" ry="84" fill="${c}"/><ellipse cx="200" cy="158" rx="98" ry="62" fill="none" stroke="${l}" stroke-width="3" stroke-dasharray="3 9"/><ellipse cx="200" cy="158" rx="45" ry="29" fill="none" stroke="${l}" stroke-width="5"/>`,
 box:`<path d="M105 140l95-40 95 40-95 40z" fill="${l}"/><path d="M105 140l95 40v75l-95-40z" fill="${c}"/><path d="M295 140l-95 40v75l95-40z" fill="${d}"/><path d="M140 140l60-25 60 25-60 25z" fill="none" stroke="${d}" stroke-width="3"/>`,
 bowl:`<path d="M80 140q10 105 120 105t120-105z" fill="${c}"/><ellipse cx="200" cy="140" rx="120" ry="34" fill="${d}"/><ellipse cx="200" cy="144" rx="98" ry="24" fill="${l}"/><path d="M115 180q85 30 170 0M140 212q60 18 120 0" fill="none" stroke="${d}" stroke-width="4"/>`,
 chess:`<path d="M70 210l60-80h140l60 80z" fill="${l}"/>${[0,1,2,3].map(r=>[0,1,2,3,4,5].map(i=>(i+r)%2?`<path d="M${130-r*15+i*(140+r*30)/6} ${130+r*20}h${(140+r*30)/6}l2.500 20h-${(170+r*30)/6}z" fill="${c}"/>`:'').join('')).join('')}<path d="M70 210h260v24H70z" fill="${d}"/>${[[150,125],[205,118],[255,135]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="${d}"/><path d="M${x-13} ${y+38}l8-30h10l8 30z" fill="${d}"/>`).join('')}`,
 jellaba:`<path d="M170 50q30-26 60 0l52 30 36 100-30 12-28-70 18 148H122l18-148-28 70-30-12 36-100z" fill="${c}"/><path d="M170 50q30 40 60 0" fill="${d}"/><path d="M200 82v186" stroke="${l}" stroke-width="7"/>${[100,120,140,160].map(y=>`<circle cx="200" cy="${y}" r="4" fill="${d}"/>`).join('')}`};
 return S[type]||S.box;
}
function art(p,view=0){
 const bg=['#F4F7FA','#F6F1EA','#EFE7DC','#F4F7FA'][view];
 const s=shape(p.type,p.hue);
 let inner=s;
 if(view===1) inner=`<g transform="translate(-200 -150) scale(2)">${s}</g>`;
 if(view===2) inner=`<path d="M40 300V90a60 60 0 01120 0v210z" fill="#fff" opacity=".75"/><path d="M0 232h400v68H0z" fill="#c9a074"/><g transform="translate(70 40) scale(.72)">${s}</g>`;
 if(view===3) inner=`<g transform="translate(40 10) scale(.82)">${s}</g><path d="M60 268h180" stroke="#2E323A" stroke-width="2"/><path d="M60 260v16M240 260v16" stroke="#2E323A" stroke-width="2"/><text x="150" y="290" text-anchor="middle" font-size="13" fill="#2E323A">30 cm scale</text>`;
 return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder illustration: ${esc(p.title)}"><rect width="400" height="300" fill="${bg}"/>${inner}</svg>`;
}
function photo(p,i=0){
 const ph=p.photos[i];
 if(ph){const m=/^img\/([a-z0-9-]+)-800\.jpg$/.exec(ph.src);return `<div class="ph">${m?pic(m[1],`${p.title}, view ${i+1}`):`<img loading="lazy" src="${esc(ph.src)}" alt="${esc(p.title)}, view ${i+1}">`}${ph.real?'':'<i>Placeholder</i>'}</div>`}
 return `<div class="ph">${art(p,i)}<i>Placeholder</i></div>`;
}
function maker(a,wide=false){
 if(/^portrait-[a-z-]+$/.test(a.photo||''))return `<div class="ph">${pic(a.photo,`Portrait of ${a.name} in the workshop`,'center 30%')}<i>${a.photo==='portrait-fatima'||a.photo==='portrait-khadija'?'Illustrative photo':'AI portrait'}</i></div>`;
 if(a.photo&&!/^[a-z-]+$/.test(a.photo))return `<div class="ph"><img loading="lazy" src="${esc(a.photo)}" alt="${esc(a.workshop||a.name)}"></div>`;
 const type={Rugs:'rug','Leather goods':'bag','Lanterns & lighting':'lantern','Copper & brass':'tray','Thuya wood':'bowl',Jellabas:'jellaba','Ceramic crafts':'bowl'}[a.craft];
 const h={Rugs:12,'Leather goods':25,'Lanterns & lighting':43,'Copper & brass':18,'Thuya wood':28,Jellabas:212,'Ceramic crafts':200}[a.craft];
 const s=shape(type,h??26);
 const scene=wide?`<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice"><rect width="800" height="300" fill="#F1E8DC"/><path d="M60 300V100a75 75 0 01150 0v200z" fill="#fff"/><path d="M0 240h800v60H0z" fill="#c9a074"/><g transform="translate(250 30) scale(.8)">${s}</g><g transform="translate(520 100) scale(.55)">${s}</g></svg>`
  :`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="#F1E8DC"/><path d="M40 300V100a70 70 0 01140 0v200z" fill="#fff"/><g transform="translate(60 25) scale(.8)">${s}</g><path d="M0 250h400v50H0z" fill="#c9a074"/></svg>`;
 return `<div class="ph" role="img" aria-label="Placeholder workshop image for ${esc(a.workshop)}">${scene}<i>Placeholder</i></div>`;
}
const HERO=()=>`<svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder illustration of a Marrakech workshop"><rect width="1200" height="520" fill="#F3E9DD"/>
<path d="M700 420V180a130 130 0 01260 0v240z" fill="#fff"/><path d="M830 50v370M700 220h260" stroke="#e5d6c2" stroke-width="8"/><path d="M700 420l-230 100h330z" fill="#fbf4e6"/>
<g transform="translate(990 70) scale(.75)">${shape('rug',10)}</g><g transform="translate(560 190) scale(.85)">${shape('lamp',42)}</g><g transform="translate(850 255) scale(.7)">${shape('bowl',24)}</g><g transform="translate(1000 270) scale(.65)">${shape('tray',18)}</g>
<path d="M0 420h1200v100H0z" fill="#c9a074"/><path d="M0 420h1200v12H0z" fill="#b58a5d"/></svg>`;

function card(p){
 const a=artisan(p.artisan),q=quote(p);
 const state=p.status==='live'&&p.stock>0?'':p.status==='reserved'?'Reserved':'Sold';
 const ph=photo(p),bg=/<img /.test(ph)?ph.replace(/<i>.*?<\/i>/,'').replace(/ loading="lazy"/,' loading="lazy" aria-hidden="true"').replace(/alt="[^"]*"/,'alt=""'):'';
 const n=Math.min(3,(p.photos||[]).length||1);
 return `<article class="card pc"><div class="pcbg">${bg}</div><a class="pclink" href="#/products/${p.slug}"><span class="sr">${esc(p.title)}</span></a>${ph}<div class="cbody"><div class="pcdots">${Array.from({length:n},(_,i)=>`<b${i?'':' class="on"'}></b>`).join('')}</div>
 <div class="pctop"><h3>${esc(p.title)}</h3><span class="pcprice">${money(q.total,q.cur)}</span></div>
 <p class="pcnote">${esc(p.note||a.name)}</p>
 <p class="pctags"><span>${state?state:p.stock===1?'One of a kind':'Available'}</span><span>${esc(p.craft)}</span>${isFeatured(a)?'<span>Featured maker</span>':''}</p>
 ${state?`<span class="pcbtn off">${state}</span>`:buyBtns(p)}</div></article>`;
}
function makerCard(a){
 return `<a class="card mk" href="#/artisans/${a.slug}">${maker(a)}<div class="cbody"><h3>${esc(a.name)}</h3><p class="cap">${esc(a.workshop)} · ${esc(a.craft)}</p><p class="cap">${ic('pin')} ${esc(a.area)}</p><p class="quote">“${esc(a.quote)}”</p><p class="cap">Demo maker${isFeatured(a)?' · <span class="badge">Featured maker</span>':''}</p></div></a>`;
}
const WA_DEFAULT='+212 718 697 630';
const WA_LOGO='<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
const IG_DEFAULT='https://www.instagram.com/yadatlas';
const igUrl=()=>{const u=String(db.content.instagram||IG_DEFAULT);return /^https:\/\/(www\.)?instagram\.com\//.test(u)?u:IG_DEFAULT};
const igIc=(s=20)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></svg>`;
const wa=(text,num=db.content.whatsapp||WA_DEFAULT)=>`https://wa.me/${String(num).replace(/\D/g,'')}?text=${encodeURIComponent(text)}`;
const ext=(href,label,cls='btn')=>`<a class="${cls}" href="${href}" target="_blank" rel="noopener">${ic('chat')} ${label}</a>`;
function track(type,pid){if(ses.cookie!=='yes')return;db.events.push({type,pid,at:Date.now()});if(db.events.length>2000)db.events.shift();save()}
const field=(name,label,value='',type='text',extra='')=>`<label><span>${label}</span><input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const area=(name,label,value='',extra='')=>`<label class="wide"><span>${label}</span><textarea name="${name}" rows="3" ${extra}>${esc(value)}</textarea></label>`;
const select=(name,label,opts,value,extra='')=>`<label><span>${label}</span><select name="${name}" ${extra}>${opts.map(o=>{const [v,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(t)}</option>`}).join('')}</select></label>`;

/* Team password: only the hash is stored, never the password itself. */
async function hashPass(s){
 const t=new TextEncoder().encode('yadatlas:'+s);
 try{const h=await crypto.subtle.digest('SHA-256',t);return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}
 catch(e){let a=0x811c9dc5,b=0x01000193;for(const x of t){a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2166136261)>>>0}
  return 'f'+a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0')}
}

let toastT;
function toast(m){const t=$('#toast');if(!t)return;t.textContent=(typeof tr==='function'&&tr(m))||m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3500)}
function copy(text){const done=()=>toast('Copied');const fb=()=>{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();try{document.execCommand('copy');done()}catch(e){toast('Select the text and copy it by hand')}t.remove()};navigator.clipboard?navigator.clipboard.writeText(text).then(done,fb):fb()}

/* Router */
const ACT={},FORM={};
let route='/';
const readHash=()=>{let h='';try{h=location.hash.slice(1)}catch(e){}return h.startsWith('/')?h:'/'};
function go(path,keep){
 const same=path===route;route=path;try{if(location.hash.slice(1)!==path)location.hash=path}catch(e){}
 if(keep||same){render();if(!keep)scrollTo(0,0);return}
 glide(()=>{render();scrollTo(0,0)});
}
/* Page change: a quick crossfade; the menu pill and the tapped product photo slide into place. */
let tapAt=null;
function glide(update){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduce){update();return}
 const [x,y]=tapAt&&Date.now()-tapAt[2]<1500?tapAt:[innerWidth/2,innerHeight*.4];tapAt=null;
 const r=document.documentElement.style;r.setProperty('--vx',x+'px');r.setProperty('--vy',y+'px');
 if(!document.startViewTransition){update();const m=$('#main');if(m){m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter')}return}
 const t=document.startViewTransition(update);
 t.ready.catch(()=>{});
 t.finished.catch(()=>{});
}
