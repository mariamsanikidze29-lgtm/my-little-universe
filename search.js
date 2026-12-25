/* Search-and-add for My Bookshelf and My Cinema Diary.
   Asks Claude to search the web; nothing is saved until you press Add. */
const SEARCH=(function(){
const blank=()=>({q:'',kind:'Movie',list:[],sources:[],msg:'',busy:false,ctl:null,added:{}});
const st={book:blank(),film:blank()};
const GENRES=()=>cat('genre');
const ERR={not_granted:'Search needs your permission to use Claude. You can still add entries by hand.',sampling_disabled:'Search needs your permission to use Claude. You can still add entries by hand.',
 rate_limited:'Claude is busy or your usage limit is reached. Please try again later.',none:'Web search is not available here. You can still add entries by hand.'};
const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const web=u=>{if(!/^https?:\/\//i.test(u||''))return'';try{return new URL(u).href}catch(e){return''}};
const str=(v,n=200)=>(Array.isArray(v)?v.join(', '):String(v??'')).trim().slice(0,n);
const num=v=>{const n=parseInt(v,10);return n>0?String(n):''};
/* a match needs the same title; author, year and type only separate entries when both sides have them */
function dupe(t,r){const same=(a,b)=>!norm(a)||!norm(b)||norm(a)===norm(b);
 return of(t).find(x=>{const titles=[x.title,x.orig].map(norm).filter(Boolean);if(![r.title,r.orig].map(norm).filter(Boolean).some(n=>titles.includes(n)))return false;
  return t==='book'?same(x.author,r.author):x.kind===r.kind&&same(x.year,r.year)})}
const STATUSES=(t,r)=>t==='book'?BOOKS.map(v=>[v,v]):r.kind==='TV series'?[['Want to Watch','Want to Watch'],['Currently Watching','Currently Watching Series'],['Watched','Completed Series'],['On Hold','On Hold'],['Abandoned','Abandoned']]:['Want to Watch','Currently Watching','Watched','On Hold','Abandoned'].map(v=>[v,v]);
function mover(t,id){const x=get(id);if(!x)return'';const now=t==='book'?x.shelf:x.status;
 return`<label class="sr-move"><span>${t==='book'?'Move to shelf':'Change status'}</span><select class="field sr-moveto" data-id="${x.id}">${uniq([...STATUSES(t,x).map(p=>p[0]),now]).map(v=>`<option value="${esc(v)}" ${v===now?'selected':''}>${esc(STATUSES(t,x).find(p=>p[0]===v)?.[1]||v)}</option>`).join('')}</select></label>`}
/* a date filled in by moving an entry is removed again if the entry is moved back */
function move(id,v){const x=get(id);if(!x)return;const book=x.t==='book',key=book?'finished':'date',done=book?'Read':'Watched';
 x[book?'shelf':'status']=v;
 if(v===done){if(!x[key]){x[key]=today();x.autoDate=x[key]}}else if(x.autoDate&&x[key]===x.autoDate){x[key]='';delete x.autoDate}
 save();render();toast(book?'Moved to the shelf you chose ♡':'Status changed ♡')}
function result(t,r,i){const have=dupe(t,r),id=st[t].added[i]||have?.id;
 return`<li class="sr">${r.art&&!id?`<img class="sr-art" src="${r.art.src}" alt="">`:get(id)?.img?`<img class="sr-art" src="${esc(get(id).img)}" alt="">`:`<div class="ph-cover mini-cover" aria-hidden="true"><i>✦</i><b data-noi18n>${esc(r.title)}</b></div>`}<div class="sr-body">
<h3 data-noi18n>${esc(r.title)}</h3>${r.orig&&r.orig!==r.title?`<p class="meta" data-noi18n>${esc(r.orig)}</p>`:''}
<p class="meta">${[t==='film'?r.kind:'',r.author,r.year,r.genre].filter(Boolean).map(esc).join(' · ')}</p>
${r.director?`<p class="meta"><span>Director or creator</span>: <span data-noi18n>${esc(r.director)}</span></p>`:''}${r.cast?`<p class="meta"><span>Cast</span>: <span data-noi18n>${esc(r.cast)}</span></p>`:''}
${r.pages?`<p class="meta"><span>Total pages</span>: ${esc(r.pages)}</p>`:''}${r.isbn?`<p class="meta">ISBN: ${esc(r.isbn)}</p>`:''}${r.seasons?`<p class="meta"><span>Seasons</span>: ${esc(r.seasons)}</p>`:''}${r.imdb?`<p class="meta"><span>IMDb rating (please verify)</span>: ${esc(r.imdb)}</p>`:''}
<p class="text" data-noi18n>${esc(r.desc)}</p>
${r.url?`<p><a class="sr-link" href="${esc(r.url)}" target="_blank" rel="noopener"><span>Verify source</span> ↗ <small data-noi18n>${esc(new URL(r.url).hostname)}</small></a></p>`:'<p class="meta">No source link for this result. Please check it before adding.</p>'}
<div class="row">${id?`<span class="meta">✓ <span>In your library</span></span>${mover(t,id)}<button type="button" class="btn sm" data-srch="open" data-id="${id}">Open</button><button type="button" class="btn sm" data-srch="cover" data-id="${id}">${t==='book'?'Upload cover':'Upload poster'}</button><button type="button" class="btn sm" data-art="${id}">✦ Create artwork</button>`
:`<select class="field sr-status" data-i="${i}" aria-label="Status">${STATUSES(t,r).map(([v,l])=>`<option value="${esc(v)}" ${r.status===v?'selected':''}>${esc(l)}</option>`).join('')}</select><button type="button" class="btn fill sm" data-srch="add" data-t="${t}" data-i="${i}">+ Add</button><button type="button" class="btn sm" data-artr="${t}:${i}">✦ Create artwork</button>`}</div></div></li>`}
function inner(t){const s=st[t];
 return`${s.busy?'<p class="meta" role="status"><span>Searching the web… this can take up to a minute.</span> <button type="button" class="btn sm" data-srch="stop" data-t="'+t+'">Cancel</button></p>':''}${s.msg?`<p class="meta" role="status">${s.msg}</p>`:''}
${s.list.length?`<button type="button" class="btn sm sr-back" data-srch="clear" data-t="${t}">← Back</button><p class="meta">Results come from a web search and can be wrong. Check the source before adding.</p><ul class="sr-list">${s.list.map((r,i)=>result(t,r,i)).join('')}</ul>`:''}
${s.sources.length?`<details class="sr-src"><summary>Pages used by the search</summary>${s.sources.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener" data-noi18n>${esc(x.title||x.url)}</a>`).join('')}</details>`:''}
${s.list.length?`<button type="button" class="btn sm" data-srch="clear" data-t="${t}">← Back</button>`:''}`}
const panel=t=>{const s=st[t];return`<section class="srch" data-t="${t}"><h2>${t==='book'?'Find a book':'Find a movie or series'}</h2>
<form class="row srch-form" data-t="${t}"><input class="field" name="q" maxlength="120" required value="${esc(s.q)}" placeholder="${t==='book'?'Title or author…':'Movie or series title…'}" aria-label="${t==='book'?'Title or author…':'Movie or series title…'}">
${t==='film'?`<select class="field" name="kind" aria-label="Type">${['Movie','TV series'].map(k=>`<option value="${k}" ${s.kind===k?'selected':''}>${k}</option>`).join('')}</select>`:''}<button class="btn fill" ${s.busy?'disabled':''}>Search the web</button></form>
<div id="srch-${t}" aria-live="polite">${inner(t)}</div></section>`};
function paint(t){const el=$('#srch-'+t);if(el)el.innerHTML=inner(t);const b=document.querySelector(`.srch-form[data-t=${t}] button`);if(b)b.disabled=st[t].busy}
function prompt(t,q,kind){const ka=I18N.lang==='ka';
 const fields=t==='book'?'"title" (original or best-known title, not translated unless the query is in Georgian and a Georgian edition exists), "orig" (original title if different), "author", "year" (first publication), "genre", "isbn", "pages"'
  :`"title", "orig" (original title if different), "year" (release year), "genre" (prefer one of: ${GENRES().join(', ')}), "director" (director, or creator for a series), "cast" (up to 5 names, comma separated), "seasons" (series only), "imdb" (IMDb rating only if a page you found states it)`;
 return`Search the web for ${t==='book'?'books':kind==='TV series'?'TV series':'movies'} matching this query (a title${t==='book'?' or an author':''}, possibly in Georgian or English): ${JSON.stringify(q)}.
Return ONLY a JSON array of at most 6 real matches, best first. Each object has: ${fields}, "desc" (1-3 sentences in your own words, in ${ka?'Georgian':'English'}), "url" (the address of a page you actually found that confirms this item).
Use "" for anything you could not confirm. Never guess or invent an item, ISBN, rating or address. If nothing matches, return [].`}
/* Without Claude (own hosting) the search uses free public catalogues; no key is needed. */
const getJSON=async(u,signal)=>{const r=await fetch(u,{signal});if(!r.ok)throw{code:'http'};return r.json()};
const plain=h=>new DOMParser().parseFromString(String(h||''),'text/html').body.textContent||'';
const art=u=>u?{src:u.replace(/^http:/,'https:'),ai:false}:undefined;
/* a Georgian book title is first turned into its English one through Wikipedia */
async function english(q,signal){if(!/[\u10A0-\u10FF]/.test(q))return'';
 try{const d=await getJSON('https://ka.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=5&prop=langlinks&lllang=en&lllimit=max&gsrsearch='+encodeURIComponent(q),signal);
  const hit=Object.values(d.query?.pages||{}).sort((x,y)=>x.index-y.index).find(p=>p.langlinks?.length);return hit?hit.langlinks[0]['*'].replace(/\s*\([^)]*\)$/,''):''}catch(e){if(signal.aborted)throw e;return''}}
async function books(q,signal){q=await english(q,signal)||q;const d=await getJSON('https://openlibrary.org/search.json?limit=6&fields=key,title,author_name,first_publish_year,isbn,number_of_pages_median,cover_i&q='+encodeURIComponent(q),signal);
 return(d.docs||[]).map(b=>({title:b.title,author:(b.author_name||[]).slice(0,3),year:b.first_publish_year,isbn:b.isbn?.[0],pages:b.number_of_pages_median,url:'https://openlibrary.org'+b.key,art:art(b.cover_i&&'https://covers.openlibrary.org/b/id/'+b.cover_i+'-M.jpg')}))}
async function wiki(q,series,signal){const ka=/[\u10A0-\u10FF]/.test(q),lang=ka?'ka':'en',word=series?(ka?'სერიალი':'television series'):(ka?'ფილმი':'film');
 const ask=s=>getJSON('https://'+lang+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=10&prop=pageimages|extracts|description|info&inprop=url&exintro=1&explaintext=1&exsentences=3&exlimit=max&piprop=thumbnail&pithumbsize=400&pilicense=any&gsrsearch='+encodeURIComponent(s),signal);
 let d=await ask(q+' '+word);if(!d.query)d=await ask(q);
 const ok=p=>{const text=(p.description||'')+' '+(p.extract||'').slice(0,200);return ka?text.includes(word):series?/series|sitcom|drama/i.test(p.description||text):/\bfilm\b|\bmovie\b/i.test(p.description||text)&&!/series|director|actor|actress|festival/i.test(p.description||'')};
 return Object.values(d.query?.pages||{}).sort((a,b)=>a.index-b.index).filter(ok).slice(0,6).map(p=>({title:p.title.replace(/\s*\([^)]*\)$/,''),year:((p.description||'')+' '+(p.extract||'')).match(/\b(19|20)\d\d\b/)?.[0],desc:p.extract,url:p.fullurl,art:art(p.thumbnail?.source)}))}
async function shows(q,signal){const d=await getJSON('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q),signal);
 return d.slice(0,6).map(({show:x})=>({title:x.name,year:x.premiered?.slice(0,4),genre:(x.genres||[])[0],desc:plain(x.summary),url:x.url,art:art(x.image?.medium)}))}
const publicSearch=(t,q,kind,signal)=>t==='book'?books(q,signal):kind!=='TV series'?wiki(q,false,signal):/[\u10A0-\u10FF]/.test(q)?wiki(q,true,signal):shows(q,signal);
async function run(t){const s=st[t];s.ctl?.abort();const ctl=s.ctl=new AbortController();Object.assign(s,{busy:true,msg:'',list:[],sources:[],added:{}});paint(t);
 try{const sample=await window.claude?.use?.('sample');const lim=sample&&await sample.limits().catch(()=>null);
  let data,res={};
  if(sample&&lim?.webSearch){res=await sample(prompt(t,s.q,s.kind),{webSearch:true,signal:ctl.signal});
   const txt=res.text;data=JSON.parse(txt.slice(txt.indexOf('['),txt.lastIndexOf(']')+1))}
  else data=await publicSearch(t,s.q,s.kind,ctl.signal);
  if(ctl!==s.ctl)return;
  s.list=data.filter(r=>r&&str(r.title)).slice(0,6).map(r=>({title:str(r.title),orig:str(r.orig),author:str(r.author),year:num(r.year),genre:str(r.genre,60),isbn:str(r.isbn,20),pages:num(r.pages),director:str(r.director),cast:str(r.cast,300),seasons:num(r.seasons),imdb:str(r.imdb,12),desc:str(r.desc,700),url:web(str(r.url,500)),kind:s.kind,status:t==='book'?'Want to Read':'Want to Watch',art:r.art?.src?.startsWith('https://')?r.art:undefined}));
  s.sources=(res.sources||[]).filter(x=>web(x.url)).slice(0,10);
  if(!s.list.length)s.msg='Nothing was found. Try another spelling or the original title.';
 }catch(e){if(ctl!==s.ctl)return;s.msg=e?.code==='cancelled'?'':ERR[e?.code]||'The search did not work. Please try again.'}
 s.busy=false;paint(t)}
function addResult(t,i){const s=st[t],r=s.list[i];if(!r)return;if(dupe(t,r)){toast('This is already in your library.');return paint(t)}
 const base={t,id:uid(),made:stamp(),title:r.title,orig:r.orig,year:r.year,desc:r.desc,link:r.url,photos:[],img:''};
 const x=t==='book'?{...base,author:r.author,cat:r.genre,isbn:r.isbn,pages:r.pages,page:'',shelf:r.status,rating:'',review:'',quotes:'',note:'',started:r.status==='Currently Reading'?today():'',finished:r.status==='Read'?today():''}
  :{...base,kind:r.kind,status:r.status,cat:GENRES().find(g=>norm(g)===norm(r.genre))||r.genre,director:r.director,cast:r.cast,seasons:r.seasons,season:'',episode:'',total:'',rating:'',review:'',quotes:'',note:'',colls:[],date:r.status==='Watched'?today():'',imdb:r.imdb};
 if(r.art)ARTGEN.put(x,r.art.src,r.art.ai);
 DB.items.push(x);s.added[i]=x.id;save();render();toast('Added to your library ♡')}
document.addEventListener('submit',e=>{const f=e.target.closest('.srch-form');if(!f)return;e.preventDefault();const t=f.dataset.t,q=f.q.value.trim();if(!q||!ready)return;st[t].q=q;if(f.kind)st[t].kind=f.kind.value;run(t)});
document.addEventListener('input',e=>{const f=e.target.closest('.srch-form');if(!f)return;const s=st[f.dataset.t];if(e.target.name==='q')s.q=e.target.value;if(e.target.name==='kind')s.kind=e.target.value});
document.addEventListener('change',e=>{const m=e.target.closest('.sr-moveto');if(m)return move(m.dataset.id,m.value);const el=e.target.closest('.sr-status');if(!el)return;const t=el.closest('.srch').dataset.t;st[t].list[el.dataset.i].status=el.value});
document.addEventListener('click',e=>{const b=e.target.closest('[data-srch]');if(!b)return;const{srch:a,t,i,id}=b.dataset;
 if(a==='add')addResult(t,+i);else if(a==='stop'){st[t].ctl?.abort();st[t].busy=false;paint(t)}else if(a==='clear'){Object.assign(st[t],{q:'',list:[],sources:[],msg:'',added:{}});const q=document.querySelector(`.srch-form[data-t=${t}] input`);if(q)q.value='';paint(t);document.querySelector(`.srch[data-t=${t}]`)?.scrollIntoView({block:'start'})}
 else if(a==='open'&&get(id))view(get(id));else if(a==='cover'&&get(id))edit(get(id).t,id)});
for(const[page_,t]of[['books','book'],['cinema','film']]){const original=P[page_];P[page_]=()=>{const h=original(),i=h.indexOf('<div class="row" style="margin:16px 0 10px">');return i<0?h+panel(t):h.slice(0,i)+panel(t)+h.slice(i)}}
const en={s:['Find a book','Find a movie or series','Title or author…','Movie or series title…','Search the web','Searching the web… this can take up to a minute.','Results come from a web search and can be wrong. Check the source before adding.','Pages used by the search','Clear results','Verify source','No source link for this result. Please check it before adding.','In your library','Upload cover','Upload poster','Director or creator','Cast','Seasons','IMDb rating (please verify)','Total pages','+ Add','Cancel','Open','On Hold','Abandoned','Currently Watching Series','Completed Series','Publication year','Genre','Source link','Short description','Type','Status',
'Search needs your permission to use Claude. You can still add entries by hand.','Claude is busy or your usage limit is reached. Please try again later.','Web search is not available here. You can still add entries by hand.','Nothing was found. Try another spelling or the original title.','The search did not work. Please try again.','This is already in your library.','Added to your library ♡'].join('|')};
const ka={s:['წიგნის ძებნა','ფილმის ან სერიალის ძებნა','სათაური ან ავტორი…','ფილმის ან სერიალის სათაური…','ინტერნეტში ძებნა','ინტერნეტში ვეძებ… ამას შეიძლება ერთ წუთამდე დასჭირდეს.','შედეგები ინტერნეტძებნიდანაა და შეიძლება მცდარი იყოს. დამატებამდე გადაამოწმე წყარო.','ძებნისას გამოყენებული გვერდები','შედეგების გასუფთავება','წყაროს გადამოწმება','ამ შედეგს წყაროს ბმული არ აქვს. დამატებამდე გადაამოწმე.','შენს ბიბლიოთეკაშია','ყდის ატვირთვა','პოსტერის ატვირთვა','რეჟისორი ან ავტორი','მსახიობები','სეზონები','IMDb შეფასება (გადაამოწმე)','გვერდების რაოდენობა','+ დამატება','გაუქმება','გახსნა','შეჩერებული','მიტოვებული','ახლა ვუყურებ სერიალს','დასრულებული სერიალი','გამოცემის წელი','ჟანრი','წყაროს ბმული','მოკლე აღწერა','ტიპი','სტატუსი',
'ძებნისთვის საჭიროა Claude-ის გამოყენების ნებართვა. ჩანაწერის ხელით დამატება მაინც შეგიძლია.','Claude დაკავებულია ან ლიმიტი ამოიწურა. სცადე მოგვიანებით.','ინტერნეტძებნა აქ მიუწვდომელია. ჩანაწერის ხელით დამატება შეგიძლია.','ვერაფერი მოიძებნა. სცადე სხვა დაწერილობა ან ორიგინალი სათაური.','ძებნა ვერ შესრულდა. სცადე თავიდან.','ეს უკვე შენს ბიბლიოთეკაშია.','დაემატა შენს ბიბლიოთეკას ♡'].join('|')};
/* keep the wording the site already uses */
{const k=ka.s.split('|'),ne=[],nk=[],have=new Set([...(typeof KA_UI==='string'?KA_UI:'').split('\n'),...(typeof KA_UI_MORE==='string'?KA_UI_MORE:'').split('\n')].map(l=>l.split('|')[0]));
 en.s.split('|').forEach((m,i)=>{if(!have.has(m)){ne.push(m);nk.push(k[i])}});I18N.add({s:ne.join('|')},{s:nk.join('|')})}
I18N.add({s:'← Back|Move to shelf|Change status|Moved to the shelf you chose ♡|Status changed ♡'},{s:'← უკან|თაროზე გადატანა|სტატუსის შეცვლა|გადავიდა არჩეულ თაროზე ♡|სტატუსი შეიცვალა ♡'})
return{dupe,panel,paint,item:(t,i)=>st[t].list[i]}
})();
