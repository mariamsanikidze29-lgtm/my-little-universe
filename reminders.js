/* Little Reminders: a daily message, history, favorites, your own words, and phone alerts through the calendar */
const LR=(()=>{
const BANK={
'Affirmations':`I am allowed to take up space.|I am enough on an ordinary day too.|My worth was never a to-do list.|I can trust the woman I am becoming.|Good things can find me without a struggle.|I choose to speak to myself kindly.|I am learning, and that counts.|My calm is a kind of strength.|I do not need to be finished to be lovely.|I am capable of beginning again.|What is meant for me has room to arrive.|I hold my dreams with patience.|I am allowed to change my mind.|My story is still being written.|I bring something no one else can.|I can be both soft and sure.|I am proud of how far I have come.|Today I am on my own side.|I welcome a little more joy.|My presence is a gift, not a burden.`,
'Gentle reminders':`Unclench your jaw and let your shoulders drop.|Not everything needs an answer today.|Slow is still a direction.|One thing at a time is plenty.|You can put the heavy thought down for a minute.|Look up from the screen. Find something beautiful.|The day does not have to be perfect to be good.|Your pace belongs to you.|It is fine to leave a little for tomorrow.|Notice the light around you right now.|A small pause is not wasted time.|Let this moment be simple.|You are not behind your own life.|Some answers arrive when you stop chasing them.|Be where your feet are.|Quiet can be very good company.|Keep one promise to yourself today.|Open a window and let the day in.|You may say no without a long story.|Tiny joys are still joys.`,
'Self-love':`Treat yourself like someone you adore.|Your heart has carried a lot. Thank it.|You deserve the tenderness you give away.|Wear the pretty thing on a plain day.|Be gentle with the parts still healing.|You were never meant to be anyone else.|Give yourself the benefit of the doubt.|Your feelings are welcome here.|Romanticize your own little evening.|You are worth the effort you make for others.|Say one nice thing about yourself and mean it.|You do not have to earn softness.|Keep a little love back for yourself.|The way you care is beautiful.|Forgive yourself for not knowing sooner.|You are your longest love story.`,
'Comfort':`It is okay if today felt like a lot.|You do not have to carry it all at once.|This feeling is real, and it can move.|Rest here for a moment. Nothing is asked of you.|Even a grey day is one page, not the book.|You have come through hard hours before.|It is all right to need someone.|Let yourself be held by something kind.|Tomorrow can be approached tomorrow.|You are not too much.|A cry is allowed to be just a cry.|Soft things help: a blanket, a song, a voice.|You can start the day again at any hour.|Nothing has to be solved tonight.|Whatever today gave you, you may set it down.|Someone would be glad to hear from you.`,
'Productivity':`Begin with five small minutes.|Done kindly is better than perfect someday.|Choose the one task that lightens the rest.|Clear one corner and let that be a win.|Start before you feel ready.|Put your phone away for one chapter of focus.|Write it down so your mind can rest.|The first step may be very small.|Finish one thing and enjoy crossing it out.|Your future self likes this effort.|Protect one quiet hour for what matters.|Progress often looks ordinary up close.|Make the next action easy to start.|Take the break before you are exhausted.|Return to it gently. That is discipline too.|A little every day builds something real.`,
'Confidence':`Walk in as if you were invited, because you were.|Your voice deserves to finish its sentence.|You can be nervous and still do it.|Ask for what you would like.|Stop shrinking to fit the room.|You have handled harder things than this.|Let them see you try.|You need no one's permission to begin.|Stand tall. Breathe out. Go.|Your ideas are worth saying aloud.|Courage can be very quiet.|You are more prepared than you feel.|Take the compliment and say thank you.|Choose the bold little thing today.|Doubt is a visitor, not the owner.|You are allowed to be seen shining.`,
'Self-care':`Drink a glass of water, slowly.|Have you eaten something nourishing?|Stretch your neck and take a long breath.|Step outside for a few minutes if you can.|Rest your eyes: look far away for a while.|Wash your face and begin fresh.|Put on a song that loosens you.|Tidy the spot where you sit.|Send a kind message to someone you love.|Give yourself an earlier night.|Move your body in a way that feels nice.|Make your drink in the pretty cup.|Change into something that feels like comfort.|Breathe in for four, out for six.|Plan one thing to look forward to.|Charge your own battery, not only your phone's.`,
'Surprises':`Surprise: tonight, light something that smells lovely.|A tiny mission: find three burgundy things today.|Play the song you loved years ago.|Take a photo of something golden for your diary.|Write one line to yourself one year from now.|Buy or pick one flower, just because.|Dance for one whole song.|Read a page of something beautiful.|Give a sincere compliment to someone today.|Try a different road and notice what is new.|Name the best thing that happened this week.|Make an ordinary meal feel like a date.|Look for the moon tonight.|Add one dream to your vision board.|Call the person who makes you laugh.|Leave a sweet note where you will find it later.`};
I18N.add(BANK,KA_LR);
const TYPES=[...Object.keys(BANK).filter(t=>t!=='Surprises'),'My own'];
const DEF={on:false,perDay:3,times:['09:00','14:00','20:00'],qFrom:'22:00',qTo:'08:00',types:[...TYPES],surprise:true,days:30,plan:{},used:[],favs:[],custom:[]};
const SPREAD={1:['09:00'],2:['09:00','20:00'],3:['09:00','14:00','20:00'],4:['09:00','12:30','16:00','20:00'],5:['09:00','11:30','14:00','17:00','20:30']};
const rnd=a=>a[Math.floor(Math.random()*a.length)],hm=()=>new Date().toTimeString().slice(0,5),plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const quiet=t=>{const{qFrom:a,qTo:b}=DB.rem;return a===b?false:a<b?t>=a&&t<b:t>=a||t<b};
function init(){if(DB.rem)return false;DB.rem=structuredClone(DEF);const old=DB.reminder;if(old&&old!=='Be as kind to yourself as you are to others.')DB.rem.custom.push(old);return true}
function pick(surprise){const r=DB.rem,types=surprise?['Surprises']:r.types;let pool=types.flatMap(t=>t==='My own'?r.custom:BANK[t]?.split('|')||[]);if(!pool.length)pool=BANK['Gentle reminders'].split('|');
let fresh=pool.filter(m=>!r.used.includes(m));if(!fresh.length){const last=r.used.at(-1);r.used=r.used.filter(m=>!pool.includes(m));fresh=pool.filter(m=>m!==last);if(!fresh.length)fresh=pool}const m=rnd(fresh);r.used.push(m);return m}
function day(d,after){const r=DB.rem,list=(r.on?r.times.slice(0,r.perDay):['09:00']).filter(t=>(!r.on||!quiet(t))&&t>after).map(t=>[t,pick()]);
if(r.on&&r.surprise&&Math.random()<2/7){const free=[];for(let h=8;h<23;h++)for(const m of['15','45']){const t=String(h).padStart(2,'0')+':'+m;if(!quiet(t)&&t>after)free.push(t)}if(free.length)list.push([rnd(free),pick(true),1])}
return list.sort((a,b)=>a[0].localeCompare(b[0]))}
/* fill the plan once, so the site and the phone calendar always show the same words at the same time */
function ensure(){let changed=init();const r=DB.rem;for(const d of Object.keys(r.plan))if(d<plus(-45)){delete r.plan[d];changed=true}
for(let i=0;i<r.days;i++){const d=plus(i);if(r.plan[d])continue;r.plan[d]=day(d,'');changed=true}
if(!r.plan[today()].length){r.plan[today()]=[['00:00',pick()]];changed=true}if(r.used.length>400)r.used=r.used.slice(-300);return changed}
/* after a settings change: what has already arrived stays, what is ahead is planned again */
function replan(){const r=DB.rem,t=today(),now=hm(),gone=(r.plan[t]||[]).filter(x=>x[0]<=now);const dropped=new Set(Object.entries(r.plan).flatMap(([d,l])=>d>t?l:d===t?l.filter(x=>x[0]>now):[]).map(x=>x[1]));r.used=r.used.filter(m=>!dropped.has(m));for(const d of Object.keys(r.plan))if(d>=t)delete r.plan[d];r.plan[t]=[...gone,...day(t,now)];ensure()}
const todays=()=>{const l=DB.rem.plan[today()],now=hm();return[...l].reverse().find(x=>x[0]<=now)||l[0]};
const history=()=>Object.keys(DB.rem.plan).sort().reverse().flatMap(d=>d>today()?[]:[...DB.rem.plan[d]].reverse().filter(x=>d<today()||x[0]<=hm()).map(x=>({d,t:x[0],m:x[1],s:x[2]})));
const row=(m,meta,extra='')=>`<li class="lr-row"><span class="lr-glow" aria-hidden="true">${DB.rem.favs.includes(m)?'♥':'✦'}</span><div><p>${esc(m)}</p>${meta?`<small>${esc(meta)}</small>`:''}</div><span class="lr-btns"><button class="btn sm" data-r="fav" data-m="${esc(m)}" aria-label="Favorite">${DB.rem.favs.includes(m)?'♥ Saved':'♡ Save'}</button>${extra}</span></li>`;
const list=(a,empty)=>a.length?`<ul class="lr-list">${a.join('')}</ul>`:`<div class="empty">${empty}</div>`;
const nice=d=>d===today()?'Today':new Date(d+'T12:00').toLocaleDateString('en',{day:'numeric',month:'short'});
const hero=()=>{const m=todays()[1];return`<div class="lr-hero"><span class="lr-heart" aria-hidden="true">♥</span><p class="lr-msg">${esc(m)}</p><div class="row"><button class="btn sm" data-r="fav" data-m="${esc(m)}">${DB.rem.favs.includes(m)?'♥ Saved':'♡ Save'}</button>${page==='home'?'<a class="btn sm" href="#reminders">All little reminders</a>':'<button class="btn sm" data-r="surprise">✦ Surprise me</button>'}</div></div>`};
function view(){if(ensure())save();const r=DB.rem,h=history(),shown=S.more?h:h.slice(0,12);
return head('Little Reminders','Soft words through your day')+hero()+`
<div class="two sec"><div class="card"><div><h3>Your rhythm</h3>
<label class="inline"><input type="checkbox" data-rs="on" ${r.on?'checked':''}> Reminders on</label>
<label>Reminders per day<select class="field" data-rs="perDay">${[1,2,3,4,5].map(n=>`<option ${n===r.perDay?'selected':''}>${n}</option>`).join('')}</select></label>
<p class="meta">Times</p><div class="row">${r.times.slice(0,r.perDay).map((t,i)=>`<label class="lr-time"><input type="time" class="field" data-time="${i}" value="${t}" aria-label="Reminder ${i+1}">${quiet(t)?'<small>in quiet hours, skipped</small>':''}</label>`).join('')}</div>
<p class="meta">Quiet hours</p><div class="row"><label>From<input type="time" class="field" data-rs="qFrom" value="${r.qFrom}"></label><label>Until<input type="time" class="field" data-rs="qTo" value="${r.qTo}"></label></div>
<label class="inline"><input type="checkbox" data-rs="surprise" ${r.surprise?'checked':''}> Random little surprises (about twice a week)</label>
<p class="meta">Messages I like</p><div class="checks">${TYPES.map(t=>`<label><input type="checkbox" data-type="${t}" ${r.types.includes(t)?'checked':''}> ${t}</label>`).join('')}</div></div></div>
<div class="card"><div><h3>On your phone</h3>${r.on?`<p>This site cannot send push messages while it is closed. Your phone’s calendar can: add the reminders below and each one arrives as a calendar alert with the message on it.</p>
<label>How far ahead<select class="field" data-rs="days">${[14,30,60,90].map(n=>`<option value="${n}" ${n===r.days?'selected':''}>${n} days</option>`).join('')}</select></label>
<button class="btn fill" data-r="ics">Add to my phone calendar</button>
<p class="meta"><b>iPhone:</b> open this site in Safari, press the button, open the file and choose Add All. Pick a new calendar named “Little Reminders” if asked. In Settings, allow Calendar notifications on the Lock Screen.</p>
<p class="meta"><b>Android:</b> open the file with your calendar app. For Google Calendar, import it at calendar.google.com on a computer into a new “Little Reminders” calendar, and set that calendar’s notification to “at time of event”.</p>
<p class="meta">Changed your times or messages, or turning reminders off? Delete the “Little Reminders” calendar on your phone first, then add again if you want. Come back before the last day to add more.</p>`:'<p>Turn “Reminders on” to get alerts on your phone. Nothing asks for permission until you add them to your calendar.</p>'}</div></div></div>
${sub('My own reminders')}<form class="row" id="lr-add"><input class="field" name="m" maxlength="160" placeholder="Write something kind to yourself" required><button class="btn fill">Add</button></form>${list(r.custom.map((m,i)=>row(m,'',`<button class="btn sm" data-r="del" data-i="${i}" aria-label="Delete">✕</button>`)),'Your own words will live here.')}
${sub('Favorites')}${list(r.favs.map(m=>row(m,'')),'Press ♡ on any message to keep it here.')}
${sub('History')}${list(shown.map(x=>row(x.m,nice(x.d)+(x.t!=='00:00'?' · '+x.t:'')+(x.s?' · surprise':''))),'Messages appear here as their time comes.')}${h.length>shown.length?'<button class="btn" data-r="more">Show older</button>':''}`}
const esc_ics=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n');
/* calendar lines may be 75 bytes at most; Georgian letters take three each */
const fold=l=>{let out='',n=0;for(const c of l){const b=new TextEncoder().encode(c).length;if(n+b>73){out+='\r\n ';n=1}out+=c;n+=b}return out};
function ics(){const r=DB.rem,now=today()+hm(),stampNow=new Date().toISOString().replace(/[-:]|\.\d+/g,''),ev=[];
for(let i=0;i<r.days;i++){const d=plus(i);(r.plan[d]||[]).forEach(([t,m],n)=>{if(d+t<=now)return;const at=d.replace(/-/g,'')+'T'+t.replace(':','')+'00';ev.push(['BEGIN:VEVENT',`UID:lr-${d}-${n}@little-universe`,'DTSTAMP:'+stampNow,'DTSTART:'+at,'DURATION:PT5M','SUMMARY:'+esc_ics('♥ '+I18N.t(m)),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc_ics(I18N.t(m)),'TRIGGER:PT0M','END:VALARM','END:VEVENT'])})}
return{count:ev.length,text:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//My Little Universe//Little Reminders//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Little Reminders',...ev.flat(),'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'}}
async function send(){if(ensure())save();const{count,text}=ics(),filename='little-reminders.ics';if(!count)return toast('No upcoming times. Check your times and quiet hours.');
try{const dl=window.claude?.use&&await window.claude.use('downloads');if(dl)await dl.save({filename,data:text});else{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([text],{type:'text/calendar'}));l.download=filename;l.click()}toast(count+' reminders are in the file. Open it to add them to your calendar.')}catch(e){if(e.code!=='declined')toast('The file could not be saved here. Try opening the site in your browser.')}}
const redraw=()=>{const y=scrollY;render();scrollTo(0,y)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b||!ready)return;const r=DB.rem,{r:a,m,i}=b.dataset;
if(a==='ics')return send();if(a==='more'){S.more=true;return redraw()}
if(a==='surprise'){const t=today(),x=[hm(),pick(true),1];r.plan[t]=[...r.plan[t],x].sort((p,q)=>p[0].localeCompare(q[0]))}
else if(a==='fav')r.favs=r.favs.includes(m)?r.favs.filter(f=>f!==m):[m,...r.favs];
else if(a==='del'){r.custom.splice(+i,1);replan()}
redraw();save()});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(!ready||!(d.rs||d.type||d.time))return;const r=DB.rem;
if(d.type){r.types=t.checked?[...r.types,d.type]:r.types.filter(x=>x!==d.type)}
else if(d.time){if(!t.value)return;r.times[+d.time]=t.value}
else if(d.rs==='on'||d.rs==='surprise')r[d.rs]=t.checked;
else if(d.rs==='perDay'){r.perDay=+t.value;r.times=[...SPREAD[r.perDay]]}
else if(d.rs==='days')r.days=+t.value;
else if(t.value)r[d.rs]=t.value;
if(d.rs!=='days')replan();else ensure();redraw();save()});
document.addEventListener('submit',e=>{if(e.target.id!=='lr-add')return;e.preventDefault();const m=new FormData(e.target).get('m').trim();if(!m||DB.rem.custom.includes(m))return;DB.rem.custom.unshift(m);replan();redraw();save()});
/* while the site is open, a soft card appears at each reminder time */
let shown='';setInterval(()=>{if(!ready||!DB.rem?.on)return;const t=today(),now=hm(),x=(DB.rem.plan[t]||[]).find(x=>x[0]===now);if(!x||shown===t+now)return;shown=t+now;
document.querySelector('.lr-pop')?.remove();const p=document.createElement('div');p.className='lr-pop';p.setAttribute('role','status');p.innerHTML=`<span class="lr-glow">♥</span><p>${esc(x[1])}</p><button class="btn sm" aria-label="Close">✕</button>`;p.querySelector('button').onclick=()=>p.remove();document.body.append(p)},15000);
P.reminders=view;
return{home:()=>{if(ensure())save();return hero()},ics}
})();
