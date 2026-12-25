/* The two notebooks: list pages and the page you write on. */
const longDate=d=>d?new Date(d+'T12:00').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'';
const PROMPTS7=['Today I am grateful for…','Three things that made me smile today…','A person I appreciate…','Something beautiful that happened today…','Something I love about my life…','Today’s little happiness…','A positive thought for tomorrow…'];
const STICKERS=['✦','❦','⚜︎','♛','♡','✨','🌹','🍷','🥂','🕯️','☕','📖','🌙','⭐','🗝️','🤍','🌿','🕊️'];
const LAYOUTS={stack:'One under another',side:'Side by side',collage:'Collage',polaroid:'Scattered polaroids'},FRAMES={none:'No frame',polaroid:'Polaroid',tape:'Washi tape',blush:'Burgundy border',lace:'Lace'},SIZES=['S','M','L','Full'];
let cur=null,isNew=false,dirty=null,turn='open',picked=-1,drag=null;
const SHELF={entry:'journal',grat:'gratitude',know:'knowledge'};
const nbPage=()=>SHELF[cur?.t||S.args?.[0]]||'journal';
const photosOf=x=>(x.blocks||[]).flatMap(b=>b.photos||[]);
function sync(o){o.text=[...Object.values(o.answers||{}),...(o.blocks||[]).map(b=>b.v),...photosOf(o).map(p=>p.cap)].filter(Boolean).join('\n');o.img=photosOf(o)[0]?.src||''}
/* turn entries written before the notebooks into notebook pages, keeping every word and photo */
function toPage(x){if((x.t!=='entry'&&x.t!=='grat')||x.blocks)return;const img=x.img?[{k:'photos',layout:'stack',photos:[{src:x.img,cap:'',size:'L',frame:'polaroid'}]}]:[];
if(x.t==='entry')x.blocks=[{k:'text',v:x.text||''},...img];
else{x.answers={p1:[x.g1,x.g2,x.g3,x.g4,x.g5].filter(Boolean).join('\n')};x.blocks=[{k:'text',v:x.note||''},...img];['g1','g2','g3','g4','g5','note'].forEach(k=>delete x[k])}
x.stickers??=[];sync(x)}
const upgradeOld=upgrade;upgrade=function(){upgradeOld();DB.items.forEach(toPage)};
/* ---------- open, edit and view all lead to the page ---------- */
const editForm=edit;edit=function(t,id,preset={}){const x=id&&get(id),type=x?x.t:t;if(!SHELF[type])return editForm(t,id,preset);
if(!x)pending=preset;
turn='open';if(x)return location.hash='page/'+x.id;const d=preset.date||today(),same=type==='grat'&&of('grat').find(g=>g.date===d);location.hash=same?'page/'+same.id:'new/'+type+'/'+d+'/'+uid()};
const viewCard=view;view=function(x){SHELF[x.t]?edit(x.t,x.id):viewCard(x)};
/* ---------- the two notebook shelves ---------- */
const preview=x=>`<button class="leaf" data-a="view" data-id="${x.id}">${x.img?`<img src="${esc(x.img)}" alt="">`:''}<span class="meta">${esc(longDate(x.date))} ${esc(showMood(x.mood||'').split(' ')[0])}</span><h3>${esc(x.title||(x.t==='grat'?'A grateful day':'Untitled page'))}</h3><span class="peek">${esc((x.text||'').slice(0,110))}</span></button>`;
C.entry=preview;C.grat=preview;
function shelf(type,list){const months=uniq(newest(of(type)).map(x=>(x.date||'').slice(0,7)));
return`<div class="covers">${months.map(m=>`<button class="cover ${type} ${S.f===m?'on':''}" data-a="filt" data-v="${S.f===m?'All':m}"><i>${type==='grat'?'❦':'✦'}</i><b>${mName(m)}</b><small>${inMonth(type,m).length} pages</small></button>`).join('')}</div>${list.length?`<div class="leaves ${type}">${list.map(preview).join('')}</div>`:'<div class="empty">A blank page is waiting for you ♡</div>'}`}
const listFor=type=>newest(of(type)).filter(x=>match(x)&&(!S.f||S.f==='All'||(x.date||'').startsWith(S.f)||x.cat===S.f||x.mood===S.f)&&(!S.day||x.date===S.day));
const marks=type=>d=>{const x=of(type).find(x=>x.date===d);return x?showMood(x.mood||'').split(' ')[0]||(type==='grat'?'❦':'♡'):''};
const hero=(type,title,line,label)=>`<div class="hero ${type}"><div><p class="hand">${line}</p><h1>${title}</h1><button class="btn fill" data-a="add" data-t="${type}" data-pre="{}">${label}</button></div></div>`;
P.journal=()=>hero('entry','My Journal','dear diary…','✎ New Entry')+`<div class="desk"><div>${calendar(marks('entry'))}</div><div>${tools(uniq([...cat('journal'),...of('entry').map(x=>x.mood)]))}</div></div>`+shelf('entry',listFor('entry'));
P.gratitude=()=>{const m=inMonth('grat',S.month),lines7=k=>m.flatMap(x=>lines(x.answers?.[k]).map(l=>[x.date,l])).slice(0,6);
return hero('grat','My Little Gratitude Notebook','a soft place for thankful days','❦ Today’s page')+`<div class="desk"><div>${calendar(marks('grat'))}</div><div>${tools()}<h2>${mName(S.month)} recap</h2>${stats([['Grateful days',new Set(m.map(x=>x.date)).size],['Photos',m.reduce((s,x)=>s+photosOf(x).length,0)],['Most frequent mood',topOf(m.map(x=>x.mood))]])}${[['p5','Little happinesses'],['p0','Grateful for'],['p2','People I appreciate']].map(([k,h])=>lines7(k).length?`<h3 style="margin-top:12px">${h}</h3>${lines7(k).map(([d,l])=>`<p><span class="meta">${d.slice(8)} · </span>${esc(l)}</p>`).join('')}`:'').join('')}</div></div>`+shelf('grat',listFor('grat'))+sub('Little Things That Made Me Happy',add('joy','Add'))+listOf('joy',null,'Tiny joys belong here.')};
/* ---------- the page you write on ---------- */
function openPage(){const key=location.hash.slice(1),[kind,a,b,c]=key.split('/');
if(!cur||cur.key!==key){isNew=kind==='new';let item;
if(isNew){item=get(c)||{id:c,t:a,made:stamp(),title:'',date:b,mood:'',cat:a==='entry'?cat('journal')[0]:a==='know'?cat('know')[0]:'',tags:'',blocks:[{k:'text',v:''}],answers:{},stickers:[],img:'',text:''};if(a==='know'&&!get(c))Object.assign(item,{topic:'',desc:'',thoughts:'',source:'',res:'',links:[],...knowPreset()})}else item=get(a);
if(!item){cur=null;location.hash=SHELF[a]||'journal';return}toPage(item);cur={key,id:item.id,t:item.t,draft:item};picked=-1}
drawPage()}
const model=()=>get(cur.id)||cur.draft;
function touch(){const o=model();sync(o);if(!get(o.id))DB.items.push(o);clearTimeout(dirty);dirty=setTimeout(flushPage,1200);pageStatus('typing')}
function flushPage(){if(dirty){clearTimeout(dirty);dirty=null;save()}}
function pageStatus(s,msg){const el=$('#saved');if(el)el.textContent=s==='typing'?'writing…':s==='saving'?'saving…':s==='saved'?(dirty?'writing…':'✓ Saved to your notebook'):(msg||'Not saved yet. Tap Save to retry.')}
const opts=(list,v)=>list.map(([k,l])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(l)}</option>`).join('');
const jb=(j,label,attr='',name='')=>`<button type="button" class="tool" data-j="${j}" ${attr} ${name?`aria-label="${name}" title="${name}"`:''}>${label}</button>`;
const adders=i=>`<div class="gap">${jb('text','＋ writing',`data-i="${i}"`)}<label class="tool">＋ photos<input type="file" accept="image/*" multiple hidden data-up="${i}"></label></div>`;
function block(b,i,n){const move=`${jb('up','↑',`data-i="${i}" ${i?'':'disabled'}`,'Move up')}${jb('down','↓',`data-i="${i}" ${i<n-1?'':'disabled'}`,'Move down')}${jb('cut','✕',`data-i="${i}"`,'Remove this part')}`;
if(b.k!=='photos'&&b.k!=='text')return richBlock(b,i,move);
if(b.k==='text')return`<div class="blk"><div class="ctl">${move}</div><textarea class="ruled" data-f="v" data-i="${i}" rows="3" placeholder="Write here…" aria-label="Writing">${esc(b.v)}</textarea></div>`;
return`<div class="blk"><div class="ctl"><select data-f="layout" data-i="${i}" aria-label="Photo layout">${opts(Object.entries(LAYOUTS),b.layout)}</select><label class="tool">＋<input type="file" accept="image/*" multiple hidden data-up="${i}" data-into="1"></label>${move}</div>
<div class="photos ${b.layout}">${b.photos.map((p,j)=>`<figure class="sz${p.size} fr-${p.frame}"><img src="${esc(p.src)}" alt="${esc(p.cap||'My photo')}"><input class="cap" data-f="cap" data-i="${i}" data-p="${j}" value="${esc(p.cap)}" placeholder="a little caption…" aria-label="Caption"><div class="ctl">${jb('pl','←',`data-i="${i}" data-p="${j}"`,'Move photo earlier')}${jb('pr','→',`data-i="${i}" data-p="${j}"`,'Move photo later')}<select data-f="size" data-i="${i}" data-p="${j}" aria-label="Photo size">${opts(SIZES.map(s=>[s,s]),p.size)}</select><select data-f="frame" data-i="${i}" data-p="${j}" aria-label="Frame">${opts(Object.entries(FRAMES),p.frame)}</select>${jb('crop','✂',`data-i="${i}" data-p="${j}"`,'Crop or resize')}<label class="tool" title="Replace photo">⟳<input type="file" accept="image/*" hidden data-up="${i}" data-swap="${j}"></label>${jb('rm','✕',`data-i="${i}" data-p="${j}"`,'Remove photo')}</div></figure>`).join('')}</div></div>`}
function drawPage(){const o=model();if(o.t==='know'){drawKnow(o);turn='';document.querySelectorAll('textarea.ruled').forEach(grow);return}const g=o.t==='grat',list=[...of(o.t)].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||a.made-b.made),at=list.findIndex(x=>x.id===o.id),prev=at<0?list[list.length-1]:list[at-1],next=at<0?null:list[at+1];
$('#main').innerHTML=`<div class="nbbar"><a class="btn sm" href="#${g?'gratitude':'journal'}">← All pages</a><span id="saved" role="status">${get(o.id)?'✓ Saved to your notebook':'A fresh blank page'}</span><span class="row">${jb('save','Save')}${get(o.id)?`<button class="tool" data-kfrom="${o.id}">✦ Save knowledge</button>`:''}${get(o.id)?`<button class="tool" data-a="del" data-id="${o.id}">Delete page</button>`:''}<button class="tool" data-a="add" data-t="${o.t}" data-pre="{}">${g?'Today’s page':'New Entry'}</button></span></div>
<div class="book ${g?'grat':'entry'}"><article class="sheet ${turn}" id="sheet"><div class="deco-top" aria-hidden="true">${g?'❦ ♡ ❦':'— ✦ —'}</div>
<input class="date" type="date" data-f="date" value="${esc(o.date)}" aria-label="Date"><p class="hand">${esc(longDate(o.date))}</p>
<input class="title" data-f="title" value="${esc(o.title)}" placeholder="${g?'Name this grateful day…':'Give this page a title…'}" aria-label="Title">
<div class="pmeta"><select data-f="mood" aria-label="Mood">${opts([['','Mood…'],...MOODS.map(m=>[m,showMood(m)])],o.mood)}</select>${g?'':`<select data-f="cat" aria-label="Category">${opts(uniq([...cat('journal'),o.cat]).map(c=>[c,c]),o.cat)}</select>`}<input data-f="tags" value="${esc(o.tags)}" placeholder="#tags" aria-label="Tags"></div>
${g?PROMPTS7.map((q,i)=>`<label class="prompt"><span class="hand">${q}</span><textarea class="ruled" data-f="answer" data-p="${i}" rows="${i===1?3:2}">${esc(o.answers?.['p'+i])}</textarea></label>`).join('')+'<p class="hand prompt">My reflections & photos ♡</p>':''}
${o.blocks.map((b,i)=>adders(i)+block(b,i,o.blocks.length)).join('')}${adders(o.blocks.length)}
${o.stickers.map((s,i)=>`<div class="sticker ${picked===i?'picked':''}" data-s="${i}" style="left:${+s.x}%;top:${+s.y}px;font-size:${+s.s}px" tabindex="0" role="button" aria-label="Sticker ${esc(s.e)}">${esc(s.e)}${picked===i?`<span class="ctl">${jb('big','＋','','Bigger')}${jb('small','－','','Smaller')}${jb('unstick','✕','','Remove sticker')}</span>`:''}</div>`).join('')}
</article></div>
<div class="tray" aria-label="Stickers">${STICKERS.map(e=>jb('stick',e,`data-e="${e}"`,'Add sticker '+e)).join('')}</div>
<div class="row between turner">${prev?jb('go','‹ Earlier page',`data-id="${prev.id}" data-dir="back"`):'<span></span>'}${next?jb('go','Later page ›',`data-id="${next.id}" data-dir="fwd"`):'<span></span>'}</div>`;
turn='';document.querySelectorAll('textarea.ruled').forEach(grow)}
function grow(t){t.style.height='auto';t.style.height=Math.ceil(t.scrollHeight/32)*32+'px'}
document.addEventListener('click',e=>{if(!cur||!$('#sheet'))return;const b=e.target.closest('[data-j]');
if(!b){if(picked>-1&&!e.target.closest('.sticker')){picked=-1;drawPage()}return}
const o=model(),{j,i,p,e:emoji,id,dir}=b.dataset,n=+i,bl=o.blocks[n],swap=(a,x,y)=>{if(a[x]&&a[y])[a[x],a[y]]=[a[y],a[x]]};
if(j==='save'){clearTimeout(dirty);dirty=null;touch();return flushPage()}
if(j==='go'){flushPage();turn=dir;location.hash='page/'+id;return}
if(j==='text')o.blocks.splice(n,0,{k:b.dataset.k||'text',v:''});
else if(j==='up')swap(o.blocks,n,n-1);else if(j==='down')swap(o.blocks,n,n+1);
else if(j==='cut'){if((bl.v||bl.photos?.length)&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Remove?';return}o.blocks.splice(n,1)}
else if(j==='pl')swap(bl.photos,+p,+p-1);else if(j==='pr')swap(bl.photos,+p,+p+1);
else if(j==='crop'){const ph=bl.photos[+p];return cropper(ph.src,src=>{ph.src=src;touch();drawPage()})}
else if(j==='rm'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Remove?';return}bl.photos.splice(+p,1);if(!bl.photos.length)o.blocks.splice(n,1)}
else if(j==='stick'){const r=$('#sheet').getBoundingClientRect();o.stickers.push({e:emoji,x:74-(o.stickers.length%5)*9,y:Math.round(Math.max(16,Math.min(r.height-70,-r.top+140))),s:44});picked=o.stickers.length-1}
else if(j==='big'||j==='small'){const s=o.stickers[picked];s.s=Math.max(22,Math.min(120,s.s+(j==='big'?10:-10)))}
else if(j==='unstick'){o.stickers.splice(picked,1);picked=-1}
touch();drawPage()});
function field(el){if(!cur||!el.dataset.f||!el.closest('#sheet'))return;const o=model(),{f,i,p}=el.dataset,v=el.value;
if(f==='v'){o.blocks[i].v=v;if(el.tagName==='TEXTAREA')grow(el)}
else if(f==='li'){const l=o.blocks[i].v.split('\n');l[p]=v;o.blocks[i].v=l.join('\n')}else if(f==='answer'){o.answers={...o.answers,['p'+p]:v};grow(el)}
else if(f==='cap'||f==='size'||f==='frame'){o.blocks[i].photos[p][f]=v;if(f!=='cap')el.closest('figure').className=`sz${o.blocks[i].photos[p].size} fr-${o.blocks[i].photos[p].frame}`}
else if(f==='layout'){o.blocks[i].layout=v;el.closest('.blk').querySelector('.photos').className='photos '+v}
else{if(f==='date'&&!v)return;o[f]=el.type==='checkbox'?el.checked:v;if(el.tagName==='TEXTAREA')grow(el);if(f==='date')el.nextElementSibling.textContent=longDate(v)}
touch()}
document.addEventListener('input',e=>field(e.target));
document.addEventListener('change',async e=>{const el=e.target;if(!el.dataset.up)return field(el);if(!cur||!el.files.length)return;
const o=model(),at=+el.dataset.up,into=el.dataset.into,files=[...el.files],added=[];pageStatus('typing');
if(el.dataset.swap!==undefined){try{o.blocks[at].photos[+el.dataset.swap].src=await shrink(files[0]);touch();drawPage()}catch(err){toast('That picture could not be read.')}return}
addToPage(o,at,into,files)});
async function addToPage(o,at,into,files){const added=[];
for(const f of files){try{added.push({src:await shrink(f),cap:'',size:files.length>1?'M':'L',frame:'polaroid'})}catch(err){toast('One picture could not be read. Try a JPG or PNG.')}}
if(!added.length||!cur||cur.id!==o.id)return;
if(into)o.blocks[at].photos.push(...added);else o.blocks.splice(at,0,{k:'photos',layout:added.length>2?'collage':added.length>1?'side':'stack',photos:added});
touch();drawPage()}
/* drop pictures anywhere on the page: onto a photo group, between paragraphs, or at the end */
function dropOnPage(target,files){const o=model(),gap=target.closest('.gap'),blk=target.closest('.blk');let at=o.blocks.length,into='';
if(gap)at=+gap.querySelector('[data-up]').dataset.up;else if(blk){const n=[...document.querySelectorAll('#sheet .blk')].indexOf(blk);if(o.blocks[n].k==='photos'){at=n;into=1}else at=n+1}
addToPage(o,at,into,files)}
/* stickers can be dragged anywhere on the page */
document.addEventListener('pointerdown',e=>{const el=e.target.closest('.sticker');if(!el||e.target.closest('[data-j]'))return;e.preventDefault();const r=el.parentElement.getBoundingClientRect(),b=el.getBoundingClientRect();drag={el,i:+el.dataset.s,r,dx:e.clientX-b.left,dy:e.clientY-b.top,x:e.clientX,y:e.clientY,moved:false};el.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true;if(!drag.moved)return;const{r,el}=drag;drag.px=Math.max(0,Math.min(92,(e.clientX-drag.dx-r.left)/r.width*100));drag.py=Math.max(0,Math.min(r.height-40,e.clientY-drag.dy-r.top));el.style.left=drag.px+'%';el.style.top=drag.py+'px'});
document.addEventListener('pointerup',()=>{if(!drag)return;const{i,moved,px,py}=drag;drag=null;if(moved){Object.assign(model().stickers[i],{x:Math.round(px*10)/10,y:Math.round(py)});touch()}else{picked=i;setTimeout(drawPage)}});
document.addEventListener('keydown',e=>{const el=e.target.closest?.('.sticker');if(el&&e.key==='Enter'){picked=+el.dataset.s;drawPage()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushPage()});
addEventListener('beforeunload',e=>{if(dirty){flushPage();e.preventDefault()}});
addEventListener('hashchange',()=>{if(page!=='page'&&page!=='new')cur=null});
