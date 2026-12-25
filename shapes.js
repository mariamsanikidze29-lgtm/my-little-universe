/* Only the large banner symbol can change shape. Small stars and dots keep theirs; only their colour and light can change. */
const SHAPES=(()=>{
const poly=(n,depth)=>{const p=[],m=depth?n*2:n;for(let i=0;i<m;i++){const a=i*2*Math.PI/m-Math.PI/2,r=depth&&i%2?11*(1-depth/100):11;p.push((12+Math.cos(a)*r).toFixed(2)+' '+(12+Math.sin(a)*r).toFixed(2))}return'M'+p.join('L')+'Z'};
const circ=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const HEART='M12 21C5 15.5 2.5 12 2.5 8.4C2.5 5.6 4.7 3.5 7.3 3.5c2 0 3.700 1.200 4.700 3c1-1.800 2.700-3 4.700-3c2.600 0 4.800 2.100 4.800 4.900c0 3.600-2.500 7.100-9.500 12.600Z';
const LIST={heart:['Heart',HEART],star:['Star',poly(5,55)],ring:['Circle / ring',circ(12,12,9),1],diamond:['Diamond','M12 2L20 12L12 22L4 12Z'],
flower:['Flower',[0,1,2,3,4,5].map(i=>circ(+(12+6*Math.cos(i*Math.PI/3)).toFixed(2),+(12+6*Math.sin(i*Math.PI/3)).toFixed(2),3.6)).join('')+circ(12,12,2.6)],
moon:['Crescent moon','M15 2.500A10 10 0 1 0 21.500 17A8.500 8.500 0 0 1 15 2.500Z'],
butterfly:['Butterfly','M11.500 11C9 4 2 2.500 2 7.500C2 11 5 13 8 13C4.500 14 4 20 8 20C10.500 20 11.500 16.500 11.500 14ZM12.500 11C15 4 22 2.500 22 7.500C22 11 19 13 16 13C19.500 14 20 20 16 20C13.500 20 12.500 16.500 12.500 14Z'],
sparkle:['Sparkle','M12 1Q13.500 10.500 23 12Q13.500 13.500 12 23Q10.500 13.500 1 12Q10.500 10.500 12 1Z']};
const MAIN='.hero::after,main[data-page=home]>.row.between:first-child::after,.lr-heart::before';
const SMALL={title:['Stars beside page titles','h1::after'],journal:['Journal page ornaments','.sheet .deco-top'],timeline:['Timeline stars','.line>*::before'],marks:['Little Reminders small marks','.lr-row .lr-glow,.lr-pop .lr-glow']};
const ANIM=['None','Twinkle','Pulse','Float','Spin'];
const all=()=>{DB.look??={};DB.look.shapes??={};DB.look.shapes.all??={};return DB.look.shapes};
function main(){const s=all().all.corner||{},c={shape:'heart',color:DB.look.site?.symbol||'#C6A15B',size:38,bright:100,glow:60,opacity:100,anim:'None',speed:100,...s};if(!LIST[c.shape])c.shape='heart';if(DB.look.calm){c.glow=0;c.anim='None'}return c}
function svg(shape,color){const[,d,line]=LIST[shape],paint=line?`fill="none" stroke="${color}" stroke-width="2.6"`:`fill="${color}"`;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}" ${paint}/></svg>`}
const uri=(shape,color)=>'data:image/svg+xml,'+encodeURIComponent(svg(shape,color)).replace(/'/g,'%27');
function box(c){const g=c.glow/100,dur=(3/(c.speed/100)).toFixed(2);
return`content:"";display:inline-block;width:${c.size}px;height:${c.size}px;background:url("${uri(c.shape,c.color)}") center/contain no-repeat;opacity:${c.opacity/100};filter:brightness(${c.bright/100})${g?` drop-shadow(0 0 ${(4*g).toFixed(1)}px ${c.color}) drop-shadow(0 0 ${(9*g).toFixed(1)}px ${c.color})`:''};animation:${c.anim==='None'?'none':`sh-${c.anim.toLowerCase()} ${dur}s ${c.anim==='Spin'?'linear':'ease-in-out'} infinite`};font-size:0;text-shadow:none;vertical-align:middle`}
function css(){const a=all();if(a.off)return`${MAIN},${Object.values(SMALL).map(x=>x[1]).join(',')},.lr-heart{visibility:hidden}`;
let out='';if(a.all.corner)out+=`${MAIN}{${box(main())}}.lr-heart{font-size:0!important;animation:none;text-shadow:none}main[data-page=home]>.row.between:first-child{position:relative}main[data-page=home]>.row.between:first-child::after{position:absolute;right:18px;top:14px}`;
for(const[k,[,sel]]of Object.entries(SMALL)){const s=a.all[k];if(!s)continue;const d=[];if(s.color)d.push(`color:${s.color}`);if(s.bright&&s.bright!==100)d.push(`filter:brightness(${s.bright/100})`);if(d.length)out+=`${sel}{${d.join(';')}}`}
return out}
/* ---------- controls inside the Appearance Studio ---------- */
const slider=(k,label,min,max,v,unit)=>`<label class="ls-s">${label}<output>${v}${unit}</output><input type="range" min="${min}" max="${max}" step="${k==='size'?1:5}" data-sh="${k}" value="${v}" data-unit="${unit}"></label>`;
const preview=c=>`<div><i style='${box(c)}'></i></div><div><i style='${box(c)}'></i></div>`;
function html(){const c=main(),a=all();
return`<label class="inline"><input type="checkbox" data-sh="master" ${a.off?'':'checked'}> Show decorative elements</label>
<h4>Main symbol</h4><div class="sh-prev" id="shprev">${preview(c)}</div>
<div class="sh-grid">${Object.entries(LIST).map(([k,v])=>`<button type="button" class="sh-b ${c.shape===k?'on':''}" data-shape="${k}" title="${v[0]}" aria-label="${v[0]}" aria-pressed="${c.shape===k}"><img alt="" src='${uri(k,'#72263B')}'></button>`).join('')}</div>
<div class="ls-c"><input type="color" data-sh="color" value="${c.color}" aria-label="Main symbol color"><span>Color</span></div>
${slider('size','Size',20,90,c.size,'px')}${slider('bright','Brightness',40,180,c.bright,'%')}${slider('glow','Glow intensity',0,300,c.glow,'%')}${slider('opacity','Opacity',10,100,c.opacity,'%')}
<label>Animation<select class="field" data-sh="anim">${ANIM.map(x=>`<option ${x===c.anim?'selected':''}>${x}</option>`).join('')}</select></label>${slider('speed','Animation speed',20,300,c.speed,'%')}
<button class="btn sm" data-shx="main">Back to the original symbol</button>
<h4>Small stars and ornaments</h4><p class="meta">Their shapes stay as they are.</p>
${Object.entries(SMALL).map(([k,[name]])=>{const s=a.all[k]||{};return`<div class="ls-c"><input type="color" data-sh="color" data-el="${k}" value="${s.color||'#C6A15B'}" aria-label="${name} color"><span>${name}</span></div><label class="ls-s">Brightness<output>${s.bright||100}%</output><input type="range" min="40" max="180" step="5" data-sh="bright" data-el="${k}" data-unit="%" value="${s.bright||100}" aria-label="${name} brightness"></label>`}).join('')}
<div class="row"><button class="btn sm" data-shx="small">Reset small details</button></div>`}
/* returns true when the panel has to be rebuilt */
function input(t){const k=t.dataset.sh,a=all();if(k==='master'){a.off=!t.checked;return true}
const el=t.dataset.el||'corner',v=t.type==='range'?+t.value:t.value;a.all[el]={...a.all[el],[k]:v};
if(t.type==='range')t.previousElementSibling.textContent=v+t.dataset.unit;if(el==='corner'){const p=$('#shprev');if(p)p.innerHTML=preview(main())}return false}
function action(b){const a=all();if(b.dataset.shape)a.all.corner={...a.all.corner,shape:b.dataset.shape};else if(b.dataset.shx==='main')delete a.all.corner;else for(const k of Object.keys(SMALL))delete a.all[k]}
return{css,html,input,action}
})();
