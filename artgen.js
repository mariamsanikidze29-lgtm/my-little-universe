/* AI-drawn covers and posters. Claude returns an SVG illustration; this page adds the
   title and the AI label itself and saves a JPEG like any other photo. */
(function(){
const TAG='AI artwork · AI ნამუშევარი';
const STYLES=['Auto','Romantic','Vintage','Minimalist','Mysterious','Dark academia','Fantasy','Classic literature','Psychological','Cinematic'];
const TAKES=['one large central subject seen close up','a wide landscape with a tiny distant figure in silhouette','a view through a window, doorway or arch','a symbolic still life of objects from the story','strong diagonal composition with dramatic light','layered paper-cut depth with foreground framing','a night sky or weather that dominates the scene','a reflection or mirrored double image'];
let job=null,takeAt=Math.floor(Math.random()*TAKES.length);
const dlg=document.createElement('dialog');dlg.id='art';document.body.append(dlg);

function prompt(info,style){return`You are an award-winning illustrator. Draw original ${info.type==='book'?'book-cover':info.type+' poster'} artwork as one SVG.
Work: ${JSON.stringify(info.title)}${info.orig?' (original title '+JSON.stringify(info.orig)+')':''}${info.by?', by '+JSON.stringify(info.by):''}${info.year?', '+info.year:''}. Genre: ${info.genre||'unknown'}.
Story or description: ${JSON.stringify(info.desc||'(none given: use what you reliably know about this work, otherwise evoke the title)')}
Visual style: ${style==='Auto'?'choose the one that best fits this genre and story (romantic, vintage, minimalist, mysterious, dark academia, fantasy, classic literature, psychological, cinematic or another)':style}.
Composition for this version: ${TAKES[takeAt++%TAKES.length]}.
Make it a real illustration of a scene, place or symbols specific to THIS story, with depth, light and texture built from paths, gradients and patterns (at least 40 shapes). Not an icon, not a plain border pattern.
Palette: black, deep burgundy, wine red, champagne gold, with ivory highlights. No pink.
Rules: original art only, never copy an official cover or poster, no likeness of a real person or actor, no trademarked characters. No text, letters or numbers at all. Keep the bottom quarter dark and calm, the title goes there. No <image>, <script>, <foreignObject>, <style> or external references.
Reply with ONLY the SVG, starting <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900"> and ending </svg>. Keep it under 30000 characters.`}

/* keep drawing elements only */
function clean(txt){const a=txt.indexOf('<svg'),b=txt.lastIndexOf('</svg>');if(a<0||b<0)throw{code:'bad'};
 const doc=new DOMParser().parseFromString(txt.slice(a,b+6),'image/svg+xml');if(doc.querySelector('parsererror'))throw{code:'bad'};
 const svg=doc.documentElement;
 svg.querySelectorAll('script,foreignObject,image,text,style,a,iframe').forEach(n=>n.remove());
 [svg,...svg.querySelectorAll('*')].forEach(n=>[...n.attributes].forEach(at=>{const v=at.value;if(/^on/i.test(at.name)||(/href$/i.test(at.name)&&!v.startsWith('#'))||/url\(\s*['"]?(?!#)/i.test(v))n.removeAttribute(at.name)}));
 if(!svg.getAttribute('viewBox'))svg.setAttribute('viewBox','0 0 600 900');svg.setAttribute('width','600');svg.setAttribute('height','900');
 return new XMLSerializer().serializeToString(svg)}

function lines(g,text,max){const out=[];let l='';for(const word of text.split(/\s+/)){let w=word;
 while(g.measureText(w).width>max){let n=w.length;while(n>1&&g.measureText(w.slice(0,n)).width>max)n--;if(l){out.push(l);l=''}out.push(w.slice(0,n));w=w.slice(n)}
 const t=l?l+' '+w:w;if(g.measureText(t).width>max&&l){out.push(l);l=w}else l=t}if(l)out.push(l);return out}

async function compose(svg,info){
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 try{const img=new Image;await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej({code:'bad'});img.src=url});
  const serif="'Bodoni Moda','Noto Serif Georgian',serif";
  try{await Promise.race([Promise.all([document.fonts.load(`600 54px 'Bodoni Moda'`,info.title),document.fonts.load(`400 54px 'Noto Serif Georgian'`,info.title)]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  const c=document.createElement('canvas');c.width=600;c.height=900;const g=c.getContext('2d');
  g.fillStyle='#12050a';g.fillRect(0,0,600,900);g.drawImage(img,0,0,600,900);
  const shade=g.createLinearGradient(0,520,0,900);shade.addColorStop(0,'rgba(10,3,5,0)');shade.addColorStop(.45,'rgba(10,3,5,.82)');shade.addColorStop(1,'rgba(10,3,5,.96)');g.fillStyle=shade;g.fillRect(0,520,600,380);
  g.strokeStyle='#C6A15B';g.lineWidth=2;g.strokeRect(18,18,564,864);
  g.textAlign='center';g.fillStyle='#F6E3B4';
  let size=58,l;do{g.font=`600 ${size}px ${serif}`;l=lines(g,info.title,500);size-=2}while(l.length>3&&size>24);l=l.slice(0,4);
  const lh=(size+2)*1.22;let y=806-(l.length-1)*lh;l.forEach(t=>{g.fillText(t,300,y);y+=lh});
  const sub=[info.by,info.year].filter(Boolean).join(' · ');if(sub){g.fillStyle='#D8BF8A';g.font=`400 22px ${serif}`;g.fillText(sub,300,842,500)}
  g.fillStyle='rgba(216,191,138,.75)';g.font="300 14px 'Jost','Noto Serif Georgian',sans-serif";g.fillText('✦ '+TAG+' ✦',300,870,500);
  return c.toDataURL('image/jpeg',.88)}finally{URL.revokeObjectURL(url)}}

const ERR={not_granted:'Artwork needs your permission to use Claude.',sampling_disabled:'Artwork needs your permission to use Claude.',rate_limited:'Claude is busy or your usage limit is reached. Please try again later.',none:'Artwork creation is not available here. You can still upload an image.'};

function draw(){const j=job;if(!j)return;
 dlg.innerHTML=`<h3>Create artwork</h3><p class="meta" data-noi18n>${esc(j.info.title)}</p>
<div class="art-stage">${j.pick>=0?`<img src="${j.tries[j.pick]}" alt="AI artwork">`:`<div class="ph-cover"><i>✦</i><b data-noi18n>${esc(j.info.title)}</b><i>❦</i></div>`}</div>
${j.busy?'<p class="meta" role="status">Drawing your artwork… this can take up to two minutes.</p>':''}${j.msg?`<p class="meta" role="status">${j.msg}</p>`:''}
${j.tries.length>1?`<div class="art-tries">${j.tries.map((s,i)=>`<button type="button" class="${i===j.pick?'on':''}" data-artdo="pick" data-n="${i}" aria-label="Version ${i+1}"><img src="${s}" alt=""></button>`).join('')}</div>`:''}
<label>Style<select class="field" name="style">${STYLES.map(s=>`<option value="${s}" ${s===j.style?'selected':''}>${s}</option>`).join('')}</select></label>
<div class="row"><button type="button" class="btn ${j.tries.length?'':'fill'}" data-artdo="make" ${j.busy?'disabled':''}>${j.tries.length?'Draw another':'Draw artwork'}</button>
${j.pick>=0?'<button type="button" class="btn fill" data-artdo="use">Use this artwork</button>':''}<label class="btn" style="margin:0">Upload original<input type="file" accept="image/*" hidden data-artup></label></div>
<p class="meta">This is AI-drawn art, not an official cover or poster.</p>`}

function open(info,save){job?.ctl?.abort();job={info,save,tries:[],pick:-1,style:'Auto',busy:false,msg:''};draw();if(!dlg.open)dlg.showModal()}
async function make(){const j=job;if(j.busy)return;j.busy=true;j.msg='';j.ctl=new AbortController();draw();
 try{const sample=await window.claude?.use?.('sample');if(!sample)throw{code:'none'};
  const res=await sample(prompt(j.info,j.style),{cache:false,signal:j.ctl.signal});
  const src=await compose(clean(res.text),j.info);j.tries=[...j.tries,src].slice(-4);j.pick=j.tries.length-1}
 catch(e){j.msg=e?.code==='cancelled'?'':ERR[e?.code]||'The artwork did not work out. Please try again.'}
 j.busy=false;if(job===j&&dlg.open)draw()}
dlg.addEventListener('close',()=>{job?.ctl?.abort();job=null;dlg.innerHTML=''});
dlg.addEventListener('change',async e=>{if(!job)return;if(e.target.name==='style')job.style=e.target.value;
 else if(e.target.hasAttribute('data-artup')&&e.target.files[0]){const j=job;try{const src=await shrink(e.target.files[0]);j.save(src,false);dlg.close()}catch(err){j.msg='That picture could not be opened.';draw()}}});
dlg.addEventListener('click',e=>{const b=e.target.closest('[data-artdo]');if(!b||!job)return;const a=b.dataset.artdo;
 if(a==='make')make();else if(a==='pick'){job.pick=+b.dataset.n;draw()}else if(a==='use'){job.save(job.tries[job.pick],true);dlg.close()}});

/* an original goes first and keeps earlier pictures; new artwork only replaces older artwork */
function put(x,src,ai){const old=pics(x),photo={src,cap:ai?TAG:'',desc:'',...(ai?{ai:true}:{})};
 x.photos=ai?[photo,...old.filter(p=>!p.ai&&p.cap!==TAG)]:[photo,...old];x.img=src}
const infoOf=x=>({type:x.t==='book'?'book':x.kind==='TV series'?'TV series':'movie',title:x.title,orig:x.orig,by:x.t==='book'?x.author:'',year:x.year,genre:x.cat,desc:x.desc||x.note});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-art]');if(b){const x=get(b.dataset.art);if(x)open(infoOf(x),(src,ai)=>{put(get(x.id),src,ai);save();render();toast('Saved to this entry ♡')});return}
 const r=e.target.closest('[data-artr]');if(r){const[t,i]=r.dataset.artr.split(':'),item=SEARCH.item(t,+i);if(!item)return;
  open({type:t==='book'?'book':item.kind==='TV series'?'TV series':'movie',title:item.title,orig:item.orig,by:item.author,year:item.year,genre:item.genre,desc:item.desc},(src,ai)=>{item.art={src,ai};SEARCH.paint(t);toast('Chosen. Press Add to save it.')})}});
window.ARTGEN={TAG,clean,put};
I18N.add({s:['✦ Create artwork','Create artwork','Draw artwork','Draw another','Use this artwork','Upload original','Drawing your artwork… this can take up to two minutes.','This is AI-drawn art, not an official cover or poster.','Artwork needs your permission to use Claude.','Artwork creation is not available here. You can still upload an image.','The artwork did not work out. Please try again.','That picture could not be opened.','Saved to this entry ♡','Chosen. Press Add to save it.','Style','Auto','Romantic','Vintage','Minimalist','Mysterious','Dark academia','Fantasy','Classic literature','Psychological','Cinematic'].join('|')},
 {s:['✦ ნამუშევრის შექმნა','ნამუშევრის შექმნა','დახატვა','სხვა ვარიანტი','ამ ნამუშევრის არჩევა','ორიგინალის ატვირთვა','ნამუშევარს ვხატავ… ამას შეიძლება ორ წუთამდე დასჭირდეს.','ეს AI-ს დახატულია და არა ოფიციალური ყდა ან პოსტერი.','ნამუშევრისთვის საჭიროა Claude-ის გამოყენების ნებართვა.','ნამუშევრის შექმნა აქ მიუწვდომელია. სურათის ატვირთვა მაინც შეგიძლია.','ნამუშევარი ვერ გამოვიდა. სცადე თავიდან.','ეს სურათი ვერ გაიხსნა.','ჩანაწერში შენახულია ♡','არჩეულია. შესანახად დააჭირე „დამატებას“.','სტილი','ავტომატური','რომანტიკული','ვინტაჟური','მინიმალისტური','იდუმალი','ბნელი აკადემია','ფენტეზი','კლასიკური ლიტერატურა','ფსიქოლოგიური','კინემატოგრაფიული'].join('|')});
})();
