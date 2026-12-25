/* Shapes for the knowledge map. The silhouette is made of the real points: they take seats along its outline and inside it. */
const LAYOUT=(()=>{
const TAU=2*Math.PI,curve=(f,n=180)=>Array.from({length:n},(_,i)=>f(i/n*TAU)),open=(f,n=200)=>Array.from({length:n+1},(_,i)=>f(i/n)),ring=(cx,cy,r)=>curve(t=>[cx+r*Math.cos(t-Math.PI/2),cy+r*Math.sin(t-Math.PI/2)],60);
const heart=curve(t=>[Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2.5)/16],240);
const wing=[[0,-.28],[.22,-.62],[.55,-.82],[.92,-.8],[1,-.55],[.86,-.2],[.55,-.02],[.82,.14],[.86,.42],[.68,.72],[.4,.76],[.18,.52],[0,.22]];
const starP=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?.44:1.05;return[Math.cos(a)*r,Math.sin(a)*r+.06]});
/* crescent: the outer circle minus a second circle pushed to the upper right */
const moon=(()=>{const c=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)],p=[],A=-1.33,B=.24;for(let i=0;i<=90;i++)p.push(c(0,0,1,A-(TAU-(B-A))*i/90));const[x1,y1]=p[p.length-1],[x0,y0]=p[0],ox=.42,oy=-.3,r=Math.hypot(x1-ox,y1-oy),s=Math.atan2(y1-oy,x1-ox);let e=Math.atan2(y0-oy,x0-ox);while(e<s)e+=TAU;for(let i=1;i<60;i++)p.push(c(ox,oy,r,s+(e-s)*i/60));return p})();
const G={
heart:['Heart',[[heart,1]],1],
butterfly:['Butterfly',[[[...wing,...wing.slice(1,-1).reverse().map(([x,y])=>[-x,y])],1]],1],
flower:['Flower',[[curve(t=>{const r=.58+.47*Math.abs(Math.cos(3*t));return[r*Math.cos(t-Math.PI/2),r*Math.sin(t-Math.PI/2)]},300),1],[ring(0,0,.27),1]],0],
star:['Star',[[starP,1]],1],
moon:['Moon',[[moon,1]],1],
infinity:['Infinity',[[curve(t=>{const d=1+Math.sin(t)**2;return[1.12*Math.cos(t)/d,1.25*Math.sin(t)*Math.cos(t)/d]},200),1]],0],
diamond:['Diamond',[[[[-.55,-.7],[.55,-.7],[1,-.2],[0,.95],[-1,-.2]],1],[[[-1,-.2],[-.4,-.2],[0,-.7],[.4,-.2],[1,-.2]],0],[[[-.4,-.2],[0,.95],[.4,-.2],[-.4,-.2]],0]],0],
crown:['Crown',[[[[-.9,.45],[-1,-.55],[-.45,-.05],[0,-.8],[.45,-.05],[1,-.55],[.9,.45]],1],[[[-.9,.68],[.9,.68]],0]],1],
spiral:['Spiral galaxy',[0,1,2].map(a=>[open(u=>{const r=.1+.95*u,t=a*TAU/3+u*3.9;return[r*Math.cos(t),r*Math.sin(t)*.82]},90),0]),0],
constellation:['Constellation',[[[[-1,.55],[-.68,.2],[-.3,.34],[-.08,-.05],[.3,-.18],[.52,-.62],[.98,-.7],[.86,-.2],[.3,-.18]],0],[[[-.08,-.05],[-.42,-.5],[-.8,-.66]],0],[[[.3,-.18],[.45,.4],[.9,.72]],0]],0],
custom:['My own',null,1],free:['Freeform',null,0]};
const DEF={shape:'heart',size:100,spacing:100,density:40,lines:true,nodes:'dot'};
function conf(){if(!DB.pins){DB.pins={};if(DB.heartPos){DB.pins.heart=DB.heartPos;delete DB.heartPos}}DB.layouts??=[];const c={...DEF,...DB.shapeSet};if(!G[c.shape])c.shape='heart';return c}
const paths=s=>s==='custom'?(DB.customShape?[[DB.customShape.p,DB.customShape.closed?1:0]]:G.heart[1]):G[s][1];
const fills=s=>s==='custom'?!DB.customShape||DB.customShape.closed:!!G[s][2];
const length=(p,closed)=>p.reduce((s,q,i)=>i||closed?s+Math.hypot(q[0]-p.at(i-1)[0],q[1]-p.at(i-1)[1]):s,0);
/* n places spread evenly along one path */
function along(p,closed,n){const q=closed?[...p,p[0]]:p,d=[0];for(let i=1;i<q.length;i++)d.push(d[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const L=d.at(-1);let j=1;
return Array.from({length:n},(_,i)=>{const at=n===1?0:i/(closed?n:n-1)*L;while(j<q.length-1&&d[j]<at)j++;const f=(at-d[j-1])/((d[j]-d[j-1])||1);return[q[j-1][0]+(q[j][0]-q[j-1][0])*f,q[j-1][1]+(q[j][1]-q[j-1][1])*f]})}
function outline(shape,n){const ps=paths(shape),ls=ps.map(([p,c])=>length(p,c)),total=ls.reduce((a,b)=>a+b,0),counts=ls.map(l=>Math.floor(n*l/total));for(let left=n-counts.reduce((a,b)=>a+b,0),i=0;left>0;left--,i++)counts[i%counts.length]++;return ps.map(([p,c],i)=>({pts:along(p,c,counts[i]),closed:!!c}))}
function inner(shape,n){const polys=paths(shape).filter(x=>x[1]).map(x=>x[0].map(([a,b])=>[a*.84,b*.84]));const inside=(x,y)=>polys.reduce((c,poly)=>poly.reduce((c,[x1,y1],i)=>{const[x2,y2]=poly.at(i-1);return(y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1?!c:c},c),false);
let step=Math.sqrt(2.4/n),grid=[];for(let t=0;t<40&&grid.length<n;t++,step*=.92){grid=[];let row=0;for(let y=-1.1;y<=1.1;y+=step*.87,row++)for(let x=-1.15+(row%2)*step/2;x<=1.15;x+=step)if(inside(x,y))grid.push([x,y])}
return grid.length?Array.from({length:n},(_,i)=>grid[Math.floor(i*grid.length/n)]):[]}
const radius=n=>Math.max(240,46*Math.sqrt(n));
/* seat every point: its own dragged spot if it has one, otherwise the free seat nearest to where its connections would put it */
function place(nodes){const c=conf(),n=nodes.length,R=radius(n),size=c.size/100,fill=fills(c.shape),edge=!fill||n<=36?n:Math.min(n,Math.max(24,Math.round(n*c.density/100))),parts=outline(c.shape,edge),seats=parts.flatMap(p=>p.pts);
if(edge<n){const more=inner(c.shape,n-edge);seats.push(...more.length?more:outline(c.shape,n-edge).flatMap(p=>p.pts))}
const ext=a=>{const l=Math.min(...a),h=Math.max(...a);return v=>(v-l)/((h-l)||1)*2-1},fx=ext(nodes.map(q=>q.x)),fy=ext(nodes.map(q=>q.y)),free=new Set(seats.keys()),seated=[],rank={cat:0,topic:1,know:2},pins=DB.pins[c.shape]||{};
[...nodes].sort((a,b)=>(rank[a.kind]??3)-(rank[b.kind]??3)).forEach(q=>{const tx=fx(q.x),ty=fy(q.y);let best,d=1e12;for(const i of free){const e=(seats[i][0]-tx)**2+(seats[i][1]-ty)**2;if(e<d){d=e;best=i}}free.delete(best);seated[best]=q;const pin=pins[q.id];q.x=(pin?pin[0]:seats[best][0]*R)*size;q.y=(pin?pin[1]:seats[best][1]*R)*size;q.fx=q.x;q.fy=q.y});
let at=0;const lines=parts.map(p=>{const l={nodes:seated.slice(at,at+p.pts.length),closed:p.closed};at+=p.pts.length;return l});
const guide=(c.guide??n<30)?outline(c.shape,120).flatMap(p=>p.pts).map(([x,y])=>[x*R*size,y*R*size]):[];
return{lines,guide,R,fill}}
function pin(id,x,y){const c=conf();if(c.shape==='free')DB.mapPos[id]=[Math.round(x),Math.round(y)];else(DB.pins[c.shape]??={})[id]=[Math.round(x*100/c.size),Math.round(y*100/c.size)]}
function reset(){const c=conf();if(c.shape==='free'){DB.mapPos={};POS.clear()}else delete DB.pins[c.shape]}
/* ---------- the selector ---------- */
const icon=s=>{if(s==='free')return'<svg viewBox="-1.3 -1.3 2.6 2.6"><g fill="currentColor"><circle cx="-.8" cy="-.5" r=".16"/><circle cx=".2" cy="-.85" r=".16"/><circle cx=".85" cy="0" r=".16"/><circle cx="-.35" cy=".2" r=".16"/><circle cx=".35" cy=".8" r=".16"/><circle cx="-.85" cy=".75" r=".16"/></g></svg>';
if(s==='custom'&&!DB.customShape)return'<svg viewBox="-1.3 -1.3 2.6 2.6"><path d="M-.8 .8L-.6 .3L.5-.8L.8-.5L-.3 .6Z" fill="none" stroke="currentColor" stroke-width=".13"/></svg>';
return`<svg viewBox="-1.3 -1.3 2.6 2.6">${paths(s).map(([p,c])=>`<path d="M${p.map(q=>q[0].toFixed(2)+' '+q[1].toFixed(2)).join('L')}${c?'Z':''}" fill="none" stroke="currentColor" stroke-width=".11" stroke-linejoin="round"/>`).join('')}</svg>`};
const slider=(k,label,a,b,v)=>`<label class="ls-s">${label}<output>${v}%</output><input type="range" min="${a}" max="${b}" step="5" data-ly="${k}" value="${v}"></label>`;
function html(){const c=conf();return`<details class="ly" ${S.lyOpen===false?'':'open'}><summary>✦ Shape Selector: ${G[c.shape][0]}</summary>
<div class="ly-grid">${Object.entries(G).map(([k,v])=>`<button type="button" class="ly-b ${k===c.shape?'on':''}" data-lys="${k}" aria-pressed="${k===c.shape}">${icon(k)}<span>${v[0]}</span></button>`).join('')}</div>
<div class="ly-ctl">${c.shape==='free'?'':slider('size','Shape size',50,125,c.size)}${slider('spacing','Spacing between points',60,200,c.spacing)}${c.shape!=='free'&&fills(c.shape)?slider('density','Points on the outline',20,100,c.density):''}</div>
<div class="row">${c.shape==='free'?'':`<label class="inline"><input type="checkbox" data-ly="lines" ${c.lines?'checked':''}> Lines along the shape</label><label class="inline"><input type="checkbox" data-ly="guide" ${c.guide??(KG?.nodes.size??0)<30?'checked':''}> Guide dots</label>`}<label class="inline"><input type="checkbox" data-ly="nodes" ${c.nodes==='star'?'checked':''}> Star-shaped points</label>${c.shape==='custom'?'<button type="button" class="btn sm" data-lyx="draw">✎ Draw my shape</button>':''}</div>
<div class="row ly-save"><input class="field" id="ly-name" maxlength="40" placeholder="Name this layout" aria-label="Layout name"><button type="button" class="btn sm fill" data-lyx="save">♡ Save layout</button></div>
<div class="row">${DB.layouts.map(l=>`<span class="ly-saved"><button type="button" class="btn sm" data-lyl="${l.id}">${esc(l.name)}</button><button type="button" class="tool" data-lyd="${l.id}" aria-label="Delete layout ${esc(l.name)}">✕</button></span>`).join('')}</div></details>`}
const again=()=>{TF=null;const y=scrollY;render();scrollTo(0,y)};
const set=(k,v)=>{DB.shapeSet={...conf(),[k]:v}};
function pad(){modal(`<h3>Draw your shape</h3><p class="meta">Draw one line with your finger or mouse.</p><canvas id="lypad" width="300" height="300"></canvas><label class="inline"><input type="checkbox" id="lyclosed" checked> Close the shape and fill it</label><div class="row" style="margin-top:12px"><button type="button" class="btn fill" id="lyuse">Use this shape</button><button type="button" class="btn" id="lyclear">Clear</button><button type="button" class="btn" data-a="close">Cancel</button></div>`);
const cv=$('#lypad'),x=cv.getContext('2d');let pts=[],down=false;const paint=()=>{x.clearRect(0,0,300,300);x.strokeStyle='#8E1A36';x.lineWidth=3;x.lineJoin=x.lineCap='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()};
const spot=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*300/r.height]};
cv.onpointerdown=e=>{down=true;pts=[spot(e)];cv.setPointerCapture(e.pointerId);paint()};cv.onpointermove=e=>{if(!down)return;const p=spot(e),q=pts.at(-1);if(Math.hypot(p[0]-q[0],p[1]-q[1])>4){pts.push(p);paint()}};cv.onpointerup=cv.onpointercancel=()=>down=false;
$('#lyclear').onclick=()=>{pts=[];paint()};
$('#lyuse').onclick=()=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,h=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))/2;if(pts.length<3||h<20)return toast('Draw a bigger shape first.');
DB.customShape={p:pts.map(([a,b])=>[+((a-cx)/h).toFixed(3),+((b-cy)/h).toFixed(3)]),closed:$('#lyclosed').checked};delete DB.pins.custom;set('shape','custom');$('#dlg').close();save();again()}}
document.addEventListener('click',e=>{if(!ready)return;const t=e.target.closest('[data-lys],[data-lyx],[data-lyl],[data-lyd],.ly summary');if(!t)return;const d=t.dataset;
if(t.tagName==='SUMMARY'){S.lyOpen=!t.parentElement.open;return}
if(d.lys){set('shape',d.lys);if(d.lys==='custom'&&!DB.customShape){save();again();return pad()}}
else if(d.lyx==='draw')return pad();
else if(d.lyx==='save'){const c=conf(),name=$('#ly-name').value.trim()||G[c.shape][0]+' '+(DB.layouts.length+1),k=c.shape==='free'?1:c.size/100,pos={};for(const q of KG.nodes.values())pos[q.id]=[Math.round((q.tx??q.x)/k),Math.round((q.ty??q.y)/k)];DB.layouts.push({id:uid(),name,set:c,pos,custom:c.shape==='custom'?DB.customShape:undefined});toast('Layout saved ♡')}
else if(d.lyl){const l=DB.layouts.find(l=>l.id===d.lyl);if(!l)return;DB.shapeSet={...l.set};if(l.custom)DB.customShape=l.custom;const pos=structuredClone(l.pos);if(l.set.shape==='free'){DB.mapPos=pos}else DB.pins[l.set.shape]=pos}
else DB.layouts=DB.layouts.filter(l=>l.id!==d.lyd);
save();again()});
document.addEventListener('input',e=>{if(e.target.dataset.ly&&e.target.type==='range')e.target.previousElementSibling.textContent=e.target.value+'%'});
document.addEventListener('change',e=>{const t=e.target,k=t.dataset.ly;if(!k||!ready)return;set(k,t.type==='range'?+t.value:k==='nodes'?(t.checked?'star':'dot'):t.checked);save();again()});
return{conf,place,pin,reset,html,names:Object.keys(G)}
})();
