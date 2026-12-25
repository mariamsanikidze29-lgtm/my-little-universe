/* Appearance Studio: every colour and light level can be changed. Anything left alone keeps the designed look. */
const LOOK=(()=>{
const SITE=[['bg','Website background'],['card','Cards'],['side','Side menu'],['banner','Banners'],['accent','Buttons and accent'],['head','Headings'],['text','Text'],['symbol','Heart / floral symbol'],['star','Decorative stars'],['dot','Decorative dots'],['gold','Borders, lines and details']];
const GRAPH=[['bg','Graph background'],['cat','Category points'],['topic','Topic points'],['know','Knowledge points'],['media','Books, films, journal'],['heart','Heart shape'],['link','Connections'],['made','Connections I made'],['dot','Background dots and sparkles'],['ring','Selection ring'],['label','Point names']];
const DEFS={light:{bg:'#070304',card:'#150A0D',side:'#5B1728',banner:'#72263B',accent:'#5B1728',head:'#D8BF8A',text:'#F5F0E7',symbol:'#C6A15B',star:'#C6A15B',dot:'#D8BF8A',gold:'#C6A15B'},dark:{bg:'#070304',card:'#150A0D',side:'#5B1728',banner:'#72263B',accent:'#5B1728',head:'#D8BF8A',text:'#F5F0E7',symbol:'#C6A15B',star:'#C6A15B',dot:'#D8BF8A',gold:'#C6A15B'}};
const GDEF={bg:'#070304',cat:'#9E1B3C',topic:'#9E1B3C',know:'#9E1B3C',media:'#9E1B3C',heart:'#9E1B3C',link:'#A32B4A',made:'#E0486A',dot:'#E9CF95',ring:'#D8BF8A',label:'#FFF4E6'};
const SL={site:[['bgBright','Background brightness',50,140,100],['bright','Decoration brightness',50,160,100],['vib','Color vibrancy',0,180,100],['glow','Glow intensity',0,250,100],['gsize','Glow size',30,250,100],['sparkle','Sparkle amount',0,100,0],['twinkle','Twinkle animation',0,200,100],['opacity','Decoration opacity',10,100,100]],
graph:[['bright','Brightness',50,160,100],['vib','Color vibrancy',0,180,100],['glow','Glow intensity',0,200,100],['gsize','Glow size',30,250,100],['sparkle','Sparkle amount',0,250,100],['twinkle','Twinkle animation',0,250,100],['opacity','Point and line opacity',20,100,100]]};
let tab='site',section='';
const look=()=>{DB.look??={};const l=DB.look;l.site??={};l.graph??={};l.site.sec??={};l.graph.cats??={};return l};
const lv=(w,k)=>{const l=look();if(l.calm&&(k==='glow'||k==='sparkle'||k==='twinkle'))return 0;return l[w][k]??SL[w].find(s=>s[0]===k)[4]};
/* colour arithmetic */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
function tune(h,bright,vib){if(bright===100&&vib===100)return h;let a=rgb(h);const grey=.299*a[0]+.587*a[1]+.114*a[2],s=vib/100;a=a.map(v=>grey+(v-grey)*s);const b=bright/100;a=a.map(v=>b<=1?v*b:v+(255-v)*(b-1));return hex(a)}
const lum=h=>rgb(h).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
/* keep the chosen text colour only while it can still be read */
const readable=(want,bg,min=4.5)=>ratio(want,bg)>=min?want:ratio('#FFFDF8',bg)>ratio('#1A0A0E',bg)?'#FFFDF8':'#1A0A0E';
const mode=()=>DB.theme==='dark'?'dark':'light';
/* a dark background gets dark cards, unless a card colour was chosen */
const cardFor=(bg,card)=>lum(bg)<.2&&lum(card)>.5?hex(rgb(bg).map(v=>v+(255-v)*.08)):card;
function siteColors(){const s=look().site,d=DEFS[mode()],c={};for(const[k]of SITE){const bgish=k==='bg'||k==='card';c[k]=tune(s[k]??d[k],bgish?lv('site','bgBright'):lv('site','bright'),lv('site','vib'))}if(s.card===undefined)c.card=cardFor(c.bg,c.card);return c}
function css(){const s=look().site,d=DEFS[mode()],c=siteColors(),moved=['bright','vib'].some(k=>lv('site',k)!==100),bgMoved=['bgBright','vib'].some(k=>lv('site',k)!==100),has=k=>s[k]!==undefined||(k==='bg'?bgMoved:k==='card'?bgMoved||c.card!==d.card:moved),v=[],out=[];
const textOn=bg=>{const t=readable(c.text,bg),h=readable(c.head,bg,3);return`--ink:${t};--head:${h};--mute:color-mix(in srgb,${t} 75%,${bg});--deep:${h}`};
if(has('bg'))v.push(`--bg:${c.bg}`,`--ivory-bg:${c.bg}`);if(has('card'))v.push(`--card:${c.card}`,`--paper:${c.card}`);
if(has('bg')||has('card')||has('text')||has('head'))v.push(textOn(has('bg')?c.bg:d.bg));
if(v.length)out.push(`:root,[data-theme=dark]{${v.join(';')}}`);
const BOXES='.card,.sheet,.empty,.field,dialog,#kpanel,aside.studio,.cal';
if(has('card')||has('bg')||has('text')||has('head'))out.push(`${BOXES}{${textOn(c.card)};color:var(--ink)}`);
if(has('bg')||has('text'))out.push(`body{background:${c.bg};color:${readable(c.text,c.bg)}}`);
if(has('accent')){const on=readable('#FFFDF8',c.accent,3);out.push(`.btn.fill,.btn.on,.btn.fill:hover,.btn.on:hover{background:${c.accent};color:${on};box-shadow:inset 0 0 0 2px ${c.accent},inset 0 0 0 3px #C6A15B77}`)}
if(has('side')){const on=readable('#F5F0E7',c.side);out.push(`aside{background:${c.side};color:${on};box-shadow:inset -6px 0 0 #C6A15B55}aside b,aside h4,aside a.on{color:${on}}`)}
if(has('banner')){const on=readable('#FFFDF8',c.banner);out.push(`main[data-page=home]>.row.between:first-child,.hero,.hero.grat,.lr-hero{background:${c.banner};color:${on}}main[data-page=home]>.row.between:first-child{box-shadow:inset 0 0 0 8px #C6A15B88}main[data-page=home]>.row.between:first-child h1,main[data-page=home]>.row.between:first-child .meta,.hero h1,.hero .hand{color:${on}}`)}
if(has('gold'))out.push(`:root,[data-theme=dark]{--gold:${c.gold};--antique:${c.gold};--line:${c.gold}99;--rule:${c.gold}66;--soft:${c.gold}40}`);
const sym='.hero::after,.lr-heart,.lr-glow,.lr-row .lr-glow',star='h1::after,.line>*::before';
if(has('symbol'))out.push(`${sym}{color:${c.symbol}}`);if(has('star'))out.push(`${star}{color:${c.star}}`);
const g=lv('site','glow')/100,z=lv('site','gsize')/100;
if(g!==1||z!==1){const t=(col)=>g?`text-shadow:0 0 ${8*z}px color-mix(in srgb,${col} ${Math.min(100,70*g)}%,transparent),0 0 ${20*z*Math.max(1,g)}px color-mix(in srgb,${col} ${Math.min(100,45*g)}%,transparent)`:'text-shadow:none';
out.push(`${sym}{${t(c.symbol)}}${star}{${t(c.star)}}.lr-hero{box-shadow:0 0 ${34*z*g}px color-mix(in srgb,${c.banner} ${Math.min(100,40*g)}%,transparent)}`)}
const tw=lv('site','twinkle')/100;if(tw!==1)out.push(tw?`.lr-heart,.lr-glow{animation-duration:${(2.6/tw).toFixed(2)}s}`:'.lr-heart,.lr-glow{animation:none}');
const o=lv('site','opacity')/100;if(o!==1)out.push(`${sym},${star},#fx{opacity:${o}}:root,[data-theme=dark]{--line:color-mix(in srgb,${c.gold} ${60*o}%,transparent);--rule:color-mix(in srgb,${c.gold} ${40*o}%,transparent)}.card{border-top-color:color-mix(in srgb,${c.gold} ${100*o}%,transparent)}`);
for(const[p,col]of Object.entries(s.sec)){const bg=tune(col,lv('site','bgBright'),lv('site','vib'));const card=s.card===undefined?cardFor(bg,tune(d.card,lv('site','bgBright'),lv('site','vib'))):c.card,at=`body:has(#main[data-page="${p}"])`;out.push(`${at}{background:${bg};--bg:${bg};--card:${card};--paper:${card};${textOn(bg)};color:var(--ink)}${BOXES.split(',').map(x=>at+' '+x).join(',')}{${textOn(card)};color:var(--ink)}`)}
const gc=graph();if(look().graph.bg!==undefined||lv('graph','bright')!==100||lv('graph','vib')!==100||lv('graph','glow')!==100)out.push(`.kwrap,[data-theme=dark] .kwrap{background:${gc.bg};box-shadow:0 0 0 5px #D8BF8A40,0 0 ${46*lv('graph','gsize')/100}px color-mix(in srgb,${gc.heart} ${Math.min(100,33*lv('graph','glow')/100)}%,transparent)}.kwrap .kempty{color:${gc.label}}`);
out.push(SHAPES.css());return out.join('\n')}
function graph(){const s=look().graph,br=lv('graph','bright'),vib=lv('graph','vib'),c={cats:{}};for(const[k]of GRAPH)c[k]=tune(s[k]??GDEF[k],k==='bg'||k==='label'?100:br,k==='label'?100:vib);
for(const[n,col]of Object.entries(s.cats))c.cats[n]=tune(col,br,vib);c.label=readable(c.label,c.bg);c.halo=tune(c.bg,100,100);
for(const k of['glow','gsize','sparkle','twinkle','opacity'])c[k]=lv('graph',k)/100;if(DB.look?.shapes?.off)c.sparkle=0;return c}
/* sparkles over the whole site: off until asked for */
const x0=c=>c.getContext('2d').clearRect(0,0,c.width,c.height);
let fx,fxN=-1,raf=0,dots=[];
function sparkles(){const n=Math.round(lv('site','sparkle')*1.2);if(!n){cancelAnimationFrame(raf);raf=0;fx?.remove();fx=null;fxN=0;return}
if(!fx){fx=document.createElement('canvas');fx.id='fx';fx.setAttribute('aria-hidden','true');document.body.append(fx)}
if(n!==fxN){fxN=n;dots=Array.from({length:n},(_,i)=>({x:(i*.754877666+.1)%1,y:(i*.569840296+.2)%1,p:i*1.7,star:i%3===0,r:2+(i*7%5)}))}
if(!raf)frame(0)}
let last=0;function frame(t){const still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(!fx)return;if(DB.look?.shapes?.off){x0(fx);raf=still?0:requestAnimationFrame(frame);return}
if(!t||t-last>50){last=t;const W=innerWidth,H=innerHeight;if(fx.width!==W||fx.height!==H){fx.width=W;fx.height=H}const x=fx.getContext('2d'),c=siteColors(),g=lv('site','glow')/100,z=lv('site','gsize')/100,tw=still?0:lv('site','twinkle')/100;x.clearRect(0,0,W,H);
for(const d of dots){const a=Math.max(.05,.7+.5*tw*Math.sin(t/1000*1.4+d.p)*.6);x.globalAlpha=Math.min(1,a);x.fillStyle=x.shadowColor=d.star?c.star:c.dot;x.shadowBlur=8*g*z;const X=d.x*W,Y=d.y*H,r=d.r;x.beginPath();
if(d.star){for(let i=0;i<8;i++){const q=i*Math.PI/4,k=i%2?r*.35:r*1.7;x.lineTo(X+Math.cos(q)*k,Y+Math.sin(q)*k)}}else x.arc(X,Y,r*.55,0,7);x.fill()}}
raf=still?0:requestAnimationFrame(frame)}
function apply(){let el=$('#lookcss');if(!el){el=document.createElement('style');el.id='lookcss';document.head.append(el)}el.textContent=css();sparkles();try{KG?.draw?.()}catch(e){}}
/* ---------- the studio panel ---------- */
const swatch=(label,key,val,set)=>`<div class="ls-c"><input type="color" data-lc="${key}" value="${val}" aria-label="${esc(label)}"><span>${esc(label)}</span>${set?`<button class="tool" data-lx="${key}" aria-label="Reset ${esc(label)}">↺</button>`:''}</div>`;
function frameShapes(p,top){p.innerHTML=`<div class="row between"><h3>Appearance Studio</h3><button class="tool" data-ls="close" aria-label="Close">✕</button></div>${tabs()}${SHAPES.html()}`;p.scrollTop=top}
const tabs=()=>`<div class="row">${[['site','Website'],['graph','Knowledge Universe'],['shapes','Main symbol']].map(([k,v])=>`<button class="btn sm ${tab===k?'on':''}" data-ls="${k}">${v}</button>`).join('')}</div>`;
function panel(){let p=$('#studio');if(!p){p=document.createElement('aside');p.id='studio';p.className='studio';p.setAttribute('aria-label','Appearance Studio');document.body.append(p)}
if(tab==='shapes')return frameShapes(p,p.scrollTop);
const l=look(),s=l[tab],d=tab==='site'?DEFS[mode()]:GDEF,items=tab==='site'?SITE:GRAPH,top=p.scrollTop;section=section||(PAGES[page]?page:'home');
p.innerHTML=`<div class="row between"><h3>Appearance Studio</h3><button class="tool" data-ls="close" aria-label="Close">✕</button></div>
${tabs()}
<label class="inline"><input type="checkbox" data-ls="calm" ${l.calm?'checked':''}> Calm mode: no glow, sparkle or twinkle</label>
<h4>Light</h4>${SL[tab].map(([k,t,a,b])=>{const off=l.calm&&['glow','sparkle','twinkle'].includes(k);return`<label class="ls-s">${t}<output>${lv(tab,k)}%</output><input type="range" min="${a}" max="${b}" step="5" data-lv="${k}" value="${lv(tab,k)}" ${off?'disabled':''}></label>`}).join('')}
<h4>Colors</h4>${items.map(([k,t])=>swatch(t,k,s[k]??d[k],s[k]!==undefined)).join('')}
${tab==='site'?`<h4>One section’s background</h4><select class="field" data-ls="section" aria-label="Section">${Object.entries(PAGES).map(([k,v])=>`<option value="${k}" ${k===section?'selected':''}>${esc(v)}</option>`).join('')}</select>${swatch(PAGES[section]+' background','sec:'+section,s.sec[section]??s.bg??d.bg,s.sec[section]!==undefined)}<p class="meta">Text switches to light or dark by itself if your colors would make it hard to read.</p>`
:`<h4>Colors by category</h4>${cat('know').map(n=>swatch(n,'cat:'+n,s.cats[n]??s.cat??d.cat,s.cats[n]!==undefined)).join('')}<p class="meta">A category color applies to its star, its entries and its topics.</p>`}
<div class="row" style="margin-top:14px"><button class="btn sm" data-ls="reset">Reset ${tab==='site'?'website':'graph'}</button></div>`;p.scrollTop=top}
let t;const keep=()=>{clearTimeout(t);t=setTimeout(save,700)};
function set(key,val){const s=look()[tab],[a,...b]=key.split(':'),n=b.join(':'),o=a==='sec'?s.sec:a==='cat'&&n?s.cats:s,k=n||a;if(val===undefined)delete o[k];else o[k]=val}
document.addEventListener('click',e=>{const open=e.target.closest('[data-look]');if(open&&ready){e.preventDefault();tab=open.dataset.look||(page==='knowledge'?'graph':'site');section='';$('#nav').classList.remove('open');return panel()}
const x=e.target.closest('#studio [data-lx]');if(x){set(x.dataset.lx);apply();panel();return keep()}
const sb=e.target.closest('#studio [data-shape],#studio [data-shx]');if(sb){SHAPES.action(sb);apply();panel();return keep()}
const b=e.target.closest('#studio button[data-ls]');if(!b)return;const a=b.dataset.ls;if(a==='close')return $('#studio').remove();
if(a==='reset'){look()[tab]={sec:{},cats:{}};if(tab==='site')delete look()[tab].cats;else delete look()[tab].sec;delete look().calm;look();apply();keep()}else tab=a;panel()});
document.addEventListener('input',e=>{const d=e.target.dataset;if(!e.target.closest('#studio'))return;
if(d.sh){if(e.target.type==='range'||e.target.type==='color'){SHAPES.input(e.target);apply();keep()}return}
if(d.lv){look()[tab][d.lv]=+e.target.value;e.target.previousElementSibling.textContent=e.target.value+'%'}else if(d.lc)set(d.lc,e.target.value);else return;apply();keep()});
document.addEventListener('change',e=>{const d=e.target.dataset;if(!e.target.closest('#studio'))return;if(d.sh){if(e.target.type==='range')return panel();if(e.target.type!=='color'){const again=SHAPES.input(e.target);apply();keep();if(again||d.sh==='anim')panel()}else panel()}else if(d.ls==='calm'){look().calm=e.target.checked;apply();panel();keep()}else if(d.ls==='section'){section=e.target.value;location.hash=section;panel()}else if(d.lc)panel()});
return{apply,graph}
})();
