/* Saving. On claude.ai: one private database document per item, photos in asset storage.
   Opened as a plain file: IndexedDB in this browser. */
const Store=(()=>{
let fire=false,mode='local',db,assets,downloads,base,idb,saved=new Map(),chain=Promise.resolve(),getState,onStatus=()=>{};
const timeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
const openIDB=()=>new Promise(res=>{try{const r=indexedDB.open('little-universe',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});
async function readLocal(){idb=await openIDB();let d=null;if(idb)d=await new Promise(res=>{const r=idb.transaction('s').objectStore('s').get('db');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)});if(!d)try{d=JSON.parse(localStorage.getItem('little-universe'))}catch(e){}return d}
function writeLocal(s){return new Promise((res,rej)=>{if(idb){const t=idb.transaction('s','readwrite');t.objectStore('s').put(s,'db');t.oncomplete=res;t.onerror=t.onabort=()=>rej(new Error('local'))}else try{localStorage.setItem('little-universe',JSON.stringify(s));res()}catch(e){rej(e)}})}
const clone=o=>JSON.parse(JSON.stringify(o));
function blobOf(u){const[h,b]=u.split(','),s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:h.slice(5).split(';')[0]})}
const refs=x=>[[x,'img'],...(x.photos||[]).map(p=>[p,'src']),...(x.blocks||[]).flatMap(b=>(b.photos||[]).map(p=>[p,'src']))].filter(([o,k])=>o[k]);
const settingsOf=s=>{const{items,...rest}=s;return{...rest,made:0}};
async function init(state,status){getState=state;onStatus=status;
if(!window.claude&&window.FB_CONFIG){mode='cloud';fire=true;return Cloud.start(readLocal)}
const local=await readLocal();
if(!window.claude?.use)return{data:local};
const[d,u,a,dl]=await Promise.all(['db','user','assets','downloads'].map(n=>timeout(window.claude.use(n),15000).catch(()=>null)));downloads=dl;
const id=u&&await u.id();if(!d||!id||!a)return{data:local,warning:'Private cloud saving is not available here, so changes stay in this browser only.'};
db=d;assets=a;base='data/users/'+id;mode='cloud';
const col=db.collection(base),found=new Map();let last=-1;
for(;;){const snap=await timeout(col.where('made','>',last).orderBy('made').limit(1000).get(),20000);snap.docs.forEach(x=>found.set(x.id,clone(x.data())));if(snap.docs.length<1000){if(snap.metadata?.fromCache&&!found.size)throw new Error('offline');break}last=found.get(snap.docs[snap.docs.length-1].id).made-1e-6}
const settings=found.get('_settings');found.delete('_settings');const items=[...found.values()];
items.forEach(x=>saved.set(x.id,JSON.stringify(x)));
/* settings are written last, so without them the move from this browser is not finished yet */
if(!settings&&local?.items?.length){const have=new Set(items.map(x=>x.id));return{data:{...local,items:[...items,...local.items.filter(x=>!have.has(x.id))]},migrate:true}}
if(!settings&&!items.length)return{data:null};
if(settings){delete settings.made;saved.set('_settings',JSON.stringify({...settings,made:0}))}
return{data:{...settings,items}}}
async function retry(f){try{return await f()}catch(e){if(e.code!=='unavailable')throw e;await new Promise(r=>setTimeout(r,700+Math.random()*800));return f()}}
async function flush(){const s=getState();
if(fire)return Cloud.flush(clone(s));
if(mode==='local'){await writeLocal(clone(s));return}
for(const x of[...s.items]){if(saved.get(x.id)===JSON.stringify(x))continue;
for(let r;(r=refs(x).find(([o,k])=>o[k].startsWith('data:')));){const data=r[0][r[1]],up=await retry(()=>assets.upload(blobOf(data))),url='/_blob/'+up.id;s.items.forEach(y=>refs(y).forEach(([o,k])=>{if(o[k]===data)o[k]=url}))}
const body=clone(x),old=saved.get(x.id);await retry(()=>db.doc(base+'/'+x.id).set(body));saved.set(x.id,JSON.stringify(body));if(old)await drop(JSON.parse(old))}
const set=settingsOf(s),j=JSON.stringify(set);if(saved.get('_settings')!==j){await retry(()=>db.doc(base+'/_settings').set(clone(set)));saved.set('_settings',j)}
const live=new Set(s.items.map(x=>x.id));
for(const[id,json]of[...saved]){if(id==='_settings'||live.has(id))continue;await retry(()=>db.doc(base+'/'+id).delete());saved.delete(id);await drop(JSON.parse(json))}}
async function drop(old){const used=new Set(getState().items.flatMap(y=>refs(y).map(([o,k])=>o[k])));for(const u of new Set(refs(old).map(([o,k])=>o[k])))if(u.startsWith('/_blob/')&&!used.has(u))await assets.delete(u.slice(7)).catch(()=>{})}
function save(){onStatus('saving');chain=chain.then(flush).then(()=>onStatus('saved'),e=>{console.warn(e);onStatus('error',e.code==='quota_exceeded'?e.say||'Storage is full. Delete some photos.':'')});return chain}
/* a backup carries the photos themselves, so it can be restored anywhere */
async function backup(){const s=clone(getState());let missing=0;const cache=new Map();for(const x of s.items)for(const[o,k]of refs(x)){const u=o[k];if(!u.startsWith('/_blob/'))continue;try{if(!cache.has(u)){const r=await fetch(u);if(!r.ok)throw 0;const b=await r.blob();cache.set(u,await new Promise(res=>{const f=new FileReader;f.onload=()=>res(f.result);f.readAsDataURL(b)}))}o[k]=cache.get(u)}catch(e){missing++}}
const data=JSON.stringify(s),filename='little-universe-backup.json';
if(downloads){await downloads.save({filename,data})}else{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));l.download=filename;l.click()}return missing}
return{init,save,backup,get mode(){return mode}}
})();
