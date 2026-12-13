/* Admin panel. Demo sign-in: a real build uses an emailed magic link and row-level security. */
let adminSent='',ordF='all',draftPhotos=null,draftKey='';
const tbl=(h,rows,empty='Nothing yet.')=>rows.length?`<div class="scrollx"><table class="table"><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.join('')}</table></div>`:`<p class="empty">${empty}</p>`;
const nums=s=>String(s).split(/[x×,\s]+/).filter(Boolean).map(Number);

PAGES.admin=(sec='',id)=>{
 if(cstate==='loading') return `<div class="thanks">${logo(72)}<p>Loading your catalogue…</p></div>`;
 if(cstate==='slow') return `<div class="thanks">${logo(72)}<p>Your online catalogue cannot be reached yet. Check your connection; this page updates by itself. Nothing can be edited until then.</p><p><a href="#/">Back to the site</a></p></div>`;
 if(SB?!isAdmin:!ses.admin) return loginPage();
 const tabs=[['','Dashboard'],['products','Products'],['collections','Collections'],['artisans','Artisans'],['pricing','Pricing'],['orders','Orders'],['content','Content'],['messages','Messages'],['analytics','Analytics']];
 const view={'':dash,artisans:id?editArtisan:listArtisans,products:id?editProduct:listProducts,collections:id?editCollection:listCollections,pricing:pricingPage,orders:id?orderPage:listOrders,content:contentPage,messages:messagesPage,analytics:analyticsPage}[sec]||dash;
 return `<header class="atop"><a href="#/">${logo(36)}</a><span class="cap">Dashboard · <span id="cloudstate" role="status">${onlineLabel()}</span></span><span class="row"><a href="#/">View site</a><button class="link" data-act="adminOut">Sign out</button></span></header>
 <p class="demo" role="note">${ic('info')} Internal dashboard — not part of the public site and never shown to clients. Kept here for the professor’s review of the project.</p>
 <nav class="anav" aria-label="Admin">${tabs.map(([k,t])=>`<a class="chip ${sec===k?'on':''}" href="#/admin/${k}">${t}</a>`).join('')}</nav><main id="main" class="admin">${view(id)}</main>`;
};
function loginPage(){
 if(SB&&session)return `<div class="thanks">${logo(72)}<h1>Not on the team list</h1><p>You are signed in as <b>${esc(session.user.email)}</b>, but this email is not in the <code>admins</code> table in Supabase.</p><p><button class="btn" data-act="adminOut">Sign out</button> <a class="btn" href="#/">Back to the site</a></p></div>`;
 return `<div class="thanks">${logo(72)}<h1>Team sign-in</h1><form class="panel form one" data-form="adminLogin">${field('email','Email',adminSent||'','email','required autocomplete="email"')}${field('password','Password','','password','autocomplete="current-password"')}<div class="row"><button class="btn primary">Sign in</button><button class="btn" type="button" data-act="adminOtp">Email me a sign-in link</button></div></form>
 ${adminSent?(SB?`<p class="note" role="status">Check your inbox at <b>${esc(adminSent)}</b> and open the link on this computer.</p>`:`<p class="note">Demo mode (no Supabase in config.js): no email is sent. <button class="link" data-act="adminIn">Open the sign-in link</button></p>`):''}<p><a href="#/">Back to the site</a></p></div>`;
}
FORM.adminLogin=async d=>{
 const email=d.email.trim(),password=d.password||'';
 if(!password)return ACT.adminOtp();
 if(SB){
  const {data,error}=await SB.auth.signInWithPassword({email,password});
  if(error){console.error(error);return toast(error.message||'Wrong email or password.')}
  adminSent='';
  if(data?.session)await refresh(data.session);
  return;
 }
 ses.admin=email;adminSent='';saveS();go('/admin');
};
ACT.adminOtp=async()=>{
 const f=$('[data-form="adminLogin"]'),email=f?.elements.email?.value.trim()||'';
 if(!email){f?.elements.email?.reportValidity();return}
 if(SB){const {error}=await SB.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname+'?to=admin'}});
  if(error){console.error(error);return toast(error.message||'Could not send the link. Try again in a minute.')}}
 adminSent=email;go('/admin',true);
};
ACT.adminIn=()=>{ses.admin=adminSent;adminSent='';saveS();go('/admin')};
ACT.adminOut=async()=>{if(SB)await SB.auth.signOut();ses.admin=null;adminSent='';saveS();go('/admin')};

function dash(){
 const live=db.orders.filter(o=>!o.cancelled);
 const owed=live.filter(o=>o.payment==='paid').reduce((s,o)=>s+Math.max(0,o.quote.mad.artisan-db.payouts.filter(p=>p.ref===o.ref).reduce((n,p)=>n+ +p.amount,0)),0);
 const rev=live.filter(o=>o.payment==='paid'&&o.paidAt?.slice(0,7)===today().slice(0,7)).reduce((s,o)=>s+o.quote.mad.margin,0);
 const low=db.products.filter(p=>p.status==='sold'||p.stock<=0||(p.stock===1&&p.status==='reserved'));
 const soon=db.artisans.filter(a=>isFeatured(a)&&(new Date(a.featuredEnd)-new Date(today()))/864e5<=30);
 return `<div class="panel"><h2>Add to your shop</h2><p class="row"><a class="btn primary" href="#/admin/products/new">${ic('plus')} New product</a><a class="btn" href="#/admin/collections/new">${ic('plus')} New collection</a><a class="btn" href="#/admin/artisans/new">${ic('plus')} New artisan</a></p></div><div class="stats">${[['New orders',live.filter(o=>o.status===0).length],['Artisan applications',db.messages.filter(m=>m.type==='Artisan application'&&!m.done).length],['Owed to artisans',mad(owed)],['Margin this month',mad(rev)],['Sold or reserved',low.length]].map(([t,v])=>`<div class="panel"><p class="cap">${t}</p><p class="big">${v}</p></div>`).join('')}</div>
 <div class="two"><div class="panel"><h3>Orders by status</h3>${tbl(['Status','Orders'],[...STATUSES.map((s,i)=>`<tr><td>${s}</td><td>${live.filter(o=>o.status===i).length}</td></tr>`),`<tr><td>Cancelled</td><td>${db.orders.filter(o=>o.cancelled).length}</td></tr>`])}<p><a class="btn" href="#/admin/orders">Open orders</a></p></div>
 <div class="panel"><h3>Featured placements ending within 30 days</h3>${tbl(['Artisan','Ends'],soon.map(a=>`<tr><td><a href="#/admin/artisans/${a.id}">${esc(a.name)}</a></td><td>${day(a.featuredEnd)}</td></tr>`),'None.')}<h3>Low stock and sold pieces</h3>${tbl(['Piece','Status'],low.map(p=>`<tr><td><a href="#/admin/products/${p.id}">${esc(p.title)}</a></td><td>${p.status}</td></tr>`),'None.')}</div></div>
 <p><button class="link" data-act="reset">Clear test orders and messages</button></p>`;
}
const twice=(el,msg)=>{if(el.dataset.sure)return true;el.dataset.sure=1;el.textContent=msg;return false};
ACT.reset=el=>{if(!twice(el,'Press again to erase orders, messages and analytics'))return;for(const k of ['orders','payouts','messages','outbox','events'])db[k]=[];ses.mine=[];saveS();save();toast('Cleared. Your catalogue is unchanged.');go('/admin')};

function listArtisans(){
 return `<div class="bar"><h1>Artisans</h1><a class="btn primary" href="#/admin/artisans/new">${ic('plus')} New artisan</a></div>${tbl(['Name','Craft','Status','Branding','Featured until'],db.artisans.map(a=>`<tr><td><a href="#/admin/artisans/${a.id}">${esc(a.name)}</a></td><td>${a.craft}</td><td>${a.status}</td><td>${a.branding==='branded'?'Branded profile':'None'}</td><td>${isFeatured(a)?day(a.featuredEnd):'—'}</td></tr>`))}`;
}
function editArtisan(id){
 const a=artisan(id)||{craft:crafts()[0],status:'active',branding:'none',lang:'ar',payoutMethod:'Cash at the workshop',appAccess:false};
 if(draftKey!=='a'+id){draftKey='a'+id;draftCover=/^portrait-[a-z-]+$/.test(a.photo||'')?`img/${a.photo}-800.jpg`:/^[a-z-]+$/.test(a.photo||'')?'':(a.photo||'')}
 return `<h1>${id==='new'?'New artisan':esc(a.name)}</h1><form class="panel form" data-form="artisan" data-id="${id}">
 ${field('name','Name',a.name,'text','required')}${field('workshop','Workshop name',a.workshop,'text','required')}${select('craft','Craft',crafts(),a.craft)}${field('area','Neighbourhood or village',a.area,'text','required')}${field('years','Years of practice',a.years,'number','min="0"')}
 ${field('phone','WhatsApp number',a.phone,'tel','required')}${select('lang','Language note',[['ar','Darija / Arabic'],['fr','French'],['en','English']],a.lang)}
 ${area('quote','Short quote (real, used with permission)',a.quote)}${area('story','Story in their own words',a.story)}${area('longStory','Longer story (branded profiles)',a.longStory)}${area('process','How it is made',a.process)}
 ${select('status','Status',['active','paused'],a.status)}${select('branding','Branding package',[['none','None'],['branded','Branded profile']],a.branding)}
 ${field('featuredStart','Featured from',a.featuredStart,'date')}${field('featuredEnd','Featured until',a.featuredEnd,'date')}
 ${select('payoutMethod','Payout method',['Cash at the workshop','Bank transfer','Mobile money'],a.payoutMethod)}${field('payoutDetails','Payout details (no full account numbers in this demo)',a.payoutDetails)}
 <fieldset class="wide"><legend>Workshop photo for the profile and carousel (show a face only with the maker’s permission)</legend><div id="cover">${coverBox()}</div><label class="btn">${ic('camera')} Choose a photo<input type="file" accept="image/*" data-cover class="sr"></label></fieldset>
 ${area('notes','Internal notes',a.notes)}${area('log','WhatsApp conversation log',a.log)}
 <label class="check wide"><input type="checkbox" name="appAccess" ${a.appAccess?'checked':''}> Artisan app access</label>
 <div class="row wide"><button class="btn primary">Save</button>${id!=='new'&&a.appAccess?ext(wa(`Yad Atlas: ${a.name}, open the site and press “Artisan app” to see your pieces and payments.`,a.phone||''),'Send login link on WhatsApp'):''}</div></form>`;
}
FORM.artisan=(d,f)=>{
 if(uploading)return toast('Wait for the photo to finish uploading');
 {const m=/^img\/([a-z-]+)-800\.jpg$/.exec(draftCover);d.photo=m?m[1]:draftCover}draftKey='';
 d.years=+d.years||0;d.appAccess=!!d.appAccess;
 let a=artisan(f.dataset.id);
 if(a)Object.assign(a,d);else db.artisans.push({id:'a'+uid(),slug:slugify(d.name)+'-'+uid().toLowerCase(),...d});
 save();toast('Artisan saved');go('/admin/artisans');
};

function listProducts(){
 return `<div class="bar"><h1>Products</h1><a class="btn primary" href="#/admin/products/new">${ic('plus')} New product</a></div>${tbl(['Piece','Artisan','Artisan price','Total to '+country()[0],'Stock','Status'],db.products.map(p=>`<tr><td><a href="#/admin/products/${p.id}">${esc(p.title)}</a><br><span class="cap">${p.ref}${p.photos.some(x=>x.real)?'':' · placeholder images'}</span></td><td>${esc(artisan(p.artisan)?.name||'—')}</td><td>${mad(p.price)}</td><td>${money(quote(p).total,country()[2])}</td><td>${p.stock}</td><td>${p.status}</td></tr>`))}`;
}
const zonePreview=p=>Object.entries(ZONES).map(([z,n])=>{const cur=z==='ma'?'MAD':z==='uk'?'GBP':z==='eu'?'EUR':'USD',q=quote(p,z,cur);return `<tr><td>${n}</td><td>${mad(p.price)}</td><td>${mad(q.mad.shipping)} (${q.band})</td><td>${mad(q.mad.margin)}</td><td><b>${money(q.total,cur)}</b></td></tr>`}).join('');
const previewHead=['Zone','Artisan price','Shipping','Margin','Total shown to buyer'];
const photoList=()=>draftPhotos.map((x,i)=>`<li draggable="true" data-i="${i}"><img src="${x.src}" alt="Photo ${i+1}"><label class="check"><input type="checkbox" data-real="${i}" ${x.real?'checked':''}> Real photo of this piece</label><span class="row"><button type="button" class="chip" data-act="mv" data-i="${i}" data-d="-1" aria-label="Move earlier">←</button><button type="button" class="chip" data-act="mv" data-i="${i}" data-d="1" aria-label="Move later">→</button><button type="button" class="chip" data-act="rmp" data-i="${i}">Remove</button></span></li>`).join('');
function editProduct(id){
 if(!product(id)&&!db.artisans.length)return `<h1>New product</h1><div class="panel"><p>Add an artisan first. Every piece needs a maker.</p><a class="btn primary" href="#/admin/artisans/new">New artisan</a></div>`;
 const p=product(id)||{artisan:db.artisans[0].id,type:'box',dims:[],packed:[],rooms:[],photos:[],stock:1,status:'live',hue:26,price:'',packing:40,weight:'',packedWeight:''};
 if(draftKey!==id){draftKey=id;draftPhotos=p.photos.map(x=>({...x}))}
 return `<h1>${id==='new'?'New product':esc(p.title)}</h1><form class="panel form" data-form="product" data-id="${id}">
 <fieldset class="wide"><legend>Photos (the first is the main photo; drag to reorder)</legend><ul class="photos">${photoList()}</ul><label class="btn">${ic('camera')} Add photos<input type="file" accept="image/*" multiple data-upload class="sr"></label></fieldset>
 ${field('title','Title',p.title,'text','required')}${select('artisan','Artisan (sets the craft)',db.artisans.map(a=>[a.id,a.name+' · '+a.craft]),p.artisan)}
 ${field('price','Artisan price, MAD',p.price,'number','min="0" required')}${field('stock','Stock (1 = one of a kind)',p.stock,'number','min="0" required')}
 ${field('materials','Materials',p.materials,'text','required')}${field('dims','Size, cm (L × W × H)',p.dims.join(' × '),'text','required placeholder="30 × 20 × 10"')}
 ${field('weight','Weight, kg',p.weight,'number','step="0.1" min="0" required')}${select('status','Status',[['live','Live (visible)'],['draft','Draft (hidden)'],['reserved','Reserved'],['sold','Sold']],p.status)}
 ${area('note','Short story: how it was made',p.note)}
 <fieldset class="wide"><legend>Collections (the craft collection is automatic)</legend>${groups().map(r=>`<label class="check"><input type="checkbox" name="room:${esc(r)}" ${p.rooms.includes(r)?'checked':''}> ${esc(r)}</label>`).join('')}</fieldset>
 <details class="wide"><summary>Packing, care and other details ${ic('expand')}</summary><div class="form">
 ${field('packing','Packing cost, MAD',p.packing,'number','min="0"')}${field('packed','Packed size, cm (empty = worked out)',p.packed.join(' × '))}${field('packedWeight','Packed weight, kg (empty = worked out)',p.packedWeight,'number','step="0.1" min="0"')}
 ${field('colours','Colours',p.colours)}${field('care','Care',p.care)}${field('hours','Time to make',p.hours)}${field('tags','Tags',p.tags)}${select('type','Drawing shown until there are photos',['rug','bag','pouf','lamp','lantern','tray','box','bowl','chess','jellaba'],p.type)}</div></details>
 <div class="row wide"><button class="btn primary">Save product</button>${id!=='new'?'<button type="button" class="link" data-act="delProduct">Delete product</button>':''}</div></form>
 ${id!=='new'?`<h3>Artisan price → total shown to buyer</h3>${tbl(previewHead,[zonePreview(p)])}`:''}`;
}
ACT.delProduct=el=>{
 const id=el.closest('form').dataset.id;
 if(db.orders.some(o=>orderItems(o).some(i=>i.pid===id)))return toast('This piece has orders. Set it to Draft to hide it.');
 if(!twice(el,'Press again to delete for good'))return;
 db.products=db.products.filter(p=>p.id!==id);draftKey='';dirty=false;save();toast('Product deleted');go('/admin/products');
};

let draftCover='';
const coverBox=()=>draftCover?`<div class="coverbox"><img src="${esc(draftCover)}" alt="Cover photo"><button type="button" class="chip" data-act="rmCover">Remove cover</button></div>`:'';
function listCollections(){
 const kind={craft:'Craft',room:'Room',custom:'Selection'};
 return `<div class="bar"><h1>Collections</h1><a class="btn primary" href="#/admin/collections/new">${ic('plus')} New collection</a></div>${tbl(['Name','Type','Pieces'],db.collections.map(c=>`<tr><td><a href="#/admin/collections/${c.slug}">${esc(c.title)}</a></td><td>${kind[c.kind]}</td><td>${db.products.filter(p=>c.kind==='craft'?p.craft===c.title:p.rooms.includes(c.title)).length}</td></tr>`))}`;
}
function editCollection(id){
 const c=db.collections.find(x=>x.slug===id)||{kind:'custom',title:'',line:''};
 if(id!=='new'&&!c.slug)return '<p>Collection not found.</p>';
 if(draftKey!=='c'+id){draftKey='c'+id;draftCover=c.cover||''}
 return `<h1>${id==='new'?'New collection':esc(c.title)}</h1><form class="panel form" data-form="collection" data-id="${esc(id)}">
 ${field('title','Name',c.title,'text','required maxlength="50"')}
 ${id==='new'?select('kind','Type',[['custom','Selection (for example, Ramadan gifts)'],['room','Room'],['craft','Craft (artisans can choose it)']],c.kind):''}
 ${area('line','One line shown at the top of the page',c.line)}
 <fieldset class="wide"><legend>Cover photo (optional)</legend><div id="cover">${coverBox()}</div><label class="btn">${ic('camera')} Choose a photo<input type="file" accept="image/*" data-cover class="sr"></label></fieldset>
 ${c.kind==='craft'&&id!=='new'?'<p class="cap wide">Pieces join a craft collection through their artisan’s craft.</p>':`<fieldset class="wide"><legend>Pieces in this collection (not used for a craft)</legend>${db.products.map(p=>`<label class="check"><input type="checkbox" name="piece:${p.id}" ${p.rooms.includes(c.title)?'checked':''}> ${esc(p.title)}</label>`).join('')}</fieldset>`}
 <div class="row wide"><button class="btn primary">Save collection</button>${id!=='new'?'<button type="button" class="link" data-act="delCollection">Delete collection</button>':''}</div></form>`;
}
ACT.rmCover=()=>{draftCover='';dirty=true;$('#cover').innerHTML=''};
FORM.collection=(d,f)=>{
 if(uploading)return toast('Wait for the photo to finish uploading');
 const id=f.dataset.id,title=d.title.trim();let c=db.collections.find(x=>x.slug===id);
 if(!title)return toast('Give the collection a name');
 if(db.collections.some(x=>x!==c&&x.title.toLowerCase()===title.toLowerCase()))return toast('A collection with this name already exists');
 if(!c){let slug=slugify(title)||'c-'+uid().toLowerCase();if(db.collections.some(x=>x.slug===slug))slug+='-'+uid().toLowerCase();c={slug,kind:d.kind,title,line:''};db.collections.push(c)}
 const old=c.title;
 if(c.kind==='craft'){db.products.forEach(p=>{if(p.craft===old)p.craft=title});db.artisans.forEach(a=>{if(a.craft===old)a.craft=title})}
 else db.products.forEach(p=>{const on=!!d['piece:'+p.id],rest=p.rooms.filter(r=>r!==old&&r!==title);const next=on?[...rest,title]:rest;if(stable([...next].sort())!==stable([...p.rooms].sort()))p.rooms=next});
 c.title=title;c.line=d.line;c.cover=draftCover||'';
 draftKey='';dirty=false;save();toast('Collection saved');go('/admin/collections');
};
ACT.delCollection=el=>{
 const c=db.collections.find(x=>x.slug===el.closest('form').dataset.id);
 if(c.kind==='craft'&&(db.products.some(p=>p.craft===c.title)||db.artisans.some(a=>a.craft===c.title)))return toast('Artisans or pieces still use this craft. Move them first.');
 if(!twice(el,'Press again to delete (the pieces stay)'))return;
 db.products.forEach(p=>{if(p.rooms.includes(c.title))p.rooms=p.rooms.filter(r=>r!==c.title)});
 db.collections=db.collections.filter(x=>x!==c);draftKey='';dirty=false;save();toast('Collection deleted');go('/admin/collections');
};
ACT.mv=el=>{const i=+el.dataset.i,j=i+ +el.dataset.d;if(j<0||j>=draftPhotos.length)return;[draftPhotos[i],draftPhotos[j]]=[draftPhotos[j],draftPhotos[i]];$('.photos').innerHTML=photoList()};
ACT.rmp=el=>{draftPhotos.splice(+el.dataset.i,1);$('.photos').innerHTML=photoList()};
let uploading=0;
async function addPhotos(files){
 const key=draftKey,list=draftPhotos;
 for(const file of [...files]){
  uploading++;toast('Uploading photo…');
  try{const src=await uploadImage(file);if(draftKey===key){list.push({src,real:false,date:today()});const el=$('.photos');if(el)el.innerHTML=photoList();toast('Photo added. Press Save.')}}
  catch(e){toast('That photo could not be added. Try a JPEG or PNG.')}
  uploading--;
 }
}
async function addCover(file){
 if(!file)return;const key=draftKey;uploading++;toast('Uploading photo…');
 try{const src=await uploadImage(file);if(draftKey===key){draftCover=src;$('#cover').innerHTML=coverBox();toast('Photo added. Press Save.')}}
 catch(e){toast('That photo could not be added. Try a JPEG or PNG.')}
 uploading--;
}
FORM.product=(d,f)=>{
 if(uploading)return toast('Wait for the photos to finish uploading');
 const dims=nums(d.dims),packed=d.packed.trim()?nums(d.packed):dims.map(n=>n+10);
 if(dims.length!==3||packed.length!==3||[...dims,...packed].some(isNaN))return toast('Enter the size as three numbers, for example 30 × 20 × 10');
 const rs=groups().filter(r=>d['room:'+r]);Object.keys(d).filter(k=>k.startsWith('room:')).forEach(k=>delete d[k]);
 let p=product(f.dataset.id);
 const data={...d,dims,packed,rooms:rs,price:+d.price,packing:+d.packing||0,stock:+d.stock,weight:+d.weight,packedWeight:+d.packedWeight||Math.round((+d.weight*1.2+.3)*10)/10,craft:artisan(d.artisan).craft,photos:draftPhotos};
 if(p)Object.assign(p,data);else db.products.push({id:'p'+uid(),ref:'YA-'+uid(),slug:(slugify(d.title)||'piece')+'-'+uid().toLowerCase(),hue:26,created:today(),...data});
 draftKey='';dirty=false;save();toast('Product saved');go('/admin/products');
};

let pvId='p7';
function pricingPage(){
 const pr=db.pricing,p=product(pvId)||db.products[0];
 return `<h1>Pricing settings</h1><form class="panel form" data-form="pricing">
 ${field('margin','Margin, %',pr.margin,'number','min="0" step="0.5" required')}${field('minMargin','Minimum margin, MAD',pr.minMargin,'number','min="0" required')}${field('round','Round up to the nearest',pr.round,'number','min="1" required')}
 <fieldset class="wide"><legend>Shipping cost, MAD, by zone and band</legend><div class="scrollx"><table class="table"><tr><th>Zone</th><th>Small</th><th>Medium</th><th>Large</th><th>Delivery time</th></tr>${Object.entries(ZONES).map(([z,n])=>`<tr><td>${n}</td>${['S','M','L'].map(b=>`<td><input aria-label="${n} ${b}" type="number" min="0" name="rate.${z}.${b}" value="${pr.rates[z][b]}"></td>`).join('')}<td><input aria-label="${n} delivery time" name="eta.${z}" value="${esc(pr.eta[z])}"></td></tr>`).join('')}</table></div></fieldset>
 ${field('band.S','Small up to, kg',pr.bands.S,'number','step="0.1"')}${field('band.M','Medium up to, kg',pr.bands.M,'number','step="0.1"')}<p class="cap wide">The band uses the higher of packed weight and volumetric weight (L × W × H ÷ 5000).</p>
 ${['EUR','GBP','USD'].map(c=>field('fx.'+c,`MAD for 1 ${c} (demo rate)`,pr.fx[c],'number','step="0.01" min="0.01" required')).join('')}
 ${[['eu','EU'],['uk','UK'],['us','US'],['ca','Canada'],['row','Rest of world']].map(([k,n])=>area('duty.'+k,'Duties text: '+n,pr.duties[k])).join('')}
 <button class="btn primary">Save pricing</button></form>
 <h3>Preview: artisan price → total shown to buyer</h3>${select('pv','Piece',db.products.map(x=>[x.id,x.title]),p.id,'data-pv')}<div id="pv">${tbl(previewHead,[zonePreview(p)])}</div><p class="cap">Orders already placed keep the price saved on them.</p>`;
}
FORM.pricing=d=>{const pr=db.pricing;
 for(const [k,v] of Object.entries(d)){const [a,b,c]=k.split('.');
  if(a==='rate')pr.rates[b][c]=+v;else if(a==='eta')pr.eta[b]=v;else if(a==='band')pr.bands[b]=+v;else if(a==='fx')pr.fx[b]=+v;else if(a==='duty')pr.duties[b]=v;else pr[a]=+v}
 save();toast('Pricing saved');go('/admin/pricing',true)};

/* The orders page is behind the team password when one is set in Content. */
const PASS_HOURS=8;
const ordersLocked=()=>!!db.content.teamPass&&!(ses.ordersOk&&Date.now()-ses.ordersOk<PASS_HOURS*36e5);
let passBad=false;
function passPage(){
 return `<h1>Orders</h1><div class="panel one"><p>${ic('lock')} This page shows buyers' names, addresses and phone numbers. Enter the team password to open it.</p>
 <form class="form one" data-form="ordersPass"><label><span>Team password</span><input name="pass" type="password" required autocomplete="current-password" autofocus></label>
 ${passBad?'<p class="err show" role="alert">That password is not right. Try again.</p>':''}<button class="btn primary">Open orders</button></form>
 <p class="cap">The password is set in Content. It keeps the page shut on a shared screen; what really protects the data is who is signed in.</p></div>`;
}
FORM.ordersPass=async d=>{
 const h=await hashPass(d.pass);
 if(h!==db.content.teamPass){passBad=true;return go(route,true)}
 passBad=false;ses.ordersOk=Date.now();saveS();go(route,true);
};
ACT.lockOrders=()=>{ses.ordersOk=0;saveS();toast('Orders locked');go('/admin/orders')};

const ORD_STATES=[...STATUSES.map((s,i)=>[i,s]),['x','Cancelled']];
const ordState=o=>o.cancelled?'Cancelled':STATUSES[o.status];
function listOrders(){
 if(ordersLocked())return passPage();
 const l=db.orders.filter(o=>ordF==='all'||(ordF==='cancelled'?o.cancelled:!o.cancelled&&o.status===+ordF)).reverse();
 const counts=ORD_STATES.map(([v,t])=>[v,t,db.orders.filter(o=>v==='x'?o.cancelled:!o.cancelled&&o.status===v).length]);
 return `<div class="bar"><h1>Orders</h1><span class="row">${select('of','Filter',[['all','All ('+db.orders.length+')'],...counts.map(([v,t,n])=>[v,`${t} (${n})`])],ordF,'data-of')}${db.content.teamPass?'<button class="btn" data-act="lockOrders">'+ic('lock')+' Lock</button>':''}</span></div>
 ${db.content.teamPass?'':'<p class="warn">'+ic('info',18)+' No team password is set. Anyone who opens the dashboard can read buyers’ addresses. Set one in <a href="#/admin/content">Content</a>.</p>'}
 ${tbl(['Reference','Date','Buyer','Contact','Pieces','Total','Status'],l.map(o=>`<tr><td><a href="#/admin/orders/${o.ref}">${o.ref}</a></td><td>${day(o.at)}</td><td>${esc(o.buyer.name)}<br><small class="cap">${esc(COUNTRIES[o.buyer.country]?.[0]||o.buyer.country||'')}</small></td>
  <td><small>${esc(o.buyer.phone||o.buyer.whatsapp||'')}<br>${esc(o.buyer.email)}</small></td>
  <td>${esc(o.title)}</td><td>${money(o.quote.total,o.quote.cur)}</td><td><span class="pill s${o.cancelled?'x':o.status}">${ordState(o)}</span></td></tr>`),
  'No orders yet. Place one on the public site and it appears here.')}`;
}
function artisanMsg(o,aid){
 const a=artisan(aid||o.artisan);if(!a)return '';
 const its=orderItems(o).filter(i=>i.artisan===a.id),price=mad(its.reduce((s,i)=>s+i.mad.artisan,0));
 const s=o.cancelled?4:o.status;
 const M={ar:['طلب جديد على قطعتك. انتظر تأكيدنا.','تواصلنا مع الزبون.','الزبون دفع. القطعة تباعت.','القطعة في الطريق.','الطلب تلغى.'],
  fr:['Une demande pour votre pièce. Attendez notre confirmation.','Nous avons contacté le client.','Le client a payé. La pièce est vendue.','La pièce est partie.','La commande est annulée.'],
  en:['Someone ordered your piece. Wait for us to confirm.','We have contacted the buyer.','The buyer paid. The piece is sold.','The piece is on its way.','The order is cancelled.']}[a.lang]||[];
 return `Yad Atlas\n${a.name.split(" ")[0]}\n${M[s]}\n${its.map(i=>i.ref).join(', ')} · ${price}`;
}
function orderPage(ref){
 if(ordersLocked())return passPage();
 const o=db.orders.find(x=>x.ref===ref); if(!o)return '<p>Order not found.</p>';
 const q=o.quote,b=o.buyer,items=orderItems(o),cn=COUNTRIES[b.country]?.[0]||b.country;
 const ids=[...new Set(items.map(i=>i.artisan))].map(id=>artisan(id)).filter(Boolean);
 const how={phone:'a phone call',whatsapp:'WhatsApp',email:'email'}[b.contact]||'WhatsApp';
 return `<div class="bar"><h1>${o.ref} <span class="pill s${o.cancelled?'x':o.status}">${ordState(o)}</span></h1><a class="btn" href="#/admin/orders">All orders</a></div>
 <div class="two"><div class="panel"><h3>Buyer</h3><p><b>${esc(b.name)}</b><br>${esc(b.address)}<br>${esc(b.city)}${b.postcode?' '+esc(b.postcode):''}<br>${esc(cn)}</p>
  <p class="row"><a class="btn" href="mailto:${esc(b.email)}?subject=${encodeURIComponent('Yad Atlas order '+o.ref)}">${ic('mail')} ${esc(b.email)}</a>
  ${b.phone?`<a class="btn" href="tel:${esc(String(b.phone).replace(/[^+\d]/g,''))}">${ic('chat')} ${esc(b.phone)}</a>${ext(wa(`Hello ${b.name}, this is Yad Atlas about your order ${o.ref}.`,b.phone),'WhatsApp')}`:''}</p>
  <p class="cap">Placed ${day(o.at)} · prefers ${how}</p>${b.notes?`<p><b>Note from the buyer:</b> ${esc(b.notes)}</p>`:''}</div>
 <div class="panel"><h3>${items.length} ${items.length===1?'piece':'pieces'}</h3>
  <table class="table"><tr><th>Piece</th><th>Qty</th><th>${q.cur}</th><th>MAD to the maker</th></tr>
  ${items.map(i=>`<tr><td><a href="#/admin/products/${i.pid}">${esc(i.title)}</a><br><small class="cap">${esc(i.ref)} · ${esc(artisan(i.artisan)?.name||'')}</small></td><td>${i.qty}</td><td>${money(i.line,i.cur)}</td><td>${mad(i.mad.artisan)}</td></tr>`).join('')}
  <tr><td><b>Total</b></td><td></td><td><b>${money(q.total,q.cur)}</b></td><td><b>${mad(q.mad.artisan)}</b></td></tr></table>
  <p class="cap">Delivery ${money(q.shipping,q.cur)} is inside the total. Margin ${mad(q.mad.margin)}. Prices were saved when the order was placed.</p></div></div>
 <div class="panel">${o.cancelled?'<p><b>Cancelled</b></p>':timeline(STATUSES,o.status,STATUSES.map(s=>(o.events||[]).find(e=>e.s===s)?.at))}
 <form class="form" data-form="order" data-ref="${ref}">${select('status','Status',ORD_STATES,o.cancelled?'x':o.status)}
 ${field('payLink','Payment link (card or PayPal)',o.payLink,'url','placeholder="https://"')}${select('payment','Payment',[['unpaid','Not received'],['paid','Received']],o.payment)}
 ${field('carrier','Carrier',o.carrier)}${field('tracking','Tracking number',o.tracking)}
 ${ids.map(a=>{const po=db.payouts.find(x=>x.ref===ref&&x.artisan===a.id),owed=items.filter(i=>i.artisan===a.id).reduce((s,i)=>s+i.mad.artisan,0);
   return `<fieldset class="wide"><legend>Pay ${esc(a.name)} (${mad(owed)})</legend>${field('po-'+a.id+'-amount','Amount, MAD',po?.amount??'','number','min="0" placeholder="'+owed+'"')}${field('po-'+a.id+'-date','Payout date',po?.date??'','date')}${select('po-'+a.id+'-method','Method',['Cash at the workshop','Bank transfer','Mobile money'],po?.method??a.payoutMethod)}</fieldset>`}).join('')}
 <label class="check wide"><input type="checkbox" name="notify" checked> Write the buyer an email when the status changes</label><button class="btn primary">Save order</button></form></div>
 ${ids.map(a=>{const msg=artisanMsg(o,a.id);return `<div class="panel"><h3>WhatsApp message for ${esc(a.name)}</h3><p dir="auto" class="msg">${esc(msg)}</p><p class="row"><button class="btn" data-act="copyMsg" data-ref="${ref}" data-a="${a.id}">Copy</button>${ext(wa(msg,a.phone||''),'Open in WhatsApp')}</p></div>`}).join('')}
 <div class="panel"><h3>Emails for this buyer</h3><p class="cap">${SB&&(window.YA_CONFIG||{}).orderMail?'Order confirmations are sent by the order-mail function. Status emails below are not sent automatically: open each one in your email app.':'Not sent automatically: open each one in your email app.'}</p>
 ${db.outbox.filter(m=>m.to===b.email).map(m=>`<p><b>${esc(m.subject)}</b><br>${esc(m.body).replace(/\n/g,'<br>')}<br><a href="mailto:${encodeURIComponent(m.to)}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}">Open in email</a></p>`).join('')||'<p class="cap">None.</p>'}</div>`;
}
ACT.copyMsg=el=>copy(artisanMsg(db.orders.find(o=>o.ref===el.dataset.ref),el.dataset.a));
FORM.order=(d,f)=>{
 const o=db.orders.find(x=>x.ref===f.dataset.ref),items=orderItems(o),now=new Date().toISOString();
 const cancel=d.status==='x',st=cancel?o.status:+d.status;
 const SHIPPED=STATUSES.indexOf('Shipped'),PAID=STATUSES.indexOf('Paid');
 if(!cancel&&st===SHIPPED&&!d.tracking.trim())return toast('Add the tracking number before marking it shipped');
 if(!cancel&&st>=PAID)d.payment='paid';
 const taken=o.taken;
 o.payLink=d.payLink;o.carrier=d.carrier;o.tracking=d.tracking;o.payment=d.payment;
 if(o.payment==='paid'&&!o.paidAt)o.paidAt=now;
 /* stock moves once: taken when paid, returned if cancelled */
 if(!taken&&!cancel&&o.payment==='paid'){o.taken=true;items.forEach(i=>{const p=product(i.pid);if(!p)return;p.stock=Math.max(0,p.stock-i.qty);if(!p.stock)p.status='sold'})}
 if(taken&&cancel){o.taken=false;items.forEach(i=>{const p=product(i.pid);if(!p)return;p.stock+=i.qty;if(p.status==='sold')p.status='live'})}
 const changed=cancel!==o.cancelled||st!==o.status;
 o.cancelled=cancel;o.status=st;
 if(changed){const name=cancel?'Cancelled':STATUSES[st];
  if(!cancel)o.events=o.events.filter(e=>STATUSES.indexOf(e.s)<st&&e.s!=='Cancelled');
  o.events.push({s:name,at:now});
  if(d.notify)mail(o.buyer.email,`Your Yad Atlas order ${o.ref}: ${name.toLowerCase()}`,
   `Hello ${o.buyer.name},\n\nYour order ${o.ref} (${o.title}) is now: ${name}.${st===SHIPPED&&!cancel?`\n\n${o.carrier} tracking number: ${o.tracking}`:''}${name==='Contacted'?'\n\nWe have written to you about payment. Nothing has been charged yet.':''}\n\nFollow it any time with your email and this reference.\n\nYad Atlas, Marrakech`)}
 db.payouts=db.payouts.filter(x=>x.ref!==o.ref);
 [...new Set(items.map(i=>i.artisan))].forEach(aid=>{
  const owed=items.filter(i=>i.artisan===aid).reduce((s,i)=>s+i.mad.artisan,0);
  const amount=+d['po-'+aid+'-amount']||(!cancel&&st>=PAID&&d['po-'+aid+'-date']?owed:0);
  if(amount)db.payouts.push({ref:o.ref,artisan:aid,amount,date:d['po-'+aid+'-date']||today(),method:d['po-'+aid+'-method']});
 });
 save();toast('Order saved');go(route,true);
};

const listEdit=(rows)=>rows.map(r=>r.join(' | ')).join('\n');
const listParse=s=>s.split('\n').filter(x=>x.includes('|')).map(x=>{const [a,...b]=x.split('|');return [a.trim(),b.join('|').trim()]});
function contentPage(){
 const c=db.content;
 return `<h1>Content</h1><form class="panel form" data-form="content">
 ${field('heroTitle','Home headline',c.heroTitle)}${area('heroLine','Home line',c.heroLine)}${c.how.map((s,i)=>field('how'+i,'How it works, step '+(i+1),s[1])).join('')}
 ${field('trust','Trust band',c.trust)}${area('teaser','Our story teaser',c.teaser)}
 ${field('bestMin','Bestseller: minimum paid orders',c.bestMin,'number','min="1"')}${field('bestCount','Bestsellers shown',c.bestCount,'number','min="1" max="12"')}
 ${area('story','Our story (one “Heading | text” per line)',listEdit(c.story),'rows="6"')}${area('faq','FAQ (one “Question | answer” per line)',listEdit(c.faq),'rows="7"')}
 <fieldset class="wide"><legend>“Women’s hands” story section (Our story page)</legend>
 ${field('womenTitle','Headline',c.women.title)}${area('womenP1','Paragraph 1',c.women.p1)}${area('womenP2','Paragraph 2',c.women.p2)}${area('womenP3','Paragraph 3',c.women.p3)}${area('womenQuote','Pull-quote',c.women.quote,'rows="2"')}
 ${area('womenCards','Three commitment cards (one “Title | text” per line)',listEdit(c.women.cards),'rows="4"')}</fieldset>
 ${area('forArtisans','For artisans (one line each)',c.forArtisans.join('\n'))}
 ${area('zonesText','Zones text',c.zonesText)}${area('priceText','How the price is built',c.priceText)}${area('packing','Packing and breakage policy',c.packing)}${area('returns','Returns policy',c.returns)}
 ${area('terms','Terms',c.terms)}${area('privacy','Privacy',c.privacy)}${area('cookies','Cookies',c.cookies)}
 ${field('promise','Response promise',c.promise)}${field('whatsapp','Yad Atlas WhatsApp number',c.whatsapp,'tel','placeholder="+212…"')}${field('instagram','Instagram link',c.instagram||IG_DEFAULT,'url','placeholder="https://www.instagram.com/…"')}${field('email','Contact email',c.email,'email')}
 <fieldset class="wide"><legend>Team password for the Orders page</legend>
 ${field('teamPass',c.teamPass?'Change the password (leave empty to keep it)':'Set a password','','password','autocomplete="new-password" minlength="6"')}
 <p class="cap">${c.teamPass?'A password is set. Everyone on the team uses the same one.':'No password yet. Without one, anyone who opens the dashboard can read buyers’ addresses.'}${c.teamPass?' <button class="link" type="button" data-act="clearPass">Remove it</button>':''}</p></fieldset>
 <label class="check wide"><input type="checkbox" name="payNow" ${c.payNow?'checked':''}> Show the placeholder “Pay now” step on order tracking</label><button class="btn primary">Save content</button></form>
`;
}
FORM.content=async d=>{const c=db.content;
 c.how.forEach((s,i)=>{s[1]=d['how'+i];delete d['how'+i]});
 d.story=listParse(d.story);d.faq=listParse(d.faq);d.forArtisans=d.forArtisans.split('\n').filter(x=>x.trim());
 c.women.title=d.womenTitle;c.women.p1=d.womenP1;c.women.p2=d.womenP2;c.women.p3=d.womenP3;c.women.quote=d.womenQuote;c.women.cards=listParse(d.womenCards);
 for(const k of ['womenTitle','womenP1','womenP2','womenP3','womenQuote','womenCards'])delete d[k];
 const pass=(d.teamPass||'').trim();delete d.teamPass;
 if(pass){if(pass.length<6)return toast('Use at least six characters');d.teamPass=await hashPass(pass);ses.ordersOk=Date.now();saveS()}
 d.payNow=!!d.payNow;d.bestMin=+d.bestMin||1;d.bestCount=+d.bestCount||4;Object.assign(c,d);save();toast(pass?'Content and team password saved':'Content saved')};
ACT.clearPass=el=>{if(!twice(el,'Press again to remove the password'))return;db.content.teamPass='';ses.ordersOk=0;saveS();save();toast('Password removed');go(route,true)};
function messagesPage(){
 return `<h1>Messages, requests and artisan applications</h1>${[...db.messages].reverse().map(m=>`<article class="panel"><p class="cap">${m.type} · ${day(m.at)} · ${m.done?'Answered':'Open'}</p><h3>${esc(m.name)}</h3><p class="msg">${esc(m.text)}</p><p class="row">${m.whatsapp?ext(wa(`Salam ${m.name}, this is Yad Atlas about your application.`,m.whatsapp),esc(m.whatsapp)):''}${m.email?`<a class="btn" href="mailto:${esc(m.email)}">${ic('mail')} ${esc(m.email)}</a>`:''}<button class="btn" data-act="doneMsg" data-id="${m.id}">${m.done?'Reopen':'Mark answered'}</button></p></article>`).join('')||'<p class="empty">No messages yet.</p>'}
 <p class="cap">${db.subscribers.length} newsletter sign-up(s).</p>`;
}
ACT.doneMsg=el=>{const m=db.messages.find(x=>x.id===el.dataset.id);m.done=!m.done;save();go(route,true)};
function analyticsPage(){
 const n=(t,pid)=>db.events.filter(e=>e.type===t&&(!pid||e.pid===pid)).length;
 const views=n('view'),orders=db.orders.filter(o=>o.payment==='paid'&&!o.cancelled).length;
 return `<h1>Analytics</h1><div class="stats">${[['Product page views',views],['“Buy now” clicks',n('buynow')],['“Add to cart” clicks',n('cart')],['WhatsApp clicks',n('wa')],['Orders',db.orders.length],['Paid orders',orders],['Conversion (paid orders ÷ views)',views?(orders/views*100).toFixed(1)+'%':'—']].map(([t,v])=>`<div class="panel"><p class="cap">${t}</p><p class="big">${v}</p></div>`).join('')}</div>
 ${tbl(['Piece','Views','Request clicks','WhatsApp clicks'],db.products.filter(p=>db.events.some(e=>e.pid===p.id)).map(p=>`<tr><td>${esc(p.title)}</td><td>${n('view',p.id)}</td><td>${n('request',p.id)}</td><td>${n('wa',p.id)}</td></tr>`),'No activity recorded yet.')}<p class="cap">Counted only from real activity in this browser, after the visitor accepts.</p>`;
}
