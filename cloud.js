/* Google sign-in and per-user cloud saving (Firebase). Only used on the public site, never inside claude.ai. */
const Cloud=(()=>{
const SDK=window.FB_SDK||'https://www.gstatic.com/firebasejs/13.5.1/';
const PART=300000,LIMIT=50*1024*1024;
let fa,fs,auth,store,user,have=new Map(),sizes=new Map(),photoOf=new Map(),hashOf=new Map(),settled=false;

/* ---------- words ---------- */
const W={ka:{signTitle:'შექმენი შენი სამყარო',signSub:'პირადი დღიური, ოცნებები და მოგონებები ერთ ადგილას.',google:'Google-ით გაგრძელება',agree:'გაგრძელებით ეთანხმები',privacy:'კონფიდენციალურობის პირობებს',have:'უკვე გაქვს ანგარიში?',login:'შესვლა',logTitle:'კეთილი იყოს დაბრუნება',logSub:'შენი პატარა სამყარო გელოდება.',neu:'პირველად ხარ აქ?',signup:'რეგისტრაცია',wait:'იტვირთება…',closed:'შესვლის ფანჯარა დაიხურა. სცადე ისევ.',blocked:'ბრაუზერმა შესვლის ფანჯარა დაბლოკა. დაუშვი pop-up და სცადე ისევ.',net:'კავშირი ვერ დამყარდა. შეამოწმე ინტერნეტი და სცადე ისევ.',fail:'შესვლა ვერ მოხერხდა. სცადე ისევ.',retry:'ხელახლა ცდა',account:'ჩემი ანგარიში',language:'ენა',storage:'გამოყენებული ადგილი',download:'ჩემი მონაცემების ჩამოტვირთვა',logout:'გასვლა',del:'ანგარიშის წაშლა',delAsk:'წაიშალოს ანგარიში და მასში შენახული ყველაფერი? აღდგენა შეუძლებელია.',delYes:'კი, სამუდამოდ წაშალე',cancel:'გაუქმება',close:'დახურვა',delFail:'წაშლა ვერ დასრულდა. სცადე ისევ.',found:'ამ ბრაუზერში ანგარიშამდე შენახული ჩანაწერებია. თუ ისინი შენია, გადმოვიტანო ამ ანგარიშში? ორიგინალი ადგილზე დარჩება.',mineYes:'კი, ჩემია',mineNo:'არა',full:'შენი ადგილი შევსებულია (50 MB). წაშალე რამდენიმე ფოტო.',
p:['კონფიდენციალურობა','რას ვინახავთ: შენს Google სახელს, ელფოსტასა და ანგარიშის ნომერს, ასევე ყველაფერს, რასაც თავად ამატებ (ჩანაწერები, ფოტოები, სიები).','სად: Google Firebase-ის სერვერებზე ევროპაში.','ვინ ხედავს: სხვა მომხმარებლები ვერ ხედავენ. საიტის მფლობელს ტექნიკურად აქვს მონაცემთა ბაზაზე წვდომა; მონაცემები არ არის end-to-end დაშიფრული.','არ ვყიდით, არ ვაზიარებთ რეკლამისთვის და ანალიტიკას არ ვიყენებთ. წიგნების და ფილმების ძებნისას საძიებო სიტყვა იგზავნება Open Library-ში, Wikipedia-სა და TVmaze-ში.','წაშლა: „ჩემი ანგარიში → ანგარიშის წაშლა“ შლის შენს მონაცემებს. ასლის ჩამოტვირთვაც იქიდან შეგიძლია.','კავშირი: mylittleu08@gmail.com']},
en:{signTitle:'Create your universe',signSub:'Your private diary, dreams and memories in one place.',google:'Continue with Google',agree:'By continuing you accept the',privacy:'privacy notice',have:'Already have an account?',login:'Log in',logTitle:'Welcome back',logSub:'Your little universe is waiting.',neu:'New here?',signup:'Sign up',wait:'Loading…',closed:'The sign-in window was closed. Try again.',blocked:'Your browser blocked the sign-in window. Allow pop-ups and try again.',net:'Could not connect. Check your internet and try again.',fail:'Sign-in did not work. Try again.',retry:'Try again',account:'My account',language:'Language',storage:'Storage used',download:'Download my data',logout:'Log out',del:'Delete account',delAsk:'Delete your account and everything saved in it? This cannot be undone.',delYes:'Yes, delete forever',cancel:'Cancel',close:'Close',delFail:'Deleting did not finish. Try again.',found:'This browser has entries saved before accounts existed. If they are yours, copy them into this account? The originals stay where they are.',mineYes:'Yes, they are mine',mineNo:'No',full:'Your space is full (50 MB). Delete some photos.',
p:['Privacy','What is stored: your Google name, email and account ID, and everything you add yourself (entries, photos, lists).','Where: on Google Firebase servers in Europe.','Who can see it: other users cannot. The site owner has technical access to the database; data is not end-to-end encrypted.','We do not sell it, share it for advertising or use analytics. Searching for books or films sends your search words to Open Library, Wikipedia and TVmaze.','Deleting: My account → Delete account removes your data. You can download a copy there too.','Contact: mylittleu08@gmail.com']}};
const lang=()=>{try{const l=localStorage.getItem('mlu-lang');if(l)return l}catch(e){}return (navigator.language||'').startsWith('ka')?'ka':'en'};
const t=k=>W[lang()][k];
function setLang(l){if(typeof I18N!=='undefined'&&I18N.lang!==l)I18N.set(l);try{localStorage.setItem('mlu-lang',l)}catch(e){}}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(cls,text,on)=>{const b=el('button',cls,text);b.type='button';b.onclick=on;return b};

/* ---------- screens (design C: constellation) ---------- */
const stars=()=>{const d=el('div','au-stars');d.setAttribute('aria-hidden','true');d.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="au-l" d="M5 12L14 26L9 44L18 63L7 82M86 9L92 30L81 47L94 68L84 88"/><path class="au-s" d="M5 12h.01M14 26h.01M9 44h.01M18 63h.01M7 82h.01M86 9h.01M92 30h.01M81 47h.01M94 68h.01M84 88h.01M30 6h.01M70 95h.01"/></svg>';return d};
function screen(name){let s=document.getElementById(name);if(!s){s=el('div','au');s.id=name;s.dataset.noi18n='';document.body.append(s)}s.replaceChildren(stars());const p=el('div','au-panel');s.append(p);return p}
const drop=name=>document.getElementById(name)?.remove();
const langs=again=>{const r=el('div','au-langs');for(const[l,n]of[['ka','ქართული'],['en','English']]){const b=btn('au-lang',n,()=>{setLang(l);again()});b.setAttribute('aria-pressed',String(lang()===l));r.append(b)}return r};
const logo=()=>{const i=el('img','au-logo');i.src='logo.png';i.alt='My Little Universe';return i};
function privacy(back){const p=screen('au');const[h,...rows]=t('p');p.append(el('h2','',h));for(const r of rows)p.append(el('p','au-text',r));p.append(btn('au-btn',t('close'),back))}
function gate(mode,error,busy){const p=screen('au'),up=mode==='signup';const again=()=>gate(mode,error,busy);
p.append(langs(again),logo(),el('h2','',t(up?'signTitle':'logTitle')),el('p','au-sub',t(up?'signSub':'logSub')));
const g=btn('au-google','',()=>signIn(mode));const mark=el('i','','G');mark.setAttribute('aria-hidden','true');g.append(mark,document.createTextNode(busy?t('wait'):t('google')));g.disabled=!!busy;p.append(g);
if(error){const e=el('p','au-error',t(error));e.setAttribute('role','alert');p.append(e)}
const n=el('p','au-note',t('agree')+' ');n.append(btn('au-link',t('privacy'),()=>privacy(again)));p.append(n);
const m=el('p','au-note',t(up?'have':'neu')+' ');m.append(btn('au-link',t(up?'login':'signup'),()=>gate(up?'login':'signup')));p.append(m)}
async function signIn(mode){const g=new fa.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});gate(mode,null,true);
try{await fa.signInWithPopup(auth,g)}catch(e){const c=e.code||'';gate(mode,c.includes('popup-closed')||c.includes('cancelled')?'closed':c.includes('popup-blocked')?'blocked':c.includes('network')?'net':'fail')}}

/* ---------- account panel ---------- */
const used=()=>[...sizes.values()].reduce((a,b)=>a+b,0);
function profile(confirm,error){const p=screen('au-me');const close=()=>drop('au-me');
const av=el('div','au-av',(user.displayName||user.email||'?').trim().charAt(0).toUpperCase());
p.append(langs(()=>profile(confirm,error)),av,el('h2','',user.displayName||''),el('p','au-note',user.email||''));
if(confirm){p.append(el('p','au-text',t('delAsk')),btn('au-btn au-danger',t('delYes'),erase),btn('au-btn',t('cancel'),()=>profile()));return}
const mb=(used()/1048576).toFixed(1);const row=el('div','au-line');row.append(el('span','',t('storage')),el('span','au-gold',mb+' / 50 MB'));const bar=el('div','au-bar'),fill=el('span');fill.style.width=Math.min(100,used()/LIMIT*100)+'%';bar.append(fill);
p.append(row,bar,btn('au-btn',t('download'),async()=>{await Store.backup()}),btn('au-btn',t('logout'),async()=>{await fa.signOut(auth);location.reload()}),btn('au-link au-del',t('del'),()=>profile(true)),btn('au-link',t('privacy'),()=>privacy(()=>profile())),btn('au-btn',t('close'),close));
if(error)p.append(el('p','au-error',t(error)))}
function chip(){const b=btn('au-chip',(user.displayName||user.email||'?').trim().charAt(0).toUpperCase(),()=>profile());b.id='au-chip';b.dataset.noi18n='';b.setAttribute('aria-label',t('account'));document.body.append(b)}
async function erase(){try{await fa.reauthenticateWithPopup(user,new fa.GoogleAuthProvider());settled=false;
const snap=await fs.getDocs(col());for(let i=0;i<snap.docs.length;i+=200){const b=fs.writeBatch(store);snap.docs.slice(i,i+200).forEach(d=>b.delete(d.ref));await b.commit()}
await fa.deleteUser(user);location.reload()}catch(e){console.warn(e);settled=true;profile(false,'delFail')}}

/* ---------- storage ---------- */
const col=()=>fs.collection(store,'users',user.uid,'docs');
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('')}
const bytes=s=>new Blob([s]).size;
/* make large still pictures smaller; GIFs, small files and anything unreadable stay as they are */
async function shrink(u){if(u.length<350000||!/^data:image\/(jpeg|png|webp)/.test(u))return u;try{const i=new Image;i.src=u;await i.decode();const k=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const out=c.toDataURL('image/webp',.82);const s=out.startsWith('data:image/webp')?out:c.toDataURL('image/jpeg',.82);return s.length<u.length?s:u}catch(e){return u}}
const walk=(o,f)=>typeof o==='string'?f(o):Array.isArray(o)?o.map(v=>walk(v,f)):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,walk(v,f)])):o;
const isFile=s=>s.startsWith('data:')&&s.length>2000;
async function load(){const snap=await fs.getDocsFromServer(col()),groups=new Map();
for(const d of snap.docs){const x=d.data(),id=x.k+'~'+x.h;let g=groups.get(id);if(!g)groups.set(id,g={k:x.k,h:x.h,n:x.n,t:x.t,parts:[],ids:[]});g.parts[x.i]=x.d;g.ids.push(d.id);g.t=Math.max(g.t,x.t)}
const best=new Map();for(const g of groups.values()){const full=g.parts.length===g.n&&g.parts.every(p=>p!=null);const old=best.get(g.k);if(full&&(!old||g.t>old.t))best.set(g.k,g)}
have=new Map();sizes=new Map();photoOf=new Map();hashOf=new Map();
for(const[k,g]of best){const s=g.parts.join('');have.set(k,{h:g.h,ids:g.ids});sizes.set(k,bytes(s));if(k.startsWith('p:')){photoOf.set(k.slice(2),s);hashOf.set(s,k.slice(2))}}
const back=s=>s.startsWith('mlu-photo:')?photoOf.get(s.slice(10))||'':s;
const items=[];let settings=null;for(const[k,g]of best){if(k.startsWith('p:'))continue;const v=walk(JSON.parse(g.parts.join('')),back);if(k==='settings')settings=v;else items.push(v)}
items.sort((a,b)=>(a.made||0)-(b.made||0));return{settings,items}}
async function put(k,h,s){const ids=[];const n=Math.max(1,Math.ceil(s.length/PART)),t=Date.now();
for(let i=0;i<n;i++){const id=encodeURIComponent(k)+'~'+h+'~'+i;await fs.setDoc(fs.doc(col(),id),{k,h,i,n,t,d:s.slice(i*PART,(i+1)*PART)});ids.push(id)}
const old=have.get(k);have.set(k,{h,ids});sizes.set(k,bytes(s));
if(old)for(const id of old.ids)if(!ids.includes(id))await fs.deleteDoc(fs.doc(col(),id))}
async function remove(k){for(const id of have.get(k).ids)await fs.deleteDoc(fs.doc(col(),id));have.delete(k);sizes.delete(k)}
const fail=(key)=>Object.assign(new Error(key),{code:'quota_exceeded',say:t(key)});
/* state is a private copy of everything; only what changed is written */
async function flush(state){if(!settled)return;const{items,...rest}=state,want=new Map(),files=new Map();
const all=[...items.map(x=>['i:'+x.id,x]),['settings',{...rest,made:0}]];
for(const[k,v]of all){const found=new Set();walk(v,s=>{if(isFile(s))found.add(s);return s});
const map=new Map();for(const u of found){let h=hashOf.get(u);if(!h){const small=await shrink(u);h=await sha(small);hashOf.set(u,h);photoOf.set(h,small)}map.set(u,h);files.set(h,photoOf.get(h))}
want.set(k,JSON.stringify(walk(v,s=>map.has(s)?'mlu-photo:'+map.get(s):s)))}
let total=0;for(const s of want.values())total+=bytes(s);for(const u of files.values())total+=u.length;if(total>LIMIT&&total>used())throw fail('full');
for(const[h,u]of files)if(!have.has('p:'+h))await put('p:'+h,h,u);
for(const[k,s]of want){const h=await sha(s);if(have.get(k)?.h!==h)await put(k,h,s)}
for(const k of[...have.keys()]){if(k.startsWith('p:')?!files.has(k.slice(2)):!want.has(k))await remove(k)}}

/* ---------- start ---------- */
async function start(readOld){
gate('login',null,true);
for(;;){try{const[a,au,f]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(n=>import(SDK+n)));fa=au;fs=f;const app=a.initializeApp(window.FB_CONFIG);auth=au.getAuth(app);store=f.getFirestore(app);break}
catch(e){console.warn(e);await new Promise(res=>{const p=screen('au');p.append(logo(),el('p','au-error',t('net')),btn('au-btn',t('retry'),()=>location.reload()))})}}
user=await new Promise(res=>{let first=true;const stop=fa.onAuthStateChanged(auth,u=>{if(u){res(u);queueMicrotask(()=>stop())}else if(first){first=false;gate('signup')}})});
/* someone signing out or switching account in another tab */
const uid=user.uid;fa.onAuthStateChanged(auth,u=>{if(u?.uid!==uid){settled=false;location.reload()}});
gate('login',null,true);
let data;for(;;){try{data=await load();break}catch(e){console.warn(e);await new Promise(res=>{const p=screen('au');p.append(logo(),el('p','au-error',t('net')),btn('au-btn',t('retry'),res),btn('au-link',t('logout'),async()=>{await fa.signOut(auth);location.reload()}))})}}
let out=data.settings?{...data.settings,items:data.items}:null,migrate=false;
/* settings are written last, so without them this is a new account or an unfinished first copy */
if(!out){const name=(user.displayName||'').split(' ')[0]||user.email.split('@')[0];out={name,items:data.items};migrate=true;
let old=null,claimed=null;try{old=await readOld();claimed=localStorage.getItem('mlu-claimed')}catch(e){}
if(old?.items?.length&&(!claimed||claimed===uid)){const yes=claimed===uid||await new Promise(res=>{const p=screen('au');p.append(logo(),el('p','au-text',t('found')),btn('au-btn',t('mineYes'),()=>res(true)),btn('au-btn',t('mineNo'),()=>res(false)))});
if(yes){const got=new Set(data.items.map(x=>x.id));out={...old,items:[...data.items,...old.items.filter(x=>!got.has(x.id))]};try{localStorage.setItem('mlu-claimed',uid)}catch(e){}}}}
delete out.made;settled=true;drop('au');chip();return{data:out,migrate}}
return{start,flush}
})();
