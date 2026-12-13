/* Supabase connection. Fill in config.js.
   Without a Supabase URL and key, the site runs as a demo that saves only in this browser. */
const CFG=window.YA_CONFIG||{};
const SB=CFG.supabaseUrl&&CFG.supabaseAnonKey&&window.supabase
 ?window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{flowType:'pkce',persistSession:true,detectSessionInUrl:true}}):null;
const DEMO=CFG.showDemoContent!==false;
let isAdmin=false,canWrite=false,session=null,cstate=SB?'loading':'off',saving=0,dirty=false,base={},remote={catalog:[],private:[]},giveUp,queue=Promise.resolve();
const PRIVATE=['phone','payoutMethod','payoutDetails','notes','log'];
const SETS=[['products','id'],['collections','slug'],['artisans','id']];
const stable=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort()):x);
const clean=v=>typeof v==='string'?v.replace(/</g,'‹').replace(/>/g,'›').replace(/"/g,'”'):Array.isArray(v)?v.map(clean):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,clean(x)])):v;
const okSrc=s=>typeof s==='string'&&(/^img\/[a-z0-9-]+-800\.jpg$/.test(s)||s.startsWith('data:image/')||(!!SB&&s.startsWith(CFG.supabaseUrl.replace(/\/$/,'')+'/storage/v1/object/public/')));
const TABLE=p=>/^(private|payouts)\//.test(p)?'private_docs':'catalog';
if(!DEMO&&!store.get(KEY)){db.products=[];db.artisans=[]}

function catalogDocs(s){
 const m={};
 s.products.forEach(p=>m['products/'+p.id]=p);
 s.collections.forEach(c=>m['collections/'+c.slug]=c);
 s.artisans.forEach(a=>{const pub={...a};PRIVATE.forEach(k=>delete pub[k]);m['artisans/'+a.id]=pub});
 m['config/content']=s.content;m['config/pricing']=s.pricing;
 return m;
}
function adminDocs(s){
 const m={};
 s.artisans.forEach(a=>{const priv={};PRIVATE.forEach(k=>priv[k]=a[k]??'');m['private/'+a.id]=priv});
 (s.payouts||[]).forEach(p=>m['payouts/'+p.ref]=p);
 return m;
}
const docsFrom=s=>({...catalogDocs(s),...(isAdmin?adminDocs(s):{})});
const seedPaths=new Set(Object.keys({...catalogDocs(seed()),...adminDocs(seed())}));

/* Demo items live in the code; a row in Supabase overrides or deletes one. */
function merged(){
 const s=seed();
 if(!DEMO){s.products=[];s.artisans=[]}
 for(const [set,key] of SETS){
  const map=new Map(s[set].map(x=>[x[key],x]));
  for(const r of remote.catalog) if(r.path.startsWith(set+'/')){const id=r.path.slice(set.length+1);
   r.data.deleted?map.delete(id):map.set(id,{...map.get(id),...clean(r.data),[key]:id})}
  s[set]=[...map.values()];
 }
 s.products.forEach(p=>{p.photos=(p.photos||[]).filter(x=>okSrc(x.src));p.rooms=p.rooms||[];p.dims=p.dims||[];p.packed=p.packed||[]});
 s.collections.forEach(c=>{if(c.cover&&!okSrc(c.cover))delete c.cover});
 for(const r of remote.private) if(r.path.startsWith('private/')){const a=s.artisans.find(x=>x.id===r.path.slice(8));if(a&&!r.data.deleted)Object.assign(a,clean(r.data))}
 for(const r of remote.catalog) if(r.path==='config/content'||r.path==='config/pricing'){const k=r.path.slice(7);s[k]={...s[k],...clean(r.data)}}
 return migrate(s);
}

async function refresh(sess){
 session=sess;isAdmin=false;
 if(sess){const r=await SB.rpc('is_admin');isAdmin=!r.error&&r.data===true}
 canWrite=isAdmin;ses.admin=isAdmin?sess.user.email:null;saveS();
 const reqs=[SB.from('catalog').select('path,data')];
 if(isAdmin)reqs.push(SB.from('private_docs').select('path,data'),SB.from('orders').select('ref,data').order('created_at'),SB.from('messages').select('id,data').order('created_at'),SB.from('subscribers').select('email,created_at').order('created_at'));
 const res=await Promise.all(reqs),bad=res.find(r=>r.error);
 if(bad){console.error('Supabase:',bad.error);cstate='slow';clearTimeout(giveUp);return render()}
 remote={catalog:res[0].data,private:isAdmin?res[1].data:[]};
 const s=merged();
 for(const k of ['products','collections','artisans','content','pricing'])db[k]=s[k];
 if(isAdmin){
  db.orders=res[2].data.map(r=>r.data);db.messages=res[3].data.map(r=>r.data);
  db.subscribers=res[4].data.map(r=>({email:r.email,at:r.created_at}));
  db.payouts=res[1].data.filter(r=>r.path.startsWith('payouts/')).map(r=>r.data);
 }
 base={};
 for(const [p,v] of Object.entries(docsFrom(db)))base[p]=stable(v);
 if(isAdmin){db.orders.forEach(o=>base['orders/'+o.ref]=stable(o));db.messages.forEach(m=>base['messages/'+m.id]=stable(m))}
 store.set(KEY,db);cstate='ready';clearTimeout(giveUp);
 if(!dirty)render();
}

/* Sends what changed since the last load or save. Only the team (admins table) may write. */
function push(){
 if(!SB||cstate!=='ready'||!isAdmin)return;
 const cur=docsFrom(db);
 db.orders.forEach(o=>cur['orders/'+o.ref]=o);
 db.messages.forEach(m=>cur['messages/'+m.id]=m);
 const up={catalog:[],private_docs:[],orders:[],messages:[]},del={catalog:[],private_docs:[],orders:[],messages:[]},paths=[];
 const now=new Date().toISOString();
 for(const [p,v] of Object.entries(cur)){const s=stable(v);if(s===base[p])continue;base[p]=s;paths.push(p);
  const [k,...rest]=p.split('/'),id=rest.join('/');
  if(k==='orders')up.orders.push({ref:id,data:v});else if(k==='messages')up.messages.push({id,data:v});else up[TABLE(p)].push({path:p,data:v,updated_at:now})}
 for(const p of Object.keys(base))if(!(p in cur)){delete base[p];paths.push(p);
  const [k,...rest]=p.split('/'),id=rest.join('/');
  if(k==='orders'||k==='messages')del[k].push(id);
  else if(DEMO&&seedPaths.has(p))up[TABLE(p)].push({path:p,data:{deleted:true},updated_at:now});
  else del[TABLE(p)].push(p)}
 const jobs=[];
 for(const [t,rows] of Object.entries(up))if(rows.length)jobs.push(()=>SB.from(t).upsert(rows));
 for(const [t,ids] of Object.entries(del))if(ids.length)jobs.push(()=>SB.from(t).delete().in(t==='orders'?'ref':t==='messages'?'id':'path',ids));
 if(!jobs.length)return;
 saving++;cloudStatus();
 queue=queue.then(()=>Promise.all(jobs.map(j=>j()))).then(rs=>{
  saving--;const e=rs.find(r=>r.error);
  if(e){console.error('Supabase:',e.error);paths.forEach(p=>delete base[p]);cloudStatus(true);toast('Not saved online. Check your connection and press Save again.')}
  else cloudStatus();
 },e=>{saving--;console.error(e);paths.forEach(p=>delete base[p]);cloudStatus(true);toast('Not saved online. Check your connection and press Save again.')});
}
const onlineLabel=()=>SB?(saving?'Saving…':'Saved to Supabase'):'Demo mode: changes stay in this browser';
function cloudStatus(failed){const el=$('#cloudstate');if(el)el.textContent=failed?'Last change not saved':saving?'Saving…':'Saved to Supabase'}

/* Requests, messages and newsletter sign-ups from visitors go straight into Supabase. */
async function publicInsert(table,row,always){
 if(!SB||(isAdmin&&!always))return true;
 const {error}=await SB.from(table).insert(row);
 if(error&&error.code!=='23505'){console.error('Supabase:',error);toast('Could not send. Check your connection and try again.');return false}
 return true;
}

/* Photos are resized in the browser, then stored in the Supabase "photos" bucket. */
async function uploadImage(file){
 const url=URL.createObjectURL(file),img=new Image();
 await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});
 const online=SB&&isAdmin,k=Math.min(1,(online?1600:800)/Math.max(img.width,img.height)),c=document.createElement('canvas');
 c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
 if(!online)return c.toDataURL('image/jpeg',.72);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.85)),path=`${Date.now()}-${uid().toLowerCase()}.jpg`;
 const {error}=await SB.storage.from('photos').upload(path,blob,{contentType:'image/jpeg',cacheControl:'31536000'});
 if(error)throw error;
 return SB.storage.from('photos').getPublicUrl(path).data.publicUrl;
}

async function initCloud(){
 if(!SB)return;
 giveUp=setTimeout(()=>{if(cstate==='loading'){cstate='slow';render()}},10000);
 SB.auth.onAuthStateChange((ev,s)=>{
  if(ev==='SIGNED_OUT'){for(const k of ['orders','payouts','messages','subscribers','outbox'])db[k]=[];store.set(KEY,db)}
  if((ev==='SIGNED_IN'&&s?.user?.id!==session?.user?.id)||ev==='SIGNED_OUT')setTimeout(()=>refresh(s));
 });
 const {data}=await SB.auth.getSession();
 if(new URLSearchParams(location.search).get('to')==='admin'){history.replaceState(null,'',location.pathname+'#/admin');route='/admin'}
 await refresh(data.session);
}
