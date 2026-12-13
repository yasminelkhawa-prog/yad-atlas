const PROCESS={a1:[['fatima-loom','A weaver knotting a diamond rug on an upright loom','Knot'],['wool-river','Women washing raw wool in an Atlas mountain stream','Wash'],['wool-spinning','Two women carding and spinning wool in a courtyard','Card and spin'],['wool-dyeing','Dyeing skeins of wool in a copper pot over a fire','Dye']]};
const PROCESS_A8=[['weave-start','Hands starting the base of a basket from split palm','Start the base'],['weave-strands','Hands weaving the wall of a basket, close up','Weave the wall'],['women-coop','Women weaving baskets and rugs together in a colourful room','Finish together'],['basket-cart','Straw baskets stacked on a wheelbarrow against a pink wall','Out of the workshop']];
PROCESS.a8=PROCESS_A8;
const STEP_TEXT={'Start the base':'Split palm is wound into a tight coil, the centre the whole basket grows from.','Weave the wall':'Strand by strand, the wall rises and the pattern is counted in the head, never drawn.','Finish together':'The rim is bound, the handles stitched on, and the dyed straw is added in the courtyard.','Out of the workshop':'The finished baskets leave for the souk, or for us to photograph and pack.',Wash:'Raw fleece is washed in the river and dried in the sun.','Card and spin':'The clean wool is carded, then spun into yarn on a drop spindle.',Dye:'Part of the yarn is dyed with madder, indigo and saffron.',Knot:'Row by row, the yarn is knotted on an upright loom.'};
/* Demo seed. Tables mirror the suggested data model. Every maker and piece here is fictional. */
const STATUSES=['New','Contacted','Paid','Shipped'];  /* plus Cancelled, kept as a flag on the order */
const CRAFTS=['Rugs','Basketry','Lanterns & lighting','Leather goods','Copper & brass','Thuya wood','Ceramic crafts','Jellabas'];
const ROOMS=['Gifts'];
/* Earlier names, renamed in saved data on load */
const LEGACY_CRAFT={Lighting:'Lanterns & lighting',Leather:'Leather goods','Metal and brass':'Copper & brass',Wood:'Thuya wood',Ceramics:'Ceramic crafts',Clothing:'Jellabas'};
const LEGACY_SLUGS=['lighting','leather','metal-and-brass','wood','ceramics','clothing','living-room','bedroom','kitchen-and-table'];
function migrate(s){
 s.artisans.forEach(a=>{if(LEGACY_CRAFT[a.craft])a.craft=LEGACY_CRAFT[a.craft]});
 s.products.forEach(p=>{if(LEGACY_CRAFT[p.craft])p.craft=LEGACY_CRAFT[p.craft]});
 s.collections=s.collections.filter(c=>!LEGACY_SLUGS.includes(c.slug));
 const g=s.collections.find(c=>c.slug==='gifts');if(g&&g.kind==='room')g.kind='custom';
 return s;
}
const COUNTRIES={
 MA:['Morocco','ma','MAD'],FR:['France','eu','EUR'],DE:['Germany','eu','EUR'],ES:['Spain','eu','EUR'],IT:['Italy','eu','EUR'],NL:['Netherlands','eu','EUR'],BE:['Belgium','eu','EUR'],
 GB:['United Kingdom','uk','GBP'],US:['United States','usca','USD'],CA:['Canada','usca','USD'],
 CH:['Switzerland','row','EUR'],AE:['United Arab Emirates','row','USD'],AU:['Australia','row','USD']};
const ZONES={ma:'Morocco',eu:'EU',uk:'UK',usca:'US and Canada',row:'Rest of world'};

const COVERS=Object.fromEntries(Object.entries({Rugs:'rug-atlas','Lanterns & lighting':'maker-lighting','Leather goods':'maker-leather','Copper & brass':'maker-copper','Thuya wood':'maker-wood','Ceramic crafts':'clay-wheel',Basketry:'basket-cart',Jellabas:'maker-clothing',Gifts:'baskets'}).map(([k,v])=>[k,`img/${v}-800.jpg`]));
function seed(){
 const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const A=(id,name,workshop,craft,area,years,quote,story,process,lang,phone,x={})=>({id,slug:slug(name),name,workshop,craft,area,years,quote,story,process,lang,phone,status:'active',branding:'none',featuredStart:'',featuredEnd:'',payoutMethod:'Cash at the workshop',payoutDetails:'',notes:'',log:'',appAccess:true,longStory:'',...x});
 const artisans=[
  A('a1','Fatima Aït Lahcen','Tissage Ourika cooperative','Rugs','Ourika valley, Atlas mountains',18,'I learned the knots sitting next to my mother.','I weave with the women of our cooperative. We wash the wool, spin it and dye part of it. A large rug stays on the loom for several weeks, and two or three of us work on it together.','Wool is washed and spun, then knotted row by row on an upright loom.','ar','+212 600 000 001',{branding:'branded',featuredStart:'2026-12-01',featuredEnd:'2027-01-05',longStory:'Our cooperative meets in a room above the village bakery. The youngest weaver starts with the border. When a rug comes off the loom we shake it, wash it and dry it on the roof.'}),
  A('a2','Youssef Benali','Atelier Benali','Leather goods','Medina, Marrakech',12,'A good stitch is one you do not have to think about.','I cut and stitch bags in a small workshop near the tanners. I choose each skin myself and check how it folds before I cut.','Vegetable-tanned leather is cut by hand, punched and saddle-stitched.','fr','+212 600 000 002'),
  A('a3','Rachid El Amrani','Dar Nour','Lanterns & lighting','Medina, Marrakech',22,'The lamp is finished only when I see its shadow.','I pierce brass lamps one hole at a time. I draw the pattern on paper first, then follow it with a punch.','A brass sheet is shaped, pierced with a hammer and punch, then soldered.','ar','+212 600 000 003',{featuredStart:'2026-11-15',featuredEnd:'2027-03-15'}),
  A('a4','Hassan Ouazzani','Ouazzani copper','Copper & brass','Sidi Ghanem, Marrakech',27,'You can hear when the hammer is right.','I hammer copper and brass trays. My father did the same work, and I still use two of his hammers.','The disc is heated, hammered from the centre outwards, then polished.','ar','+212 600 000 004'),
  A('a5','Karim Aznag','Thuya Aznag','Thuya wood','Essaouira region',15,'The root tells you what it wants to be.','I carve thuya root and finish it with oil. I buy wood from sellers who collect old roots.','The wood dries for months before it is turned, carved and oiled.','fr','+212 600 000 005'),
  A('a6','Naima Cherkaoui','Maison Cherkaoui','Jellabas','Daoudiate, Marrakech',20,'I measure twice and listen once.','I sew jellabas and finish the front with braid made by hand. I can adjust the length before it is sent.','Fabric is cut, sewn and finished with hand-made braid and knot buttons.','fr','+212 600 000 006'),
  A('a7','Zahra Oulhaj','Atelier Oulhaj','Rugs','Taznakht, Anti-Atlas',31,'Every rug begins as a quiet talk with the wool.','I weave at home on a wooden loom, in the room where the wool is kept. I choose the colours from my baskets of dyed yarn and I knot each border by hand.','Dyed wool is knotted row by row on a wooden loom, then combed and trimmed.','ar','+212 600 000 007'),
  A('a8','Khadija Amzil','Coopérative Doum Tazarine','Basketry','Chichaoua, Marrakech-Safi',24,'The basket tells you when the coil is too tight.','I work with doum palm and rattan. We cut and dry the palm, split it by hand, and dye part of it. I coil the base first, then the wall grows between my fingers without a drawing.','Palm is split and dried, coiled into a base, then stitched row by row and bound at the rim.','ar','+212 600 000 008')];

const PORTRAITS={a1:'portrait-fatima',a2:'portrait-youssef',a3:'portrait-rachid',a4:'portrait-hassan',a5:'portrait-karim',a6:'portrait-naima',a7:'portrait-zahra',a8:'portrait-khadija'};
 artisans.forEach(a=>a.photo=PORTRAITS[a.id]);
 const P=(id,a,title,type,materials,dims,weight,packed,pw,price,packing,rooms,hours,note,colours,care,hue,unique=true)=>{
  const ar=artisans.find(x=>x.id===a);
  return {id,ref:'YA-'+(100+ +id.slice(1)),slug:slug(title),artisan:a,title,type,craft:ar.craft,materials,dims,weight,packed,packedWeight:pw,price,packing,rooms,hours,note,colours,care,hue,stock:unique?1:4,status:'live',tags:'',photos:[],created:'2026-11-'+String(10+ +id.slice(1)).padStart(2,'0')};};
 const L='Living room',B='Bedroom',K='Kitchen and table',G='Gifts';
 const products=[
  P('p1','a1','Ivory diamond wool rug','rug','Sheep wool, cotton warp',[230,160,2],11,[165,35,35],13,5000,150,[L,B],'About 5 weeks, three weavers','Hand-knotted, with a diamond border','Ivory, charcoal brown','Shake and air it. Spot clean with cold water.',28),
  P('p2','a1','Red Atlas flatweave','rug','Wool and cotton',[200,120,1],5,[125,30,30],6.5,2600,120,[L],'About 3 weeks','Flat woven, so it can be used on both sides','Madder red, cream','Vacuum gently. No machine washing.',8),
  P('p3','a1','Small striped bedside rug','rug','Wool',[120,70,1],2.2,[75,25,25],3,900,70,[B,G],'About 1 week','Narrow stripes from leftover dyed wool','Ochre, indigo','Spot clean only.',40),
  P('p4','a2','Tan saddle-stitched shoulder bag','bag','Vegetable-tanned leather, brass buckle',[30,22,9],0.8,[38,30,14],1.2,450,35,[G],'2 days','Saddle stitch with waxed thread','Natural tan','Keep dry. Feed with leather balm twice a year.',26,false),
  P('p5','a2','Brown weekend bag','bag','Full-grain leather, cotton lining',[55,28,25],1.9,[60,35,28],2.6,1200,50,[G],'4 days','Reinforced base and rolled handles','Dark brown','Wipe with a dry cloth.',18,false),
  P('p6','a2','Round leather pouf cover','pouf','Goat leather',[55,55,35],1.6,[45,45,12],2.1,520,40,[L,B],'2 days','Top stitched in a star pattern. Sent unfilled','Saddle brown','Fill with old textiles. Wipe clean.',24,false),
  P('p7','a3','Star-pierced brass floor lamp','lamp','Brass',[18,18,45],2.4,[30,30,58],4,900,110,[L,B],'6 days','Pierced by hand to cast stars on the wall','Warm brass','Dust with a soft cloth. Use an LED bulb.',44),
  P('p8','a3','Hanging brass lantern','lantern','Brass, coloured glass',[22,22,38],1.5,[32,32,50],2.6,700,100,[L,K],'4 days','Six panels, each pierced separately','Brass, amber glass','Dust gently. The glass is fragile.',42),
  P('p9','a3','Small brass table lamp','lamp','Brass',[14,14,24],0.9,[24,24,34],1.6,380,60,[B,G],'2 days','A compact lamp for a bedside','Brass','Dust with a soft cloth.',46),
  P('p10','a4','Hammered copper tray, 50 cm','tray','Copper',[50,50,3],2.1,[56,56,8],2.9,650,70,[K,L],'3 days','Every mark is one blow of the hammer','Copper','Clean with lemon and salt, then dry well.',16),
  P('p11','a4','Engraved brass tea tray','tray','Brass',[40,40,2.5],1.4,[46,46,7],2,520,55,[K,G],'2 days','Engraved rosette in the centre','Brass','Hand wash and dry at once.',44),
  P('p12','a4','Copper sugar box with lid','box','Copper, tinned inside',[14,14,13],0.6,[22,22,20],1,280,40,[K,G],'1 day','Lid raised from a single disc','Copper','Hand wash only.',18,false),
  P('p13','a5','Thuya wood chess set','chess','Thuya root, lemon wood',[35,35,6],1.8,[42,42,12],2.5,750,55,[L,G],'5 days','The board folds into a box for the pieces','Honey brown, pale lemon','Oil lightly once a year. Keep from direct sun.',30),
  P('p14','a5','Thuya keepsake box','box','Thuya root',[20,12,8],0.6,[28,20,15],1,260,30,[B,G],'2 days','Hinged lid, cedar-lined','Honey brown','Wipe with a dry cloth.',26,false),
  P('p15','a5','Carved thuya bowl','bowl','Thuya root',[24,24,9],0.7,[30,30,16],1.1,320,35,[K,G],'2 days','Turned from one piece, so the grain is unique','Red brown','Not for liquids. Oil when dry.',22),
  P('p16','a6','Sky blue summer jellaba','jellaba','Cotton, hand braid',[135,60,1],0.6,[40,32,8],0.9,850,30,[G],'6 days','Hand-made braid down the front','Sky blue, white','Wash cold by hand. Iron inside out.',212,false),
  P('p17','a6','Ivory wool winter jellaba','jellaba','Wool blend',[140,62,2],1.2,[42,34,12],1.6,1300,35,[G],'8 days','Lined hood and knot buttons','Ivory','Dry clean.',40),
  P('p18','a6','Children’s striped jellaba','jellaba','Cotton',[80,40,1],0.3,[30,25,5],0.5,320,20,[G,B],'2 days','Soft cotton with a short hood','Sand, green stripes','Machine wash at 30°C.',90,false),
  P('p19','a8','Woven wall plates, set of eight','tray','Doum palm, dyed straw',[120,90,4],2.2,[52,52,22],3.2,1400,90,[L,G],'About 2 weeks for the set','Eight plates, each with its own pattern, made to hang together',"Black, natural straw",'Dust with a dry brush. Keep away from damp.',30),
  P('p20','a8','Woven tray table on a folding stand','tray','Doum palm, dyed straw, walnut stand',[52,52,42],4.5,[60,60,50],6,1900,120,[L],'About 10 days','The tray lifts off the stand and becomes a serving tray','Ochre, madder red, black','Wipe with a barely damp cloth. Oil the stand once a year.',20),
  P('p21','a8','Lidded straw basket with coloured stitching','box','Doum palm, dyed straw',[34,34,36],1.3,[40,40,42],2,620,55,[B,G],'About 5 days','Diamonds stitched in dyed straw, with a domed lid','Natural straw, pink, green, purple','Dust with a dry brush.',320,false),
  P('p22','a8','Rattan cuff, set of three','box','Rattan',[8,8,6],0.15,[22,22,12],0.5,240,25,[G],'1 day','Woven over a shaped core, light enough to forget','Natural rattan','Keep dry. Do not bend when wet.',35,false)];

 products.forEach(p=>p.photos=[{src:`img/prod-${p.id}-800.jpg`,real:false}]);
 const faq=[
  ['How do I pay?','After you request a piece, a real person confirms the final total and sends you a secure card or PayPal payment link.'],
  ['Will I pay customs duties?','You may. The rules depend on your country. We tell you our estimate before you pay.'],
  ['How long does delivery take?','The product page shows the delivery time for your country.'],
  ['How do you choose artisans?','We visit the workshop, watch the work and agree the price with the maker.'],
  ['Is the photo the real piece?','Yes, once a piece is live we photograph that exact piece. In this demo the images are placeholders.'],
  ['Can I request a custom piece?','Yes. Use the request form and choose “custom request”. We ask the maker and reply with a total price and a delay.']];

 return {v:1,artisans,products,
  collections:[...CRAFTS.map(c=>({slug:slug(c),title:c,kind:'craft',cover:COVERS[c],line:{Rugs:'Knotted and woven wool, from Atlas looms.','Lanterns & lighting':'Pierced brass that throws stars across the wall.','Leather goods':'Cut and saddle-stitched by hand in the medina.','Copper & brass':'Hammered and engraved, one blow at a time.','Thuya wood':'Fragrant root wood from the Essaouira coast.','Ceramic crafts':'Clay painted by hand and fired for the table.',Basketry:'Palm and rattan, coiled and stitched by hand.',Jellabas:'Sewn and braided by hand in Marrakech.'}[c]})),
    {slug:'gifts',title:'Gifts',kind:'custom',cover:COVERS.Gifts,line:'Small pieces, chosen to give.'}],
  pricing:{margin:25,minMargin:120,
   rates:{ma:{S:40,M:70,L:150},eu:{S:180,M:320,L:750},uk:{S:200,M:350,L:820},usca:{S:260,M:470,L:1100},row:{S:290,M:520,L:1250}},
   bands:{S:2,M:8},fx:{MAD:1,EUR:10.8,GBP:12.5,USD:10.0},round:5,
   eta:{ma:'2–4 days',eu:'2–3 weeks',uk:'2–3 weeks',usca:'3–4 weeks',row:'3–5 weeks'},
   duties:{ma:'Delivered inside Morocco. No import duties.',eu:'Import VAT or duties may be charged on arrival in your country. We tell you the estimate before you pay.',uk:'Import VAT or duties may be charged on arrival in your country. We tell you the estimate before you pay.',us:'Import duties apply to all parcels to the US. We show our estimate before you pay.',ca:'Import VAT or duties may be charged on arrival in your country. We tell you the estimate before you pay.',row:'Import VAT or duties may be charged on arrival in your country. We tell you the estimate before you pay.'}},
  content:{heroTitle:'From the workshop to your door.',heroLine:'Handmade pieces from Marrakech workshops, photographed where they were made, delivered to your door at one total price.',
   how:[['camera','We photograph the real piece in the workshop'],['tag','You see one total price delivered to your country'],['box','We pack, ship and keep you updated']],
   trust:'One total price. Real photos of your piece. A real person answers.',
   teaser:'Many people fall for a piece in Marrakech and leave it behind. Yad Atlas was made so you can still bring it home, and so the maker does not lose the sale.',
   bestMin:1,bestCount:4,
   women:{title:'So many of these pieces begin in a woman’s hands.',
    p1:'In the High Atlas and in the medina, weaving, knotting and basketry have passed from mother to daughter for generations. The skill is old. The recognition, too often, is not.',
    p2:'Many of these women work at home, in the hours between everything else, and sell through someone who sets the price for them. Their names rarely travel with the piece. Their work crosses the world while they stay unseen.',
    p3:'We started Yad Atlas to change that, one piece at a time. We go to the workshop. We sit on the floor beside the loom. We ask what the piece is worth, and that is what she is paid.',
    quote:'A rug is patience made visible. We make sure the patience is paid for.',
    cards:[['Her price, in full','The maker sets the price of her piece. We never bargain it down and we never take it out of her share.'],['Her name on the piece','Every piece is shown with the woman who made it: her face, her workshop and her words.'],['Her own pace','No quotas and no minimum orders. She decides what she makes, and when it is ready.']]},
   story:[['Why Yad Atlas exists','Buyers leave pieces behind because they cannot carry them. Artisans lose the sale at the shipping stage. We close that gap.'],['How we work','We go to the workshop, photograph the piece, write the listing, take the payment, then pack and ship it.'],['What we promise','Real photos of your piece. One total price. A real person who answers. The maker receives the price they set.'],['Who we are','A small team in Marrakech.']],
   forArtisans:['Listing is free.','You keep your price.','We do the photos, the listing, the payment, the packing and the shipping.','You are paid your price when the piece leaves the workshop.','Optional paid services: profile branding and featured placement.'],
   zonesText:'We ship from Marrakech to the EU, the UK, the US and Canada, and the rest of the world.',
   priceText:'Your total is the artisan’s price, packing, international shipping and our service. You see the total before you pay.',
   packing:'We pack each piece by hand and insure parcels where possible. If a piece arrives broken, send us photos of the piece and the parcel. We look at it with you and tell you the next step.',
   returns:'Tell us as soon as possible if something is wrong. The return terms for your order are confirmed in writing before you pay.',
   faq,promise:'A real person answers within 24 hours.',whatsapp:'+212 718 697 630',email:'hello@yadatlas.com',payNow:false,
   terms:'Draft. Replace with reviewed terms before launch: who sells, how prices are confirmed, payment, delivery, returns and liability.',
   privacy:'Draft. We collect your name, contact details and delivery address to handle your request. Newsletter emails are sent only with your consent. You can ask us to see or delete your data. Replace with a reviewed policy before launch.',
   cookies:'Draft. This site stores your country choice and your demo data in your browser. View and click counts are recorded only if you accept.'},
  orders:[],payouts:[],messages:[],subscribers:[],outbox:[],events:[]};
}
