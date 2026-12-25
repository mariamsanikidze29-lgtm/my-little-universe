/* One photo system for the whole site. A photo is {src, cap, desc}; the first one is the cover. */
const pics=x=>x.blocks?x.blocks.flatMap(b=>b.photos||[]):x.photos||(x.img?[{src:x.img,cap:''}]:[]);
const allPics=items=>{const seen=new Set();return[...items].sort((a,b)=>b.made-a.made).filter(x=>!sealed(x)).flatMap(x=>pics(x).map(p=>({...p,id:x.id}))).filter(p=>!seen.has(p.src)&&seen.add(p.src))};
const shot=p=>`<div class="card"><img src="${esc(p.src)}" alt="${esc(p.cap||'photo')}" data-a="view" data-id="${p.id}" loading="lazy"></div>`;
const strip=x=>{const l=pics(x);return l.length>1?`<div class="strip" data-a="view" data-id="${x.id}">${l.slice(1,5).map(p=>`<img src="${esc(p.src)}" alt="" loading="lazy">`).join('')}${l.length>5?`<span>+${l.length-5}</span>`:''}</div>`:''};
function collage(x){const l=pics(x);return l.length?`<div class="photos ${esc(x.layout||(l.length>2?'collage':l.length>1?'side':'stack'))}">${l.map(p=>`<figure class="szM fr-polaroid"><img src="${esc(p.src)}" alt="${esc(p.cap||'photo')}">${p.cap?`<figcaption class="cap">${esc(p.cap)}</figcaption>`:''}${p.desc?`<p class="desc">${esc(p.desc)}</p>`:''}</figure>`).join('')}</div>`:''}
const UPICON='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="1"/><path d="M12 16V9m0 0-3 3m3-3 3 3M8 5l1.5-2h5L16 5"/></svg>';
async function readImages(files){const out=[];for(const f of files){if(!f.type.startsWith('image/'))continue;try{out.push(await shrink(f))}catch(e){toast('One picture could not be read. Try a JPG or PNG.')}}return out}
/* ---------- upload, preview, caption, order, replace, delete ---------- */
function PhotoManager(root,item){let list=pics(item).map(p=>({...p})),layout=item.layout||'',busy=Promise.resolve(),from=-1;
const add=files=>busy=busy.then(async()=>{root.classList.add('busy');(await readImages(files)).forEach(src=>list.push({src,cap:'',desc:''}));root.classList.remove('busy');draw()});
function draw(){root.innerHTML=`<p class="pm-title">Photos <span>${list.length?'the first one is the cover':''}</span></p>
<label class="drop" tabindex="0">${UPICON}<b>Add Photo</b><small>Choose from phone or computer, or drag images here</small><input type="file" accept="image/*" multiple hidden></label>
${list.length>1?`<label>Arrangement<select class="field" data-pm="layout">${[['','Automatic'],...Object.entries(LAYOUTS)].map(([k,l])=>`<option value="${k}" ${k===layout?'selected':''}>${l}</option>`).join('')}</select></label>`:''}
<div class="thumbs">${list.map((p,i)=>`<figure draggable="true" data-n="${i}"><img src="${esc(p.src)}" alt="Preview ${i+1}" draggable="false">${i?'':'<i>Cover</i>'}<input class="field" data-pm="cap" data-n="${i}" value="${esc(p.cap)}" placeholder="Caption" aria-label="Caption"><input class="field" data-pm="desc" data-n="${i}" value="${esc(p.desc)}" placeholder="Description" aria-label="Description">
<div class="row"><button type="button" class="tool" data-pm="left" data-n="${i}" aria-label="Move earlier" ${i?'':'disabled'}>←</button><button type="button" class="tool" data-pm="right" data-n="${i}" aria-label="Move later" ${i<list.length-1?'':'disabled'}>→</button><button type="button" class="tool" data-pm="crop" data-n="${i}">✂ Crop</button><label class="tool">Replace<input type="file" accept="image/*" hidden data-pm="swap" data-n="${i}"></label><button type="button" class="tool" data-pm="del" data-n="${i}" aria-label="Delete photo">✕</button></div></figure>`).join('')}</div>`}
const move=(a,b)=>{if(list[a]&&list[b]){list.splice(b,0,...list.splice(a,1));draw()}};
root.onclick=e=>{const b=e.target.closest('button[data-pm]');if(!b)return;const i=+b.dataset.n,k=b.dataset.pm;if(k==='left')move(i,i-1);else if(k==='right')move(i,i+1);else if(k==='del'){list.splice(i,1);draw()}else if(k==='crop')cropper(list[i].src,src=>{list[i].src=src;draw()})};
root.oninput=e=>{const{pm,n}=e.target.dataset;if(pm==='cap'||pm==='desc')list[n][pm]=e.target.value};
root.onchange=e=>{const t=e.target,{pm,n}=t.dataset;if(pm==='layout')layout=t.value;else if(t.type==='file'&&t.files.length){if(pm==='swap'){const p=list[n];busy=busy.then(async()=>{const[src]=await readImages([...t.files]);if(src){p.src=src;draw()}})}else add([...t.files])}};
root.ondragstart=e=>{const f=e.target.closest('figure');if(f){from=+f.dataset.n;e.dataTransfer.setData('text/plain','photo')}};
root.ondragover=e=>{e.preventDefault();root.classList.add('over')};root.ondragleave=()=>root.classList.remove('over');root.ondragend=()=>{from=-1;root.classList.remove('over')};
root.ondrop=e=>{e.preventDefault();e.stopPropagation();root.classList.remove('over');const files=[...e.dataTransfer.files];if(files.length)add(files);else if(from>-1){const f=e.target.closest('figure');if(f)move(from,+f.dataset.n)}from=-1};
draw();return{add,value:()=>list,layout:()=>layout,ready:()=>busy}}
/* ---------- crop and resize ---------- */
function cropper(src,done){const d=document.createElement('dialog');d.id='crop';d.setAttribute('aria-label','Crop and resize');
d.innerHTML=`<h3>Crop & resize</h3><canvas></canvas><p class="meta">Drag the picture to position it.</p>
<div class="two"><label>Shape<select class="field" name="shape"><option value="0">Original</option><option value="1">Square</option><option value="0.8">Portrait 4:5</option><option value="0.75">Portrait 3:4</option><option value="1.3333">Landscape 4:3</option><option value="1.7778">Wide 16:9</option></select></label><label>Saved size<select class="field" name="size"><option value="1100">Large</option><option value="800">Medium</option><option value="500">Small</option></select></label></div>
<label>Zoom<input type="range" name="zoom" min="1" max="4" step="0.01" value="1" style="width:100%"></label>
<div class="row" style="margin-top:14px"><button type="button" class="btn fill" data-c="ok">Apply</button><button type="button" class="btn" data-c="turn">Rotate</button><button type="button" class="btn" data-c="no">Cancel</button></div>`;
document.body.append(d);const cv=d.querySelector('canvas'),ctx=cv.getContext('2d'),q=n=>d.querySelector(`[name=${n}]`);let img=new Image,x=0,y=0,last;
const ratio=()=>+q('shape').value||img.width/img.height;
function geo(W,H){const s=Math.max(W/img.width,H/img.height)*q('zoom').value,w=img.width*s,h=img.height*s;return[w,h,(W-w)*(.5+x),(H-h)*(.5+y)]}
function paint(){const r=ratio(),W=r>=1?520:Math.round(520*r),H=Math.round(W/r);cv.width=W;cv.height=H;const[w,h,ox,oy]=geo(W,H);ctx.drawImage(img,ox,oy,w,h)}
img.onload=()=>{paint();d.showModal()};img.onerror=()=>{toast('This picture cannot be opened for cropping.');d.remove()};img.src=src;
d.oninput=paint;d.onchange=paint;d.onclose=()=>d.remove();
cv.onpointerdown=e=>{last=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointerup=()=>last=null;
cv.onpointermove=e=>{if(!last)return;const k=cv.width/cv.clientWidth,[w,h]=geo(cv.width,cv.height),dx=(e.clientX-last[0])*k,dy=(e.clientY-last[1])*k;last=[e.clientX,e.clientY];
if(w-cv.width>1)x=Math.max(-.5,Math.min(.5,x-dx/(w-cv.width)));if(h-cv.height>1)y=Math.max(-.5,Math.min(.5,y-dy/(h-cv.height)));paint()};
d.onclick=e=>{const c=e.target.dataset.c;if(!c)return;
if(c==='turn'){const t=document.createElement('canvas');t.width=img.height;t.height=img.width;const g=t.getContext('2d');g.translate(t.width,0);g.rotate(Math.PI/2);g.drawImage(img,0,0);const load=img.onload;img=new Image;img.onload=()=>{x=y=0;paint()};img.src=t.toDataURL('image/jpeg',.92);return}
if(c==='ok'){const r=ratio(),z=+q('zoom').value,native=r>=img.width/img.height?img.width/z:img.height*r/z,max=+q('size').value,W=Math.round(Math.min(native,r>=1?max:max*r)),H=Math.round(W/r),out=document.createElement('canvas');out.width=W;out.height=H;const[w,h,ox,oy]=geo(W,H);out.getContext('2d').drawImage(img,ox,oy,w,h);
try{done(out.toDataURL('image/jpeg',.85))}catch(err){toast('This picture cannot be cropped here.')}}
d.close()}}
/* ---------- photos that belong to a whole section, on every page ---------- */
const galleryId=p=>'gallery-'+p;
function editGallery(p,files){const old=get(galleryId(p));modal(`<h3>Photos · ${esc(PAGES[p])}</h3><form><div id="pm"></div><div class="row" style="margin-top:18px"><button class="btn fill">Save</button><button type="button" class="btn" data-a="close">Cancel</button></div></form>`);
const pm=PhotoManager($('#pm'),old||{});if(files)pm.add(files);
$('#dlg form').onsubmit=async e=>{e.preventDefault();await pm.ready();const ph=pm.value(),o={t:'gallery',id:galleryId(p),made:old?.made||stamp(),title:PAGES[p]+' photos',photos:ph,layout:pm.layout(),img:ph[0]?.src||''};
DB.items=DB.items.filter(x=>x.id!==o.id);if(ph.length)DB.items.push(o);save();$('#dlg').close();render()}}
function addPagePhotos(){if(page==='settings'||page==='matrix')return;const g=get(galleryId(page)),m=$('#main'),btn=`<button class="btn addphoto" data-gal="${page}">⇪ Add Photo</button>`;
const top=m.querySelector('.hero > div')||m.querySelector(':scope > .row.between > .row:last-child');if(page!=='home')top?.insertAdjacentHTML('beforeend',btn);
const html=`<section class="gallery" data-drop="${page}">${g?sub(page==='home'?'My photos':'Photos of this section',`<button class="btn sm" data-gal="${page}">Edit photos</button>`)+collage(g):`<button class="drop" data-gal="${page}">${UPICON}<b>Add Photo</b><small>Personal photos for ${esc(PAGES[page])}: click or drag them here</small></button>`}</section>`;
if(page==='home'){if(g)m.firstElementChild.insertAdjacentHTML('afterend',html)}else if(g||page!=='goals')m.insertAdjacentHTML('beforeend',html)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gal]');if(b&&ready)editGallery(b.dataset.gal)});
/* a dropped file never navigates away; it goes where it was dropped */
document.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});
document.addEventListener('drop',e=>{const files=[...e.dataTransfer.files];if(!files.length)return;e.preventDefault();if(!ready||$('#dlg').open)return;
if($('#sheet')&&cur)dropOnPage(e.target,files);else if(PAGES[page]&&page!=='settings')editGallery(page,files)});
