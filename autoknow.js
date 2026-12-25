/* Books marked Read and films or series marked Watched get their own Knowledge Universe entry. */
const AUTOKNOW=(function(){
const finished=x=>x.t==='book'?x.shelf==='Read':x.t==='film'&&x.status==='Watched';
/* true while nothing has been written into an automatic entry */
const untouched=k=>!k.desc&&!k.thoughts&&!k.res&&!k.tags&&!k.topic&&!k.important&&!k.img&&!(k.photos||[]).length&&(k.links||[]).every(i=>i===k.auto)&&!(k.blocks||[]).some(b=>String(b.v||'').trim()||(b.photos||[]).length);
const category=x=>{const c=x.t==='book'?'Books I Read':x.cat==='Documentary'?'Documentaries':'Movies I Watched';return cat('know').includes(c)?c:cat('know')[0]};
function sync(){let changed=false;DB.knowAuto??=[];
 /* moved back or removed: take the entry away again, unless something was written in it */
 for(const k of of('know').filter(k=>k.auto)){const x=get(k.auto);if(x&&finished(x))continue;DB.knowAuto=DB.knowAuto.filter(i=>i!==k.auto);
  if(untouched(k)&&!of('know').some(o=>o.links?.includes(k.id))){DB.items=DB.items.filter(i=>i!==k);changed=true}}
 for(const x of DB.items.filter(finished)){if(DB.knowAuto.includes(x.id))continue;DB.knowAuto.push(x.id);changed=true;
  /* an entry already written about it counts, so there is never a second one */
  if(of('know').some(k=>k.links?.includes(x.id)))continue;
  DB.items.push({id:'k-'+x.id,t:'know',made:stamp(),auto:x.id,title:x.title||'',cat:category(x),date:(x.t==='book'?x.finished:x.date)||today(),topic:'',tags:'',source:x.author||x.director||x.title||'',desc:'',links:[x.id],blocks:[{k:'text',v:''}]})}
 return changed}
const draw=render;render=function(){if(ready&&sync())save();return draw.apply(this,arguments)};
if(ready)render();
return{untouched}
})();
