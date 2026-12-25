/* Georgian / English. English is the source; Georgian is applied on screen only, so saved data is never rewritten. */
const I18N=(()=>{
const D=new Map();
for(const l of KA_UI.split('\n')){const i=l.indexOf('|');if(i>0)D.set(l.slice(0,i),l.slice(i+1))}
for(const l of KA_UI_MORE.split('\n')){const i=l.indexOf('|');if(i>0)D.set(l.slice(0,i),l.slice(i+1))}
let lang='en';try{if(localStorage.getItem('mlu-lang')==='ka')lang='ka'}catch(e){}
const MONTHS='იანვარი თებერვალი მარტი აპრილი მაისი ივნისი ივლისი აგვისტო სექტემბერი ოქტომბერი ნოემბერი დეკემბერი'.split(' '),EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD={Monday:'ორშაბათი',Tuesday:'სამშაბათი',Wednesday:'ოთხშაბათი',Thursday:'ხუთშაბათი',Friday:'პარასკევი',Saturday:'შაბათი',Sunday:'კვირა'};
const mon=s=>{const i=EN.findIndex(m=>m===s||m.slice(0,3)===s||(s==='Sept'&&m==='September'));return i<0?null:MONTHS[i]};
const M='(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)',W='(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)';
const dates=s=>s
 .replace(new RegExp(`\\b(${W}),? (?=\\d|${M})`,'g'),(_,w)=>WD[w]+', ')
 .replace(new RegExp(`\\b(${M}) (\\d{1,2}), (\\d{4})`,'g'),(_,m,d,y)=>`${d} ${mon(m)}, ${y}`)
 .replace(new RegExp(`\\b(\\d{1,2}) (${M})\\b`,'g'),(_,d,m)=>`${d} ${mon(m)}`)
 .replace(new RegExp(`\\b(${M}) (\\d{1,2})\\b`,'g'),(_,m,d)=>`${d} ${mon(m)}`)
 .replace(new RegExp(`\\b(${M}) (\\d{4})\\b`,'g'),(_,m,y)=>`${mon(m)} ${y}`)
 .replace(new RegExp(`^(${M})$`),m=>mon(m)).replace(new RegExp(`^(${W})$`),w=>WD[w]);
const t1=s=>D.get(s)??null;
const tr=s=>t1(s)??s;
const R=[
[/^“(.*)”$/,(a,x)=>`„${tr(x)}“`],
[/^Reminder (\d+)$/,(a,n)=>`შეხსენება ${n}`],
[/^Add sticker (.*)$/,(a,x)=>`სტიკერის დამატება ${x}`],
[/^(\d+) points? · (\d+) lines?$/,(a,p,l)=>`${p} წერტილი · ${l} ხაზი`],
[/^✦ Shape Selector: (.*)$/,(a,x)=>`✦ ფორმის არჩევა: ${tr(x)}`],
[/^(.*) background$/,(a,x)=>t1(x)?`${tr(x)}: ფონი`:a],
[/^Reset (.*)$/,(a,x)=>t1(x)?`აღდგენა: ${tr(x)}`:a],
[/^Good (morning|afternoon|evening), (.*)$/,(a,p,n)=>({morning:'დილა მშვიდობისა',afternoon:'შუადღე მშვიდობისა',evening:'საღამო მშვიდობისა'})[p]+', '+n],
[/^(\d+)% read$/,(a,n)=>`წაკითხულია ${n}%`],
[/^🔥 (\d+) day streak$/,(a,n)=>`🔥 ${n} დღე ზედიზედ`],
[/^No (weekly|monthly|yearly) goals\.$/,(a,p)=>({weekly:'კვირეული',monthly:'ყოველთვიური',yearly:'წლიური'})[p]+' მიზნები არ არის.'],
[/^(Weekly|Monthly|Yearly) (goals.*)$/i,(a,p,r)=>tr(p)+' '+tr(r)],
[/^Your (\d{4}) recap$/,(a,y)=>`შენი ${y} წლის შეჯამება`],
[/^(\d{4}) month by month$/,(a,y)=>`${y} თვეების მიხედვით`],
[/^(\d+) days$/,(a,n)=>`${n} დღე`],
[/^(\d+) of (\d+) experienced$/,(a,x,y)=>`განცდილია ${x} / ${y}`],
[/^€(\S+) of €(\S+) budget(.*)$/,(a,x,y,z)=>`€${x} / €${y} ბიუჯეტიდან${z}`],
[/^Sealed until (.*)$/,(a,d)=>`დაბეჭდილია ${dates(d)}-მდე`],
[/^(.*) · Sealed until (.*)$/,(a,k,d)=>`${tr(k)} · დაბეჭდილია ${d}-მდე`],
[/^This letter is sealed until (.*)\.$/,(a,d)=>`ეს წერილი დაბეჭდილია ${d}-მდე.`],
[/^Season (\d+)( of (\d+))? · Episode (\d+)( of (\d+))?(.*)$/,(a,s,_,S,e,__,E,r)=>`სეზონი ${s}${S?' / '+S:''} · სერია ${e}${E?' / '+E:''}${r.replace('last','ბოლოს')}`],
[/^Delete “(.*)”\?$/,(a,n)=>`წავშალოთ „${n}“?`],
[/^Connect to “(.*)”$/,(a,n)=>`დაკავშირება: „${n}“`],
[/^Delete (.*)’s matrix\?$/,(a,n)=>`წავშალოთ მატრიცა: ${n}?`],
[/^Rename (category|topic)$/,(a,k)=>k==='topic'?'თემის სახელის შეცვლა':'კატეგორიის სახელის შეცვლა'],
[/^(\d+) entries stay\.(.*)$/,(a,n,r)=>`${n} ჩანაწერი დარჩება.${r?' '+tr(r.trim()):''}`],
[/^(Edit|New): (.*) ♡$/,(a,m,x)=>`${m==='Edit'?'რედაქტირება':'ახალი'}: ${tr(x[0].toUpperCase()+x.slice(1))} ♡`],
[/^Photos · (.*)$/,(a,p)=>`ფოტოები · ${tr(p)}`],
[/^Personal photos for (.*): click or drag them here$/,(a,p)=>`პირადი ფოტოები (${tr(p)}): დააჭირე ან გადმოათრიე აქ`],
[/^(.*) recap$/,(a,m)=>`${dates(m)}: შეჯამება`],
[/^(.*) summary$/,(a,m)=>`${dates(m)}: მიმოხილვა`],
[/^Backup made, but (\d+) photos could not be included\.$/,(a,n)=>`სარეზერვო ასლი შეიქმნა, მაგრამ ${n} ფოტო ვერ ჩაერთო.`],
[/^(\d+) reminders are in the file\. Open it to add them to your calendar\.$/,(a,n)=>`ფაილში ${n} შეხსენებაა. გახსენი, რომ კალენდარში დაამატო.`],
[/^Related \((\d+)\)(.*)$/,(a,n,r)=>`დაკავშირებული (${n})${r}`],
[/^shared tag: (.*)$/,(a,x)=>`საერთო თეგი: ${x}`],
[/^Current page (\d+).*$/,a=>a.replace('Current page','მიმდინარე გვერდი')],
];
function t(src){
 if(lang!=='ka'||!src)return src;
 const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(src),s=m[2].replace(/\s+/g,' ');
 if(!s||!/[A-Za-z]/.test(s))return src;
 let out=t1(s);
 if(out==null)for(const[r,f]of R){if(r.test(s)){out=s.replace(r,f);break}}
 if(out==null&&s.includes(' · '))out=s.split(' · ').map(x=>t(x)).join(' · ');
 if(out==null){const p=/^([^A-Za-z]*?)([A-Za-z][^:(]*?)(\s*[:(✦♡♥].*)$/.exec(s);if(p&&t1(p[2]))out=p[1]+t1(p[2])+p[3]}
 if(out==null){const p=/^([^A-Za-z]+ )(.*)$/.exec(s);if(p&&t1(p[2]))out=p[1]+t1(p[2])}
 if(out==null)out=dates(s);
 return out===s?src:m[1]+out+m[3]}

/* what the person wrote stays exactly as written */
let mine=new Set(),mineAt=0;
function own(){if(Date.now()-mineAt<300)return mine;mineAt=Date.now();mine=new Set();
 const add=v=>{if(typeof v==='string'&&v.trim())mine.add(v.trim().replace(/\s+/g,' '))};
 try{for(const x of DB.items){for(const k of['title','name','note','desc','text','author','place','review','caption','topic','g1','g2','g3','g4','g5','steps','director'])if(!(k==='name'&&x.t==='')) add(x[k])}
  for(const m of DB.rem?.custom||[])add(m)}catch(e){}
 return mine}
const seen=new WeakMap();
const ATTR=['placeholder','aria-label','title','alt'];
const skip=el=>!el||el.closest('script,style,textarea,[contenteditable=""],[contenteditable=true],[data-noi18n]');
function text(n){const p=n.parentElement;if(skip(p))return;
 let r=seen.get(n);if(!r||n.nodeValue!==r.out)r={src:n.nodeValue};
 /* an option without a value uses its text as the value: pin the English one */
 if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',r.src);
 const k=r.src.trim().replace(/\s+/g,' ');
 r.out=own().has(k)&&!p.closest('button,label,h1,h2,option,th,legend,nav,aside')?r.src:t(r.src);
 seen.set(n,r);if(n.nodeValue!==r.out)n.nodeValue=r.out}
function attrs(el){if(el.closest('[data-noi18n]'))return;let r=seen.get(el);
 for(const a of ATTR){const v=el.getAttribute(a);if(v==null)continue;r??={};if(!r[a]||v!==r[a].out)r[a]={src:v};r[a].out=t(r[a].src);if(v!==r[a].out)el.setAttribute(a,r[a].out)}
 if(r)seen.set(el,r)}
function walk(root){if(root.nodeType===3)return text(root);if(root.nodeType!==1)return;attrs(root);
 const w=document.createTreeWalker(root,5);let n;while(n=w.nextNode())n.nodeType===3?text(n):attrs(n)}
const obs=new MutationObserver(list=>{for(const m of list){if(m.type==='childList')m.addedNodes.forEach(walk);else if(m.type==='characterData')text(m.target);else attrs(m.target)}});
obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});

/* ---------- switcher ---------- */
const box=document.createElement('div');box.id='lang';box.dataset.noi18n='';
function paint(){const ka=lang==='ka';document.documentElement.lang=lang;document.title=ka?'ჩემი პატარა სამყარო':'My Little Universe';
 box.innerHTML=`<button type="button" class="lang-now" aria-haspopup="true" aria-expanded="false" aria-label="${ka?'ენის არჩევა':'Choose language'}">${ka?'GE':'EN'} <i aria-hidden="true">▾</i></button><div class="lang-menu" hidden><button type="button" data-l="ka" class="${ka?'on':''}">🇬🇪 ქართული</button><button type="button" data-l="en" class="${ka?'':'on'}">🇬🇧 English</button></div>`}
function set(l,keep=true){if(l!=='ka'&&l!=='en')return;const changed=l!==lang;lang=l;
 try{localStorage.setItem('mlu-lang',l)}catch(e){}
 try{if(keep&&ready&&DB.lang!==l){DB.lang=l;Store.save()}}catch(e){}
 paint();if(changed){walk(document.body);try{KG?.draw?.()}catch(e){}document.dispatchEvent(new Event('langchange'))}}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const menu=box.querySelector('.lang-menu');
 if(b.dataset.l)return set(b.dataset.l);menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden))});
const shut=()=>{const m=box.querySelector('.lang-menu');if(m&&!m.hidden){m.hidden=true;box.querySelector('.lang-now').setAttribute('aria-expanded','false')}};
document.addEventListener('click',e=>{if(!box.contains(e.target))shut()});document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
document.body.append(box);paint();walk(document.body);
const add=(en,ka)=>{for(const k in en){const g=ka[k].split('|');en[k].split('|').forEach((m,i)=>D.set(m,g[i]))}};
return{t,set,walk,add,sync(){try{if(DB.lang&&DB.lang!==lang)set(DB.lang,false)}catch(e){}},get lang(){return lang}}
})();
