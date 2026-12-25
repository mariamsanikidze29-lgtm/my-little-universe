/* The knowledge graph: D3 forces, zoom and drag, drawn on a canvas so it stays smooth with hundreds of points. */
const SHADES=['#5B1728','#72263B','#83253F','#43121F','#6A1B30','#8E2C47','#7A1F38','#4E1726'];
const shade=c=>SHADES[Math.max(0,cat('know').indexOf(c))%SHADES.length];
const POS=new Map();let KG=null,TF=null,hover=null;
const LABEL={cat:'Category',topic:'Topic',tag:'Tag',know:'Knowledge',book:'Book',film:'Movie / series',entry:'Journal page',grat:'Gratitude page',memory:'Memory',learn:'Thing I learned',goal:'Goal',bucket:'Bucket list'};
/* each star is painted once and then reused, so hundreds can twinkle smoothly */
const SPRITES=new Map(),SPAN=3.2;
function starPath(c,x,y,r,pts,inner){c.beginPath();for(let i=0;i<pts*2;i++){const a=i*Math.PI/pts-Math.PI/2,d=i%2?r*inner:pts>=6&&i%4===2?r*.72:r,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath()}
function canvasOf(size,paint){const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size/2);return c}
const STARS={'#5B1728':['#B0324F','#5B1728'],'#72263B':['#C2516A','#72263B'],'#C6A15B':['#FFE7A3','#C6932F'],'#43121F':['#93304A','#43121F'],'#9C7C3E':['#F0CE7E','#96701F'],'#8C4A55':['#C9737F','#7A2F42'],'#D8BF8A':['#FFE9A8','#BD8A28'],'#3D2228':['#8A4552','#3D2228'],'#F5F0E7':['#FFF6D2','#CB9833']};
const mix=(h,to,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-t)+parseInt(to.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
/* the light around a point and the point itself are painted apart, so glow can be turned up, down or off */
function sprite(color,part){const key=color+part;let s=SPRITES.get(key);if(s)return s;if(SPRITES.size>300)SPRITES.clear();
s=canvasOf(192,(c,m)=>{if(part==='star'){c.fillStyle=mix(color,'#FFF6E0',.45);starPath(c,m,m,m*.96,5,.45);c.fill()}else if(part==='halo'){const h=mix(color,'#FF2850',.3),g=c.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,h+'E6');g.addColorStop(.36,h+'9E');g.addColorStop(.62,h+'33');g.addColorStop(1,h+'00');c.fillStyle=g;c.fillRect(0,0,m*2,m*2)}
else{const g=c.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'#FFF6E0');g.addColorStop(.3,mix(color,'#FF8890',.55));g.addColorStop(.68,color);g.addColorStop(1,mix(color,'#43121F',.25));c.fillStyle=g;c.beginPath();c.arc(m,m,m,0,7);c.fill()}});
SPRITES.set(key,s);return s}
const glint=canvasOf(64,(c,m)=>{const g=c.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,226,140,.8)');g.addColorStop(1,'rgba(255,226,140,0)');c.fillStyle=g;c.fillRect(0,0,64,64);c.fillStyle='#FFFFFF';c.strokeStyle='#D9A93F';c.lineWidth=1;starPath(c,m,m,30,4,.12);c.fill();c.stroke()});
function graph(){const nodes=new Map(),raw=[],node=(id,o)=>(nodes.has(id)||nodes.set(id,{id,...o}),nodes.get(id)),know=of('know');
const item=x=>node(x.id,{label:x.t==='film'&&x.cat==='Documentary'?nameOf(x)+' (documentary)':nameOf(x),r:5,color:x.t==='book'?'#43121F':x.t==='film'?'#72263B':'#F5F0E7',kind:x.t});
for(const k of know){node(k.id,{label:nameOf(k),r:k.important?10.5:6.5,color:shade(k.cat),kind:'know'});const c='cat:'+k.cat;node(c,{label:k.cat,r:18,color:shade(k.cat),kind:'cat'});
const t=(k.topic||'').trim();if(t&&t.toLowerCase()!==k.cat.toLowerCase()){const id='topic:'+t.toLowerCase();node(id,{label:t,r:11,color:'#72263B',kind:'topic'});raw.push([k.id,id,'own'],[id,c,'own'])}else raw.push([k.id,c,'own']);
if(S.showTags)for(const tag of tagList(k)){node('tag:'+tag,{label:'#'+tag,r:4,color:'#D8BF8A',kind:'tag'});raw.push([k.id,'tag:'+tag,'tag'])}}
if(S.showMedia!==false)DB.items.filter(x=>(x.t==='book'&&x.shelf==='Read')||(x.t==='film'&&x.status==='Watched')).forEach(item);
for(const k of know)for(const id of k.links||[]){const x=get(id);if(!x)continue;if(x.t!=='know')item(x);raw.push([k.id,id,'made'])}
for(const[a,b]of DB.hubLinks){for(const i of[a,b]){const x=get(i);if(x&&x.t!=='know')item(x)}if(nodes.has(a)&&nodes.has(b))raw.push([a,b,'made'])}
const seen=new Set();let edges=raw.sort((a,b)=>(b[2]==='made')-(a[2]==='made')).filter(([a,b])=>{const k=[a,b].sort().join('|');return nodes.has(a)&&nodes.has(b)&&!seen.has(k)&&seen.add(k)});
const c=S.filterCat;if(c&&c!=='All categories'){const own=new Set(know.filter(k=>k.cat===c).map(k=>k.id)),keep=new Set([...own,'cat:'+c]);edges.forEach(([a,b])=>{if(own.has(a))keep.add(b);if(own.has(b))keep.add(a)});[...nodes.keys()].forEach(i=>keep.has(i)||nodes.delete(i));edges=edges.filter(([a,b])=>nodes.has(a)&&nodes.has(b))}
const near=new Map([...nodes.keys()].map(i=>[i,new Set()]));edges.forEach(([a,b])=>{near.get(a).add(b);near.get(b).add(a)});
nodes.forEach(n=>n.r+=Math.min(6,Math.sqrt(near.get(n.id).size)*(n.kind==='cat'?2:.9)));return{nodes,edges,near}}
function mapHTML(){const g=graph();KG={...KG,...g};queueMicrotask(mountGraph);
return`<div class="row ktools"><button class="btn fill sm" data-g="new">＋ New point</button><button class="btn sm ${S.connect?'on':''}" data-g="connect">${S.connect?'Tap two points…':'✦ Connect'}</button><button class="btn sm" data-g="in" aria-label="Zoom in">＋</button><button class="btn sm" data-g="out" aria-label="Zoom out">－</button><button class="btn sm" data-g="fit">Fit all</button><button class="btn sm" data-g="release">Rearrange</button>
<select class="field" data-s="filterCat" aria-label="Filter by category">${['All categories',...cat('know')].map(c=>`<option ${c===S.filterCat?'selected':''}>${esc(c)}</option>`).join('')}</select>
<input class="field" type="search" id="kfind" placeholder="Find a point on the map…" aria-label="Find a point on the map" value="${esc(S.find||'')}"></div>
<div class="row meta"><button class="btn sm" type="button" data-look="graph">✦ Colors and glow</button><label class="inline"><input type="checkbox" data-gt="showMedia" ${S.showMedia!==false?'checked':''}> Finished books & watched films</label><label class="inline"><input type="checkbox" data-gt="showTags" ${S.showTags?'checked':''}> Tags as points</label><span>${g.nodes.size} points · ${g.edges.length} lines</span></div>
<div class="row" id="khits"></div>
<div class="kwrap"><canvas id="kg" aria-label="Interactive knowledge graph. Use the search box to reach any point."></canvas>${g.nodes.size?'':'<div class="kempty">Your universe begins with the first point.<br><button class="btn fill" data-g="new">＋ New point</button></div>'}<aside-panel id="kpanel" hidden></aside-panel></div>
${LAYOUT.html()}
<div class="row legend starkey"><span><b>●</b>Category</span><span><b>●</b>Topic</span><span><b>●</b>Knowledge (bigger = important or well connected)</span><span><b>●</b>Books, films, journal</span></div>
<p class="meta">Gold lines are connections you made. Fine lines show the category and topic you chose.</p>`}
function mountGraph(){const cv=$('#kg');if(!cv||typeof d3==='undefined'){if(cv)cv.insertAdjacentHTML('afterend','<p class="kempty">The map could not load. Your entries are safe in Library.</p>');return}
KG.sim?.stop();const set=LAYOUT.conf(),shaped=set.shape!=='free',dotK=100/set.spacing*(cv.clientWidth<500?.65:1),dpr=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const ctx=cv.getContext('2d');
let fresh=0;const nodes=[...KG.nodes.values()],prev=new Map;nodes.forEach((n,i)=>{const pin=shaped?null:DB.mapPos[n.id],old=POS.get(n.id);if(old)prev.set(n.id,{x:old.x,y:old.y});n.fx=n.fy=null;n.tx=n.ty=undefined;if(pin){[n.x,n.y]=pin;n.fx=n.x;n.fy=n.y}else if(old){n.x=old.x;n.y=old.y}else{fresh++;const a=i*2.39996,d=30*Math.sqrt(i+1);n.x=Math.cos(a)*d;n.y=Math.sin(a)*d}});
const links=KG.edges.map(([a,b,kind])=>({source:KG.nodes.get(a),target:KG.nodes.get(b),kind,bend:((a+b).length%7-3)*.035}));KG.links=links;KG.cv=cv;
const sim=d3.forceSimulation(nodes).force('link',d3.forceLink(links).distance(l=>l.source.kind==='cat'||l.target.kind==='cat'?110:70).strength(.25)).force('charge',d3.forceManyBody().strength(n=>n.kind==='cat'?-520:-130).distanceMax(600)).force('hit',d3.forceCollide(n=>n.r+9)).force('x',d3.forceX(0).strength(.045)).force('y',d3.forceY(0).strength(.06)).stop();
KG.sim=sim;if(fresh){sim.alpha(fresh===nodes.length?1:.35);sim.tick(fresh===nodes.length?220:70)}else sim.alpha(0);
const plan=shaped&&nodes.length?LAYOUT.place(nodes):{lines:[],guide:[],R:240,fill:false},goals=nodes.map(n=>[n.x,n.y]);
if(shaped)nodes.forEach(n=>POS.set(n.id,{x:n.x,y:n.y}));else nodes.forEach(n=>POS.set(n.id,n));
let tween=0;if(shaped&&prev.size&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&nodes.some(n=>{const p=prev.get(n.id);return p&&Math.hypot(p.x-n.x,p.y-n.y)>2})){tween=performance.now();nodes.forEach(n=>{const p=prev.get(n.id);if(!p)return;n.tx=n.x;n.ty=n.y;n.from=[p.x,p.y];n.x=p.x;n.y=p.y})}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* background stardust: decoration only, fixed to the frame */
const dust=Array.from({length:Math.min(280,Math.round(W*H/7000*2.5))},(_,i)=>({x:(i*.754877666%1)*W,y:(i*.569840296%1)*H,r:1.2+(i*7%11)/4,p:i*1.7,c:0}));
function draw(t=performance.now()){const L=LOOK.graph(),T=still?0:t/1000,tk=L.twinkle,op=L.opacity,point=(col,x,y,r,a)=>{if(L.glow){const R=r*SPAN*L.gsize;ctx.globalAlpha=Math.min(1,a*L.glow);stamp(sprite(col,'halo'),x,y,R);if(L.glow>1){ctx.globalAlpha=Math.min(1,a*(L.glow-1));stamp(sprite(col,'halo'),x,y,R)}}ctx.globalAlpha=a;stamp(sprite(col,'core'),x,y,r)};
ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
if(tween){const u=Math.min(1,(t-tween)/1100),e=u<.5?4*u*u*u:1-(-2*u+2)**3/2;nodes.forEach(n=>{if(n.tx===undefined)return;n.x=n.from[0]+(n.tx-n.from[0])*e;n.y=n.from[1]+(n.ty-n.from[1])*e;n.fx=n.x;n.fy=n.y;if(u===1)n.tx=n.ty=undefined});if(u===1)tween=0}
for(const d of dust.slice(0,Math.round(dust.length*.4*L.sparkle))){const a=still?.45:.45+(Math.pow((Math.sin(T*1.3+d.p)+1)/2,3)-.45)*.6*tk;ctx.globalAlpha=Math.max(0,Math.min(1,a+.05));ctx.fillStyle=L.dot;ctx.beginPath();ctx.arc(d.x,d.y,d.r*.55,0,7);ctx.fill()}
ctx.translate(TF.x,TF.y);ctx.scale(TF.k,TF.k);
/* the silhouette: drawn through the points themselves, so it moves when they move. It is not a connection between entries. */
if(shaped){const beat=still?.5:.5+Math.sin(T*1.8)*Math.min(1,tk)/2;
if(set.lines)for(const l of plan.lines){if(l.nodes.length<2)continue;ctx.beginPath();l.nodes.forEach((n,i)=>i?ctx.lineTo(n.x,n.y):ctx.moveTo(n.x,n.y));if(l.closed&&l.nodes.length>2)ctx.closePath();if(plan.fill&&l.closed){ctx.fillStyle=L.heart;ctx.globalAlpha=(.05+beat*.04)*op;ctx.fill()}ctx.strokeStyle=mix(L.heart,'#FF2850',.3);ctx.lineJoin='round';for(const[w,al]of[[18,.1],[7,.2],[1.4,.8]]){ctx.globalAlpha=Math.min(1,al*(.7+beat*.6)*(w>2?L.glow:1)*op);ctx.lineWidth=w*(w>2?L.gsize:1)/TF.k;ctx.stroke()}}
plan.guide.forEach(([x,y],i)=>{const tw=still?.5:.5+Math.sin(T*1.6+i*2.4)*Math.min(1,tk*.5);point(L.heart,x,y,(i%4?2:3)/Math.sqrt(TF.k),(.35+Math.min(1,tw)*.25)*op)})}
const sel=KG.nodes.has(S.sel)?S.sel:null,q=(S.find||'').trim().toLowerCase(),focus=sel||hover,hit=n=>q&&n.label.toLowerCase().includes(q),lit=n=>q?hit(n):!focus||n.id===focus||KG.near.get(focus)?.has(n.id);
ctx.lineCap='round';links.forEach((l,i)=>{const a=l.source,b=l.target,on=focus?a.id===focus||b.id===focus:!q,made=l.kind==='made',cx=(a.x+b.x)/2-(b.y-a.y)*l.bend,cy=(a.y+b.y)/2+(b.x-a.x)*l.bend,al=on?(made?1:focus?.9:.6):.08,w=(made?1.5:.9)/Math.sqrt(TF.k);
ctx.setLineDash(l.kind==='tag'?[2,5]:[]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(cx,cy,b.x,b.y);
const lc=made||focus&&on?L.made:L.link;ctx.strokeStyle=lc;ctx.globalAlpha=Math.min(1,al*.18*L.glow*op);ctx.lineWidth=w*4*L.gsize;ctx.stroke();ctx.globalAlpha=al*op;ctx.lineWidth=w;ctx.stroke();
/* a little light travels along the connections you made */
if(!still&&L.sparkle&&on&&(made||focus)){const u=(T*.18+i*.37)%1,v=1-u;point(L.made,v*v*a.x+2*v*u*cx+u*u*b.x,v*v*a.y+2*v*u*cy+u*u*b.y,4,Math.sin(u*Math.PI)*op)}});ctx.setLineDash([]);
for(const n of nodes){const on=lit(n),glow=n.id===sel||n.id===hover||n.id===S.first||hit(n),tw=still?0:Math.sin(T*(1.1+n.seed%7/6)+n.seed)*tk,R=n.r*1.55*dotK*(1+tw*.14)*(glow?1.3:1),kind=n.kind==='cat'||n.kind==='topic'||n.kind==='know'?n.kind:'media';
const col=L.cats[n.group]||L[kind],al=on?Math.max(.1,Math.min(1,(.85+tw*.15)*op)):.14;point(col,n.x,n.y,R,al);if(set.nodes==='star'){ctx.globalAlpha=al;stamp(sprite(col,'star'),n.x,n.y,R*2.1)}
if(glow){ctx.globalAlpha=.9;ctx.strokeStyle=L.ring;ctx.lineWidth=1.2/TF.k;ctx.beginPath();ctx.arc(n.x,n.y,R*1.7+(still?0:Math.sin(T*3)*2*Math.min(1,tk)),0,7);ctx.stroke()}}
ctx.textAlign='center';ctx.lineJoin='round';for(const n of nodes){const big=n.kind==='cat'||n.kind==='topic';if(!(big||n.id===focus||hit(n)||(focus&&KG.near.get(focus)?.has(n.id))||TF.k>1.25||(nodes.length<60&&TF.k>.7)))continue;
ctx.globalAlpha=lit(n)?1:.15;ctx.font=n.kind==='cat'?"700 16px 'Cormorant Garamond',serif":big?"600 13.5px 'Cormorant Garamond',serif":'400 10.5px Jost,sans-serif';const l=n.kind==='cat'?I18N.t(n.label):n.label,s=l.length>30?l.slice(0,29)+'…':l,y=n.y+n.r*1.9+(n.kind==='cat'?14:11);ctx.strokeStyle=L.bg;ctx.lineWidth=4;ctx.strokeText(s,n.x,y);ctx.fillStyle=L.label;ctx.fillText(s,n.x,y)}ctx.globalAlpha=1}
const stamp=(img,x,y,r)=>ctx.drawImage(img,x-r,y-r,r*2,r*2);
nodes.forEach(n=>{n.group=n.id.startsWith('cat:')?n.id.slice(4):get(n.id)?.cat;if(!n.group)for(const i of KG.near.get(n.id)||[]){const g=i.startsWith('cat:')?i.slice(4):get(i)?.cat;if(g){n.group=g;break}}});
nodes.forEach(n=>{n.seed=[...n.id].reduce((a,c)=>a+c.charCodeAt(0),0)%97;n.pts=n.kind==='cat'?8:n.kind==='topic'?6:n.kind==='know'?5:4});
KG.draw=()=>draw();sim.on('tick',()=>{if(still)draw()});
cancelAnimationFrame(KG.raf);let last=0;const loop=t=>{if(!cv.isConnected)return;if(t-last>32){last=t;draw(t)}KG.raf=requestAnimationFrame(loop)};if(!still&&TF)KG.raf=requestAnimationFrame(loop);else queueMicrotask(()=>{if(!still)KG.raf=requestAnimationFrame(loop)});
const at=(x,y)=>{let best=null,d=1e9;for(const n of nodes){const e=Math.hypot(TF.applyX(n.x)-x,TF.applyY(n.y)-y)-Math.max(n.r*TF.k,3);if(e<d){d=e;best=n}}return d<9?best:null};
const paths=R=>[[-R,-R*.82],[R,R*.82]];
const zoom=d3.zoom().scaleExtent([.08,5]).on('zoom',e=>{TF=e.transform;draw()});KG.zoom=zoom;
const sel=d3.select(cv);
sel.call(d3.drag().clickDistance(5).subject(e=>{const n=at(e.x,e.y);return n&&{x:TF.applyX(n.x),y:TF.applyY(n.y),n}})
.on('start',e=>{e.subject.moved=false;tween=0;nodes.forEach(n=>n.tx=n.ty=undefined)}).on('drag',e=>{const n=e.subject.n;e.subject.moved=true;n.fx=n.x=TF.invertX(e.x);n.fy=n.y=TF.invertY(e.y);sim.alphaTarget(.15).restart();draw()})
.on('end',e=>{sim.alphaTarget(0);if(e.subject.moved){const n=e.subject.n;LAYOUT.pin(n.id,n.fx,n.fy);POS.set(n.id,shaped?{x:n.fx,y:n.fy}:n);save()}})).call(zoom).on('dblclick.zoom',null);
KG.fit=()=>{const k0=shaped?set.size/100:1,all=shaped?goals.map(([x,y])=>[x/k0,y/k0]).concat(paths(plan.R)):goals;if(!all.length)return sel.call(zoom.transform,d3.zoomIdentity.translate(W/2,H/2));const xs=d3.extent(all,p=>p[0]),ys=d3.extent(all,p=>p[1]),k=Math.min(1.6,(shaped?.78:.88)*Math.min(W/(xs[1]-xs[0]+(shaped?30:140)),H/(ys[1]-ys[0]+(shaped?30:120))));sel.call(zoom.transform,d3.zoomIdentity.translate(W/2,H/2).scale(k).translate(-(xs[0]+xs[1])/2,-(ys[0]+ys[1])/2))};
KG.center=n=>{S.sel=n.id;sel.transition().duration(500).call(zoom.transform,d3.zoomIdentity.translate(W/(W>700?2.9:2),H/2).scale(Math.max(1.2,TF.k)).translate(-n.x,-n.y));panel()};
if(TF&&(!fresh||shaped))sel.call(zoom.transform,TF);else KG.fit();
cv.onpointermove=e=>{const n=at(e.offsetX,e.offsetY),id=n?.id||null;cv.style.cursor=n?'pointer':'grab';if(id!==hover){hover=id;draw()}};
cv.onclick=e=>{const n=at(e.offsetX,e.offsetY);if(n)return tap(n);
const[x,y]=TF.invert([e.offsetX,e.offsetY]),l=links.find(l=>{if(l.kind!=='made')return false;const a=l.source,b=l.target,cx=(a.x+b.x)/2-(b.y-a.y)*l.bend,cy=(a.y+b.y)/2+(b.x-a.x)*l.bend;for(let t=.05;t<1;t+=.03){const u=1-t;if(Math.hypot(u*u*a.x+2*u*t*cx+t*t*b.x-x,u*u*a.y+2*u*t*cy+t*t*b.y-y)<7/TF.k)return true}return false});
if(l)return modal(`<h3>Disconnect these two?</h3><p class="meta">${esc(l.source.label)} — ${esc(l.target.label)}</p><div class="row" style="margin-top:14px"><button class="btn fill" data-kun="${esc(l.source.id+'|'+l.target.id)}" data-a="close">Disconnect</button><button class="btn" data-a="close">Keep</button></div>`);
S.sel=null;S.first=null;panel();draw()};
panel();find();draw()}
function connect(a,b){if(a===b)return;const k=get(a)?.t==='know'?[a,b]:get(b)?.t==='know'?[b,a]:null;if(k&&!k[1].includes(':')){const x=get(k[0]);x.links=uniq([...(x.links||[]),k[1]])}else if(!DB.hubLinks.some(([p,q])=>p===a&&q===b||p===b&&q===a))DB.hubLinks.push([a,b]);save();toast('Connected ✦')}
function tap(n){if(S.connect){if(!S.first){S.first=n.id;S.sel=null;panel();return KG.draw()}connect(S.first,n.id);S.connect=false;S.first=null;S.sel=n.id;return render()}S.sel=n.id;panel();KG.draw()}
/* ---------- the information panel ---------- */
function panel(){const p=$('#kpanel');if(!p)return;const n=KG.nodes.get(S.sel);p.hidden=!n;if(!n){p.innerHTML='';return}
const x=get(n.id),rel=[...KG.near.get(n.id)].map(i=>KG.nodes.get(i)),made=new Set(KG.edges.filter(e=>e[2]==='made'&&(e[0]===n.id||e[1]===n.id)).map(e=>e[0]===n.id?e[1]:e[0]));
const notes=x?[x.desc,x.text||x.note||x.review].filter(Boolean).join('\n\n'):'';
p.innerHTML=`<button class="tool kclose" data-g="close" aria-label="Close panel">✕</button><p class="meta">${LABEL[n.kind]||''}${x?.date||x?.finished?' · '+esc(x.date||x.finished):''}</p><h3>${esc(n.label)}</h3>
${x?.cat?`<p class="meta">${esc(x.cat)}${x.topic?' · '+esc(x.topic):''}${x.author?' · '+esc(x.author):''}</p>`:''}${x?.tags?`<p class="meta">${esc(x.tags)}</p>`:''}
${notes?`<p class="text">${esc(notes.slice(0,700))}${notes.length>700?'…':''}</p>`:''}${x?.thoughts?`<p class="hand">${esc(x.thoughts.slice(0,300))}</p>`:''}
${x&&pics(x).length?`<div class="kpics">${pics(x).slice(0,6).map(i=>`<img src="${esc(i.src)}" alt="${esc(i.cap||'photo')}">`).join('')}</div>`:''}
<p class="kh4">Related (${rel.length})</p>${rel.map(r=>`<div class="krel"><button class="tool" data-g="go" data-id="${esc(r.id)}">${esc(r.label)}</button>${made.has(r.id)?`<button class="tool" data-g="cut" data-id="${esc(r.id)}" aria-label="Disconnect ${esc(r.label)}">✕</button>`:''}</div>`).join('')||'<p class="meta">Not connected yet.</p>'}
<select class="field" data-g="link" aria-label="Connect to"><option value="">✦ Connect to…</option>${[...KG.nodes.values()].filter(o=>o.id!==n.id&&!KG.near.get(n.id).has(o.id)).sort((a,b)=>a.label.localeCompare(b.label)).map(o=>`<option value="${esc(o.id)}">${esc(o.label)} · ${LABEL[o.kind]||''}</option>`).join('')}</select>
<div class="row" style="margin-top:10px">${x?`<button class="btn sm fill" data-a="${x.t==='know'?'edit':'view'}" data-id="${x.id}">${x.t==='know'?'Open & edit':'Open'}</button>${x.t==='book'||x.t==='film'?`<button class="btn sm" data-a="edit" data-id="${x.id}">Edit</button>`:''}<button class="btn sm" data-a="del" data-id="${x.id}">Delete</button>${x.t!=='know'?`<button class="btn sm" data-kfrom="${x.id}">✦ Save knowledge</button>`:''}`:n.kind==='tag'?'':`<button class="btn sm" data-g="rename">Rename</button><button class="btn sm" data-g="drop">Delete</button>`}<button class="btn sm" data-g="child">＋ Connected point</button></div>`}
/* ---------- creating, renaming, removing ---------- */
function newPoint(fromId){const from=fromId&&KG.nodes.get(fromId),c=from?.kind==='cat'?from.label:get(fromId)?.cat,topic=from?.kind==='topic'?from.label:'';
modal(`<h3>New point</h3><form><label>Title<input class="field" name="title" required></label><div id="pm"></div><label>Category<select class="field" name="cat">${cat('know').map(n=>`<option ${n===c?'selected':''}>${esc(n)}</option>`).join('')}</select></label><label>Main topic<input class="field" name="topic" value="${esc(topic)}"></label><label>Notes<textarea class="field" name="notes"></textarea></label>${from&&from.kind!=='cat'&&from.kind!=='topic'?`<label class="inline"><input type="checkbox" name="join" checked> Connect to “${esc(from.label)}”</label>`:''}<div class="row" style="margin-top:14px"><button class="btn fill">Add to the map</button><button type="button" class="btn" data-a="close">Cancel</button></div></form>`);
const pm=PhotoManager($('#pm'),{});$('#dlg form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await pm.ready();const ph=pm.value(),k={id:uid(),t:'know',made:stamp(),date:today(),title:f.get('title'),cat:f.get('cat'),topic:f.get('topic'),tags:'',desc:'',thoughts:'',source:'',res:'',links:[],stickers:[],answers:{},blocks:[{k:'text',v:f.get('notes')}]};
if(ph.length)k.blocks.push({k:'photos',layout:ph.length>1?'side':'stack',photos:ph.map(p=>({size:'M',frame:'polaroid',...p}))});sync(k);DB.items.push(k);if(f.get('join'))connect(k.id,fromId);save();S.sel=k.id;if(S.filterCat&&S.filterCat!==k.cat)S.filterCat='All categories';$('#dlg').close();render()}}
function hubForm(n){const isCat=n.kind==='cat';modal(`<h3>Rename ${isCat?'category':'topic'}</h3><form><label>Name<input class="field" id="hn" required value="${esc(n.label)}"></label><div class="row" style="margin-top:14px"><button class="btn fill">Save</button><button type="button" class="btn" data-a="close">Cancel</button></div></form>`);
$('#dlg form').onsubmit=e=>{e.preventDefault();const v=$('#hn').value.trim();if(!v)return;const id=isCat?'cat:'+v:'topic:'+v.toLowerCase();
of('know').forEach(k=>{if(isCat&&k.cat===n.label)k.cat=v;if(!isCat&&(k.topic||'').trim().toLowerCase()===n.label.toLowerCase())k.topic=v});if(isCat)DB.cats.know=uniq(cat('know').map(c=>c===n.label?v:c));moveHub(n.id,id);S.sel=id;save();$('#dlg').close();render()}}
function moveHub(a,b){for(const p of Object.values(DB.pins||{}))delete p[a];DB.hubLinks=DB.hubLinks.map(p=>p.map(i=>i===a?b:i)).filter(([p,q])=>b&&p&&q&&p!==q);if(b&&DB.mapPos[a])DB.mapPos[b]=DB.mapPos[a];delete DB.mapPos[a]}
function hubDrop(n){const isCat=n.kind==='cat',mine=of('know').filter(k=>isCat?k.cat===n.label:(k.topic||'').trim().toLowerCase()===n.label.toLowerCase()),others=cat('know').filter(c=>c!==n.label);
modal(`<h3>Delete “${esc(n.label)}”?</h3><p class="meta">${mine.length} entries stay.${isCat?'':' Only the topic is removed from them.'}</p>${isCat&&mine.length?`<label>Move them to<select class="field" id="to">${others.map(c=>`<option>${esc(c)}</option>`).join('')}</select></label>`:''}<div class="row" style="margin-top:14px"><button class="btn fill" id="hd">Delete</button><button class="btn" data-a="close">Keep</button></div>`);
$('#hd').onclick=()=>{const to=$('#to')?.value;mine.forEach(k=>{if(isCat)k.cat=to;else k.topic=''});if(isCat)DB.cats.know=others;DB.hubLinks=DB.hubLinks.filter(p=>!p.includes(n.id));delete DB.mapPos[n.id];S.sel=null;S.filterCat='All categories';save();$('#dlg').close();render()}}
function find(){const q=(S.find||'').trim().toLowerCase(),box=$('#khits');if(!box)return[];const hits=q?[...KG.nodes.values()].filter(n=>n.label.toLowerCase().includes(q)||(get(n.id)&&[get(n.id).text,get(n.id).tags,get(n.id).desc].join(' ').toLowerCase().includes(q))):[];
box.innerHTML=q?hits.slice(0,8).map(n=>`<button class="tool" data-g="go" data-id="${esc(n.id)}">${esc(n.label)}</button>`).join('')||'<span class="meta">No point matches.</span>':'';return hits}
document.addEventListener('input',e=>{if(e.target.id!=='kfind')return;S.find=e.target.value;const h=find();if(h[0]){const n=h[0],s=KG.cv;d3.select(s).call(KG.zoom.translateTo,n.x,n.y)}KG.draw?.()});
document.addEventListener('keydown',e=>{if(e.target.id==='kfind'&&e.key==='Enter'){const h=find();if(h[0])KG.center(h[0])}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.gt){S[t.dataset.gt]=t.checked;TF=null;POS.clear();render()}else if(t.dataset.g==='link'&&t.value){connect(S.sel,t.value);render()}else if(t.dataset.s==='filterCat'){TF=null;render()}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-g]');if(!b||!ready)return;const g=b.dataset.g,id=b.dataset.id,n=KG?.nodes.get(S.sel),z=k=>d3.select(KG.cv).transition().duration(250).call(KG.zoom.scaleBy,k);
if(g==='new')newPoint();else if(g==='child')newPoint(S.sel);else if(g==='connect'){S.connect=!S.connect;S.first=null;S.sel=null;render()}else if(g==='in')z(1.35);else if(g==='out')z(.74);else if(g==='fit')KG.fit();
else if(g==='release'){LAYOUT.reset();TF=null;save();render()}else if(g==='close'){S.sel=null;panel();KG.draw()}else if(g==='go'){const to=KG.nodes.get(id);if(to){KG.center(to);KG.draw()}}
else if(g==='cut'){unlink(S.sel,id);save();render()}else if(g==='rename')hubForm(n);else if(g==='drop')hubDrop(n)});
addEventListener('hashchange',()=>{if(page!=='knowledge'){KG?.sim?.stop();cancelAnimationFrame(KG?.raf);TF=null;hover=null}});
