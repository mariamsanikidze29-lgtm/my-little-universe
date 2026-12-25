/* My Knowledge Universe: entries are notebook pages; connections are only the ones made or approved by hand. */
let pending={};
const knowPreset=()=>{const p={...pending};pending={};delete p.date;return p};
const COLORS=['#5B1728','#72263B','#43121F','#8A6A2F','#C6A15B','#7A4A2B','#5E6B3A','#2F4F3F','#22375A','#2E6268','#4E2A57','#9A4B32','#4A5568','#73855F','#6B4F3A','#35302E'];
const colorOf=c=>COLORS[Math.max(0,cat('know').indexOf(c))%COLORS.length];
const LINKABLE={know:'Knowledge',book:'Books',film:'Movies & series',entry:'Journal pages',grat:'Gratitude pages',learn:'Things I Learned',memory:'Memories',goal:'Goals',bucket:'Bucket list'};
const nameOf=x=>x.title||x.name||(x.t==='grat'?'Gratitude, '+x.date:x.date||'Untitled');
const tagList=x=>String(x.tags||'').split(/[,#]/).map(s=>s.trim().toLowerCase()).filter(Boolean);
/* a connection is stored once, on either end */
const linkedIds=id=>uniq([...(get(id)?.links||[]),...of('know').filter(k=>k.links?.includes(id)).map(k=>k.id)]).filter(get);
const knowFor=id=>{return '';const l=of('know').filter(k=>k.links?.includes(id));return l.length?`<p class="meta" style="margin-top:12px">Knowledge saved from this</p><div class="row">${l.map(k=>`<button class="tool" data-a="view" data-id="${k.id}">${esc(nameOf(k))}</button>`).join('')}</div>`:''};
document.addEventListener('click',e=>{const b=e.target.closest('[data-kfrom]');if(!b||!ready)return;const x=get(b.dataset.kfrom);if(!x)return;flushPage();if($('#dlg').open)$('#dlg').close();turn='open';
const c=x.t==='book'?'Books I Read':x.t==='film'?(x.cat==='Documentary'?'Documentaries':'Movies I Watched'):x.t==='entry'?'Life Lessons':'Things I Learned';
edit('know',null,{title:'What I learned from '+nameOf(x),cat:cat('know').includes(c)?c:cat('know')[0],links:[x.id],source:nameOf(x)})});
/* ---------- the notebook page ---------- */
const KINDS={h:'Heading',bul:'Bullet points',num:'Numbered list',mark:'Highlight',quote:'Quote',reflect:'Reflection'};
function richBlock(b,i,move){const ctl=`<div class="ctl"><span class="meta">${KINDS[b.k]||''}</span>${move}</div>`;
if(b.k==='h')return`<div class="blk">${ctl}<input class="kh" data-f="v" data-i="${i}" value="${esc(b.v)}" placeholder="Heading" aria-label="Heading"></div>`;
if(b.k==='bul'||b.k==='num'){const tag=b.k==='num'?'ol':'ul';return`<div class="blk">${ctl}<${tag} class="kl">${b.v.split('\n').map((v,p)=>`<li><input data-f="li" data-i="${i}" data-p="${p}" value="${esc(v)}" placeholder="Press Enter for the next point" aria-label="List item"></li>`).join('')}</${tag}></div>`}
return`<div class="blk k-${b.k}">${ctl}<textarea class="ruled" data-f="v" data-i="${i}" rows="2" placeholder="${KINDS[b.k]}…" aria-label="${KINDS[b.k]}">${esc(b.v)}</textarea></div>`}
const kadders=i=>`<div class="gap">${jb('text','＋ writing',`data-i="${i}"`)}<select class="tool kadd" data-i="${i}" aria-label="Add heading, list, highlight, quote or reflection"><option value="">＋ more…</option>${Object.entries(KINDS).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><label class="tool">＋ photos<input type="file" accept="image/*" multiple hidden data-up="${i}"></label></div>`;
document.addEventListener('change',e=>{const t=e.target;if(!t.classList.contains('kadd')||!t.value)return;model().blocks.splice(+t.dataset.i,0,{k:t.value,v:''});touch();drawPage();$(`#sheet [data-i="${t.dataset.i}"]:is(input,textarea)`)?.focus()});
const area=(f,label,o,rows=2)=>`<label class="prompt"><span class="hand">${label}</span><textarea class="ruled" data-f="${f}" rows="${rows}">${esc(o[f])}</textarea></label>`;
function suggestions(o){const have=new Set([...linkedIds(o.id),...(o.links||[])]),mine=tagList(o),topic=(o.topic||'').trim().toLowerCase();
return of('know').filter(k=>k.id!==o.id&&!have.has(k.id)&&!DB.ignored.includes([o.id,k.id].sort().join('|'))).map(k=>{const t=tagList(k).filter(t=>mine.includes(t)),why=topic&&(k.topic||'').trim().toLowerCase()===topic?'same topic':t.length?'shared tag: '+t[0]:'';return why&&{k,why}}).filter(Boolean).slice(0,5)}
function connections(o){const ids=uniq([...(o.links||[]),...linkedIds(o.id)]).filter(get),sg=get(o.id)?suggestions(o):[];
return`<div class="conn"><p class="hand">Connections</p><div class="row">${ids.map(i=>`<span class="pill"><button class="tool" data-ko="${i}">${esc(LINKABLE[get(i).t]||'')} · ${esc(nameOf(get(i)))}</button><button class="tool" data-kx="${i}" aria-label="Remove connection">✕</button></span>`).join('')||'<span class="meta">Nothing linked yet.</span>'}</div>
<select class="field" id="klink" aria-label="Link something"><option value="">＋ Link a book, film, journal page or other knowledge…</option>${Object.entries(LINKABLE).map(([t,l])=>{const list=of(t).filter(x=>x.id!==o.id&&!ids.includes(x.id));return list.length?`<optgroup label="${l}">${newest(list).map(x=>`<option value="${x.id}">${esc(nameOf(x))}</option>`).join('')}</optgroup>`:''}).join('')}</select>
${sg.length?`<p class="meta" style="margin-top:10px">Suggested. They join the map only if you approve.</p>${sg.map(s=>`<div class="row"><span>${esc(nameOf(s.k))} <em class="meta">(${esc(s.why)})</em></span><button class="tool" data-ky="${s.k.id}">Approve</button><button class="tool" data-kn="${s.k.id}">Dismiss</button></div>`).join('')}`:''}</div>`}
function drawKnow(o){$('#main').innerHTML=`<div class="nbbar"><a class="btn sm" href="#knowledge">← Knowledge Universe</a><span id="saved" role="status">${get(o.id)?'✓ Saved to your notebook':'A fresh page'}</span><span class="row">${jb('save','Save')}${get(o.id)?`<button class="tool" data-a="del" data-id="${o.id}">Delete entry</button>`:''}<button class="tool" data-a="add" data-t="know" data-pre="{}">＋ Add Knowledge</button></span></div>
<div class="book"><article class="sheet ${turn}" id="sheet"><div class="deco-top" aria-hidden="true">— ✦ —</div>
<input class="date" type="date" data-f="date" value="${esc(o.date)}" aria-label="Date added"><p class="hand">${esc(longDate(o.date))}</p>
<input class="title" data-f="title" value="${esc(o.title)}" placeholder="What did you discover?" aria-label="Title">
<div class="pmeta"><input data-f="topic" value="${esc(o.topic)}" list="topics" placeholder="Main topic" aria-label="Main topic"><datalist id="topics">${uniq(of('know').map(k=>k.topic)).map(t=>`<option value="${esc(t)}">`).join('')}</datalist><select data-f="cat" aria-label="Category">${opts(uniq([...cat('know'),o.cat]).map(c=>[c,c]),o.cat)}</select><input data-f="tags" value="${esc(o.tags)}" placeholder="Tags and keywords, comma separated" aria-label="Tags and keywords"><input data-f="source" value="${esc(o.source)}" placeholder="Source of this knowledge" aria-label="Source"></div>
<label class="inline meta"><input type="checkbox" data-f="important" ${o.important?'checked':''}> Important discovery</label>
${area('desc','Description',o)}<p class="hand prompt">My notes</p>
${o.blocks.map((b,i)=>kadders(i)+block(b,i,o.blocks.length)).join('')}${kadders(o.blocks.length)}
${area('thoughts','Personal thoughts & reflections',o)}${area('res','Links & resources (one per line)',o)}
<div class="row">${lines(o.res).filter(u=>/^https?:\/\//i.test(u)).map(u=>`<a class="btn sm" target="_blank" rel="noopener" href="${esc(u)}">${esc(u.replace(/^https?:\/\/(www\.)?/,'').slice(0,34))} ↗</a>`).join('')}</div>
${connections(o)}</article></div>`}
const refocus=(i,p)=>$(`[data-f=li][data-i="${i}"][data-p="${p}"]`)?.focus();
document.addEventListener('keydown',e=>{const el=e.target;if(el.dataset?.f!=='li'||!cur||e.isComposing)return;const o=model(),i=+el.dataset.i,p=+el.dataset.p,l=o.blocks[i].v.split('\n');
if(e.key==='Enter'){e.preventDefault();l.splice(p+1,0,'');o.blocks[i].v=l.join('\n');touch();drawPage();refocus(i,p+1)}else if(e.key==='Backspace'&&!el.value&&l.length>1){e.preventDefault();l.splice(p,1);o.blocks[i].v=l.join('\n');touch();drawPage();refocus(i,Math.max(0,p-1))}});
function unlink(a,b){for(const[x,y]of[[a,b],[b,a]]){const k=x===cur?.id?model():get(x);if(k?.links)k.links=k.links.filter(i=>i!==y)}DB.hubLinks=DB.hubLinks.filter(([p,q])=>!(p===a&&q===b||p===b&&q===a))}
document.addEventListener('change',e=>{if(e.target.id!=='klink'||!e.target.value)return;const o=model();o.links=uniq([...(o.links||[]),e.target.value]);touch();drawPage()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-kx],[data-ky],[data-kn],[data-ko],[data-ktab],[data-kcat],[data-kun]');if(!b||!ready)return;const d=b.dataset;
if(d.ko){flushPage();return view(get(d.ko))}
if(d.kx){unlink(cur.id,d.kx);touch();return drawPage()}
if(d.ky){const o=model();o.links=uniq([...(o.links||[]),d.ky]);touch();return drawPage()}
if(d.kn){DB.ignored.push([cur.id,d.kn].sort().join('|'));save();return drawPage()}
if(d.ktab){S.tab=d.ktab;return render()}
if(d.kcat!==undefined){modal('<h3>New category</h3><form><label>Name<input class="field" id="kc" required></label><div class="row" style="margin-top:14px"><button class="btn fill">Add</button><button type="button" class="btn" data-a="close">Cancel</button></div></form>');$('#dlg form').onsubmit=ev=>{ev.preventDefault();const n=$('#kc').value.trim();if(n){DB.cats.know=uniq([...cat('know'),n]);save()}$('#dlg').close();render()};return}
if(d.kun){const[a,c]=d.kun.split('|');unlink(a,c);save();return render()}

});
const upgradeBeforeKnow=upgrade;upgrade=function(){upgradeBeforeKnow();DB.hubLinks??=[];DB.ignored??=[];DB.mapPos??={}};
/* ---------- section page ---------- */
C.know=x=>card(x,[x.cat,x.topic,x.date,x.important&&'★ Discovery'],x.desc||x.text,`<div class="swatch" style="background:${colorOf(x.cat)}"></div>`);
function timeline(){S.from??='';S.to??='';S.kc??='All categories';const c=S.kc,all=c==='All categories';
const ev=[...of('know').filter(k=>(all||k.cat===c)&&!(k.auto&&AUTOKNOW.untouched(k))).map(k=>({d:k.date,id:k.id,label:k.important?'★ Important discovery':'Learned',x:k})),
...of('book').filter(b=>b.shelf==='Read'&&(all||c==='Books I Read')).map(b=>({d:b.finished,id:b.id,label:'Book finished',x:b})),
...of('film').filter(f=>f.status==='Watched'&&(all||c===(f.cat==='Documentary'?'Documentaries':'Movies I Watched'))).map(f=>({d:f.date,id:f.id,label:f.cat==='Documentary'?'Documentary watched':f.kind==='TV series'?'Series completed':'Movie watched',x:f}))]
.filter(e=>e.d&&(!S.from||e.d.slice(0,7)>=S.from)&&(!S.to||e.d.slice(0,7)<=S.to)).sort((a,b)=>b.d.localeCompare(a.d));
const first={};[...of('know')].sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(k=>{const t=(k.topic||'').trim();if(t)first[t.toLowerCase()]??={t,m:(k.date||'').slice(0,7)}});
return`<div class="row"><label style="margin:0">From<input type="month" class="field" data-s="from" value="${S.from}"></label><label style="margin:0">To<input type="month" class="field" data-s="to" value="${S.to}"></label><label style="margin:0">Category<select class="field" data-s="kc">${['All categories',...cat('know')].map(n=>`<option ${n===c?'selected':''}>${esc(n)}</option>`).join('')}</select></label></div>
${uniq(ev.map(e=>e.d.slice(0,7))).map(m=>{const nt=Object.values(first).filter(f=>f.m===m&&ev.some(e=>(e.x.topic||'').toLowerCase()===f.t.toLowerCase()));return`<h2 class="sec">${mName(m)}</h2>${nt.length?`<p class="meta">New topics explored: ${nt.map(f=>esc(f.t)).join(', ')}</p>`:''}<div class="line">${ev.filter(e=>e.d.startsWith(m)).map(e=>`<div class="card"><div><p class="meta">${e.d} · ${e.label}</p><h3>${esc(nameOf(e.x))}</h3>${e.x.thoughts?`<p class="text"><em>${esc(e.x.thoughts.slice(0,160))}</em></p>`:''}<button class="btn sm" data-a="view" data-id="${e.id}">Open</button></div></div>`).join('')}</div>`}).join('')||'<div class="empty" style="margin-top:16px">Nothing in this period yet.</div>'}`}
P.knowledge=()=>{location.replace('#home');return ''};
/* the Knowledge Universe section is switched off; saved entries stay in storage */
const knowledgePage=()=>{S.tab??='map';const k=of('know'),linked=t=>new Set(k.flatMap(x=>x.links||[]).concat(DB.items.filter(i=>i.t===t).filter(i=>linkedIds(i.id).length).map(i=>i.id)).filter(i=>get(i)?.t===t)).size;
const counts=uniq(k.map(x=>x.cat)).map(c=>[c,k.filter(x=>x.cat===c).length]).sort((a,b)=>b[1]-a[1]),recent=newest(k).slice(0,4);
return head('My Knowledge Universe','Everything I learn, collected and connected',add('know','Add Knowledge')+'<button class="btn" data-kcat>+ Category</button>')+`<div class="kstats">${stats([['Knowledge entries',k.length],['Topics explored',uniq(k.map(x=>(x.topic||'').trim().toLowerCase())).length],['Books connected',linked('book')],['Movies & series connected',linked('film')],['Added this month',inMonth('know',ym()).length]])}</div>
<div class="row tabs">${[['map','Knowledge Map'],['library','Library & Search'],['timeline','Timeline']].map(([v,l])=>`<button class="btn ${S.tab===v?'on':''}" data-ktab="${v}">${l}</button>`).join('')}</div>
${S.tab==='map'?mapHTML():S.tab==='timeline'?timeline():tools(cat('know'))+listOf('know',newest(k).filter(x=>match(x)&&is(x.cat)),k.length?'No entry matches that search.':'Add your first piece of knowledge.','mason')}
${sub('Recently Discovered')}${grid(recent,C.know,'Your newest discoveries will appear here.')}${counts.length?sub('Most explored categories')+chart(counts.slice(0,6)):''}`};
/* suggestions follow the topic and tags as they are typed */
document.addEventListener('input',e=>{if(['topic','tags'].includes(e.target.dataset?.f)&&cur?.t==='know'){const c=$('#sheet .conn');if(c)c.outerHTML=connections(model())}});
