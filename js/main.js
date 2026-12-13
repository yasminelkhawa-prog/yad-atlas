const TITLES={'':'From the workshop to your door',shop:'Shop',cart:'Your cart',checkout:'Checkout',confirmation:'Order placed',artisans:'Artisans',collections:'Collections',story:'Our story',contact:'Contact',faq:'Questions',shipping:'Shipping and customs',track:'Track my order',search:'Search','for-artisans':'For artisans',admin:'Admin',artisan:'Artisan app'};
function render(){
 const [,sec='',a,b]=route.split('/');
 const page=PAGES[sec]; const root=$('#root');
 if(sec!=='products')lastViewed='';
 dirty=false;
 if(sec!=='admin'||(a!=='products'&&a!=='collections'&&a!=='artisans'))draftKey='';
 let html;
 if(sec==='admin') html=page(a,b);
 else if(sec==='artisan') html=page();
 else html=shell(page?page(a):notFound());
 root.innerHTML=html;
 const p=sec==='products'&&db.products.find(x=>x.slug===a),m=sec==='artisans'&&db.artisans.find(x=>x.slug===a);
 document.title=(p?p.title:m?m.name:TITLES[sec]||'Yad Atlas')+' · Yad Atlas';
 $('meta[name=description]').content=p?`${p.title}, ${p.materials}. One total price delivered.`:db.content.heroLine;
 $('meta[property="og:title"]').content=document.title;
 $('#ld').textContent=p?JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.title,sku:p.ref,material:p.materials,offers:{'@type':'Offer',price:quote(p).total,priceCurrency:quote(p).cur,availability:p.status==='live'&&p.stock>0?'https://schema.org/InStock':'https://schema.org/SoldOut'}}):'';
 if(typeof chatRoute==='function')chatRoute();
 if(typeof reveal==='function')reveal();
 if(typeof pdBar==='function')pdBar();
 if(typeof setFlow==='function')setFlow(flowIdx);
 if(typeof applyLang==='function')applyLang(); {const v=document.querySelector('video.h2vid');if(v&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause()}}
}
document.addEventListener('click',e=>{
 const tr=e.target.closest('[data-track]'); if(tr)track(tr.dataset.track,tr.dataset.pid);
 const act=e.target.closest('[data-act]');
 if(act){if(act.tagName==='A'||act.tagName==='BUTTON')e.preventDefault();if(act.dataset.act==='skip')return $('#main').focus();return ACT[act.dataset.act](act)}
 const a=e.target.closest('a[href^="#/"]');
 if(a&&!a.target){e.preventDefault();go(a.getAttribute('href').slice(1))}
});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();FORM[f.dataset.form](Object.fromEntries(new FormData(f)),f)});
document.addEventListener('change',e=>{const el=e.target;if(el.closest('[data-form]'))dirty=true;
 if(el.matches('[data-ship]')){ses.country=el.value;saveS();
  const f=el.closest('form');
  if(f&&f.dataset.form==='checkout'){coSave(f);render()}
  else if(f){const d=Object.fromEntries(new FormData(f));render();const nf=$(`[data-form=${f.dataset.form}]`);if(nf)for(const [k,v] of Object.entries(d))if(nf.elements[k])nf.elements[k].value=v}
  else{F.price='';render()}}
 else if(el.dataset.filter){F[el.dataset.filter]=el.value;render()}
 else if(el.matches('[data-upload]')){addPhotos(el.files);el.value=''}
 else if(el.matches('[data-cover]')){addCover(el.files[0]);el.value=''}
 else if(el.dataset.real!==undefined){draftPhotos[+el.dataset.real].real=el.checked}
 else if(el.matches('[data-lang]')){setLang(el.value)}
 else if(el.matches('[data-pv]')){pvId=el.value;$('#pv').innerHTML=tbl(previewHead,[zonePreview(product(pvId))])}
 else if(el.matches('[data-of]')){ordF=el.value;render()}
 else if(el.matches('[data-notify]')){ses.notify=el.checked;saveS();toast('Demo: push messages need the live app.')}
});
document.addEventListener('input',e=>{if(e.target.closest('[data-form]'))dirty=true;if(e.target.id==='q'){Q=e.target.value;$('#results').innerHTML=results()}});
let drag=null;
document.addEventListener('dragstart',e=>{const li=e.target.closest?.('.photos li');if(li){drag=+li.dataset.i;e.dataTransfer.setData('text/plain',drag)}});
document.addEventListener('dragover',e=>{if(drag!==null&&e.target.closest('.photos li'))e.preventDefault()});
document.addEventListener('drop',e=>{const li=e.target.closest('.photos li');if(li&&drag!==null){e.preventDefault();const [x]=draftPhotos.splice(drag,1);draftPhotos.splice(+li.dataset.i,0,x);$('.photos').innerHTML=photoList()}drag=null});
addEventListener('hashchange',()=>{const h=readHash();if(location.hash.startsWith('#/')&&h!==route){route=h;glide(()=>{render();scrollTo(0,0)})}});
document.addEventListener('pointerdown',e=>{
 tapAt=[e.clientX,e.clientY,Date.now()];
 const card=e.target.closest('.card'),lnk=card&&(card.matches('a')?card:$('a[href^="#/products/"]',card));
 $$('.vt-piece,.vt-from').forEach(el=>el.style.viewTransitionName='none');
 if(lnk&&!e.target.closest('.buy')&&lnk.getAttribute('href').startsWith('#/products/')){const ph=$('.ph',card);if(ph){ph.classList.add('vt-from');ph.style.viewTransitionName='piece'}}
},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter')tapAt=null},true);

let narrow=innerWidth<480,narrow7=innerWidth<700;addEventListener('resize',()=>{const a=innerWidth<480,b=innerWidth<700;if(a!==narrow||b!==narrow7){narrow=a;narrow7=b;const el=document.activeElement;if(!el||!/INPUT|TEXTAREA|SELECT/.test(el.tagName))render()}});
route=readHash();render();chatInit();initCloud();
