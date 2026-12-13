/* Public site languages: English, French, Spanish, Darija (Arabic script, right to left).
   The site is written in English; this translates what is on screen after each render.
   Texts the team adds in the dashboard stay as typed. */
const LANGS=[['en','English','EN'],['fr','Français','FR'],['es','Español','ES'],['ar','الدارجة','دارجة']];
let uiLang=(()=>{const l=ses.ui;return LANGS.some(x=>x[0]===l)?l:'en'})();
const LI=()=>({fr:0,es:1,ar:2})[uiLang];
const L3=(fr,es,ar)=>[fr,es,ar][LI()];
const Tx=s=>tr(s)??s;
const NUM=/^[€£$]?[\d.,]+$/;
const PATTERNS=[
 [/^(\d+) pieces?$/,m=>L3(`${m[1]} pièce${m[1]==1?'':'s'}`,`${m[1]} pieza${m[1]==1?'':'s'}`,`${m[1]} قطعة`)],
 [/^(\d+) makers$/,m=>L3(`${m[1]} artisans`,`${m[1]} artesanos`,`${m[1]} صنايعية`)],
 [/^(\d+) pieces available$/,m=>L3(`${m[1]} pièces disponibles`,`${m[1]} piezas disponibles`,`${m[1]} قطعة متوفرة`)],
 [/^(\d+) years of practice$/,m=>L3(`${m[1]} ans de métier`,`${m[1]} años de oficio`,`${m[1]} عام ف الحرفة`)],
 [/^(\d+)–(\d+) weeks$/,m=>L3(`${m[1]} à ${m[2]} semaines`,`${m[1]} a ${m[2]} semanas`,`${m[1]} حتى ${m[2]} سيمانات`)],
 [/^(\d+) days?$/,m=>L3(`${m[1]} jour${m[1]==1?'':'s'}`,`${m[1]} día${m[1]==1?'':'s'}`,`${m[1]} ${m[1]==1?'نهار':'أيام'}`)],
 [/^(.+) made this one\.$/,m=>L3(`C’est ${m[1]} qui a fait cette pièce.`,`Esta pieza la hizo ${m[1]}.`,`هاد القطعة من صنع ${m[1]}.`)],
 [/^More from (.+)$/,m=>L3(`Autres pièces de ${m[1]}`,`Más de ${m[1]}`,`قطع أخرى ديال ${m[1]}`)],
 [/^See (.+)’s profile$/,m=>L3(`Voir le profil de ${m[1]}`,`Ver el perfil de ${m[1]}`,`شوف البروفايل ديال ${m[1]}`)],
 [/^Reference (YA-\d+)$/,m=>L3(`Référence ${m[1]}`,`Referencia ${m[1]}`,`المرجع ${m[1]}`)],
 [/^([\d.]+ × [\d.]+ × [\d.]+) in$/,m=>L3(`${m[1]} po`,`${m[1]} pulg`,`${m[1]} إنش`)],
 [/^(.+) and (\d+) more$/,m=>L3(`${Tx(m[1])} et ${m[2]} autre${m[2]==1?'':'s'}`,`${Tx(m[1])} y ${m[2]} más`,`${Tx(m[1])} و${m[2]} أخرى`)],
 [/^Delivery to (.+)$/,m=>L3(`Livraison vers ${Tx(m[1])}`,`Envío a ${Tx(m[1])}`,`التوصيل ل${Tx(m[1])}`)],
 [/^Pay (.+) \((MAD [\d,]+)\)$/,m=>L3(`Payer ${m[1]} (${m[2]})`,`Pagar a ${m[1]} (${m[2]})`,`خلّص ${m[1]} (${m[2]})`)],
 [/^Quantity for (.+)$/,m=>L3(`Quantité pour ${m[1]}`,`Cantidad de ${m[1]}`,`الكمية ديال ${m[1]}`)],
 [/^(\d+) ((?:piece|pieces)), delivered to (.+)$/,m=>L3(`${m[1]} pièce${m[1]==1?'':'s'}, livré${m[1]==1?'':'es'} vers ${Tx(m[3])}`,`${m[1]} pieza${m[1]==1?'':'s'}, con entrega en ${Tx(m[3])}`,`${m[1]} قطعة، موصولة ل${Tx(m[3])}`)],
 [/^Cart, (\d+) pieces$/,m=>L3(`Panier, ${m[1]} pièces`,`Carrito, ${m[1]} piezas`,`الكوفا، ${m[1]} قطع`)],
 [/^Order placed\. Thank you, (.+)\.$/,m=>L3(`Commande envoyée. Merci, ${m[1]}.`,`Pedido realizado. Gracias, ${m[1]}.`,`الطلب تسجل. شكرا ${m[1]}.`)],
 [/^Delivered to (.+)\.$/,m=>L3(`Livré à ${m[1]}.`,`Entregado en ${m[1]}.`,`كيتوصل ل${m[1]}.`)],
 [/^A confirmation email is on its way to (.+)\.$/,m=>L3(`Un email de confirmation part vers ${m[1]}.`,`Un correo de confirmación va camino a ${m[1]}.`,`إيميل التأكيد غادي ل${m[1]}.`)],
 [/^Delivered in (.+)$/,m=>L3(`Livré en ${Tx(m[1])}`,`Entrega en ${Tx(m[1])}`,`كيوصل ف ${Tx(m[1])}`)],
 [/^Prices include delivery to (.+)\.$/,m=>L3(`Prix livraison comprise vers : ${Tx(m[1])}.`,`Precios con entrega incluida a ${Tx(m[1])}.`,`الأثمنة فيها التوصيل ل${Tx(m[1])}.`)],
 [/^One total price, delivered to (.+)$/,m=>L3(`Un seul prix total, livré vers : ${Tx(m[1])}`,`Un único precio total, entregado en ${Tx(m[1])}`,`ثمن واحد كامل، موصول ل${Tx(m[1])}`)],
 [/^delivered to (.+)$/,m=>L3(`livré vers : ${Tx(m[1])}`,`entregado en ${Tx(m[1])}`,`موصول ل${Tx(m[1])}`)],
 [/^How long is delivery to (.+)\?$/,m=>L3(`Quel délai de livraison vers ${Tx(m[1])} ?`,`¿Cuánto tarda el envío a ${Tx(m[1])}?`,`شحال كياخد التوصيل ل${Tx(m[1])}؟`)],
 [/^Pieces by (.+)$/,m=>L3(`Pièces de ${m[1]}`,`Piezas de ${m[1]}`,`قطع ديال ${m[1]}`)],
 [/^Portrait of (.+) in the workshop$/,m=>L3(`Portrait de ${m[1]} dans l’atelier`,`Retrato de ${m[1]} en el taller`,`صورة ${m[1]} ف الورشة`)],
 [/^(.+), view (\d+)$/,m=>L3(`${Tx(m[1])}, vue ${m[2]}`,`${Tx(m[1])}, vista ${m[2]}`,`${Tx(m[1])}، صورة ${m[2]}`)],
 [/^Placeholder illustration: (.+)$/,m=>L3(`Illustration provisoire : ${Tx(m[1])}`,`Ilustración provisional: ${Tx(m[1])}`,`رسم مؤقت: ${Tx(m[1])}`)],
 [/^No match for “(.+)”\.$/,m=>L3(`Aucun résultat pour « ${m[1]} ».`,`Sin resultados para «${m[1]}».`,`ما لقينا والو على «${m[1]}».`)],
 [/^Order (YA-\w+)$/,m=>L3(`Commande ${m[1]}`,`Pedido ${m[1]}`,`الطلب ${m[1]}`)],
 [/^Requests made in this browser: (.+)$/,m=>L3(`Demandes faites dans ce navigateur : ${m[1]}`,`Solicitudes hechas en este navegador: ${m[1]}`,`الطلبات اللي درتي ف هاد البراوزر: ${m[1]}`)],
 [/^Under ([€£$][\d,]+)$/,m=>L3(`Moins de ${m[1]}`,`Menos de ${m[1]}`,`أقل من ${m[1]}`)],
 [/^([€£$][\d,]+) to ([€£$][\d,]+)$/,m=>L3(`De ${m[1]} à ${m[2]}`,`De ${m[1]} a ${m[2]}`,`من ${m[1]} حتى ${m[2]}`)],
 [/^([€£$][\d,]+) and up$/,m=>L3(`${m[1]} et plus`,`${m[1]} o más`,`${m[1]} ولفوق`)],
 [/^Made by (.+?) at (.+?), (.+?)\. Time: (.+?)\. (.+)\.$/,m=>L3(`Fait par ${m[1]} chez ${m[2]}, ${Tx(m[3])}. Temps : ${Tx(m[4])}. ${Tx(m[5])}.`,`Hecho por ${m[1]} en ${m[2]}, ${Tx(m[3])}. Tiempo: ${Tx(m[4])}. ${Tx(m[5])}.`,`صنعها ${m[1]} ف ${m[2]}، ${Tx(m[3])}. الوقت: ${Tx(m[4])}. ${Tx(m[5])}.`)],
 [/^([A-Z][^,]+), (Tissage Ourika cooperative|Ouazzani copper)$/,m=>`${m[1]}${uiLang==='ar'?'، ':', '}${Tx(m[2])}`],
 [/^(.+), (\+[\d ]+)$/,m=>tr(m[1])==null?null:`${Tx(m[1])}، ${m[2]}`],
 [/^(.+)\.$/,m=>{const r=tr(m[1]);return r==null?null:r+(uiLang==='ar'?'.':'.')}],
];
function tr(s){
 if(uiLang==='en'||!s)return null;
 const e=I18N[s];if(e)return e[LI()];
 for(const [re,f] of PATTERNS){const m=re.exec(s);if(m){const r=f(m);if(r!=null)return r}}
 if(s.includes(' · ')||s.startsWith('· ')||s.endsWith(' ·')){
  const parts=s.split(' · ');let hit=false;
  const out=parts.map(p=>{const q=p.replace(/^· /,'').replace(/ ·$/,'');if(!q.trim()||NUM.test(q))return p;const r=tr(q.trim());if(r==null)return p;hit=true;return p.replace(q.trim(),r)});
  if(hit)return out.join(' · ');
 }
 return null;
}
const ORIG=new WeakMap();
function translateTree(root){
 if(!root)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest('script,style,.logo,.noi18n,textarea')?2:1});
 let n;
 while((n=w.nextNode())){
  let en=ORIG.get(n);if(en===undefined){en=n.nodeValue;ORIG.set(n,en)}
  const t=en.trim();
  if(uiLang==='en'||!t||!/[A-Za-z]/.test(t)){if(n.nodeValue!==en)n.nodeValue=en;continue}
  const r=tr(t);n.nodeValue=r!=null?en.replace(t,r):en;
 }
 const els=root.querySelectorAll?[root,...root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')]:[];
 for(const el of els){
  if(!el.getAttribute||el.closest('.noi18n'))continue;
  for(const a of ['placeholder','aria-label','alt','title']){
   if(!el.hasAttribute(a))continue;
   const k='data-en-'+a;let en=el.getAttribute(k);if(en===null){en=el.getAttribute(a);el.setAttribute(k,en)}
   const r=uiLang==='en'?null:tr(en.trim());el.setAttribute(a,r!=null?r:en);
  }
 }
}
const isPublic=()=>!/^\/(admin|artisan)(\/|$)/.test(route);
function applyLang(){
 const pub=isPublic(),rtl=pub&&uiLang==='ar';
 document.documentElement.lang=pub?uiLang:'en';document.documentElement.dir=rtl?'rtl':'ltr';
 if(pub){translateTree($('#root'));const t=tr(document.title.replace(/ · Yad Atlas$/,''));if(t)document.title=t+' · Yad Atlas'}
 translateTree($('#chatbox'));
}
const langPicker=()=>`<label class="lang noi18n"><span class="sr">Language</span><select data-lang aria-label="Language">${LANGS.map(([k,n,sh])=>`<option value="${k}" ${uiLang===k?'selected':''}>${innerWidth<700?sh:n}</option>`).join('')}</select></label>`;
function setLang(l){uiLang=l;ses.ui=l;saveS();render()}
