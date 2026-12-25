/* My Destiny Matrix: 22 Arcana method (Natalia Ladini system). A spiritual tool, not a scientific one. */
const MX=(()=>{
const red=n=>{while(n>22)n=String(n).split('').reduce((s,d)=>s+ +d,0);return n};
const add=(...a)=>red(a.reduce((s,n)=>s+n,0));
/* points that depend on the five main ones; also used for two people combined */
function derive(A,B,C,D){const E=add(A,B,C,D),p={A,B,C,D,E};
  Object.assign(p,{F:add(A,B),G:add(B,C),H:add(C,D),I:add(D,A)});
  for(const k of['A','B','C','D']){const l=k.toLowerCase();p[l+'2']=add(p[k],E);p[l+'1']=add(p[k],p[l+'2'])}
  p.a3=add(p.a2,E);p.b3=add(p.b2,E);
  p.S=add(p.F,p.G,p.H,p.I);for(const k of['F','G','H','I']){const l=k.toLowerCase();p[l+'2']=add(p[k],p.S);p[l+'1']=add(p[k],p[l+'2'])}
  p.R=add(p.d2,p.c2);p.love=add(p.d2,p.R);p.cash=add(p.c2,p.R);
  p.sky=add(B,D);p.earth=add(A,C);p.personal=add(p.sky,p.earth);p.male=add(p.F,p.H);p.female=add(p.G,p.I);p.social=add(p.male,p.female);p.spirit=add(p.personal,p.social);
  return p}
function calc(date){const[y,m,d]=date.split('-').map(Number);return derive(red(d),m,red(String(y).split('').reduce((s,c)=>s+ +c,0)),red(red(d)+m+red(String(y).split('').reduce((s,c)=>s+ +c,0))))}
function combine(a,b){const x=calc(a),y=calc(b);return derive(add(x.A,y.A),add(x.B,y.B),add(x.C,y.C),add(x.D,y.D))}
const valid=s=>{if(!/^\d{4}-\d\d-\d\d$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s&&s>='1900-01-01'&&d<=new Date()};

const ZONES={core:['Centre','#F3DFA8'],self:['Personality & talents','#D8BF8A'],money:['Money channel','#B8912F'],love:['Love line','#B0304F'],tail:['Karmic tail','#8E1430'],family:['Family lineage','#9A5A3C'],purpose:['Purpose','#C6A15B']};
/* position: zone, title, what it represents, which part of an arcana answers it first, the question to ask */
const POS={
A:['self','Portrait: the day energy','The left point, from your day of birth. It is how you come across first: your manner, instincts and visible character.','pers','How do people meet this energy in me?'],
a1:['self','Portrait: outer layer','A supporting point on the left arm. It shades your first impression with a second habit.','plus','Which of these qualities do others notice in me?'],
a2:['self','Portrait: inner layer','The left arm point nearer the centre: the private motive beneath your manner.','lesson','What drives me when nobody is watching?'],
a3:['self','Portrait: heart of the arm','The point closest to the centre on the left: how your character feeds your inner self.','grow','What helps my outside match my inside?'],
B:['self','Talents: the month energy','The top point, from your month of birth. It stands for inspiration, natural gifts and your link with something higher.','work','Which gift comes to me most easily?'],
b1:['self','Talent you show','A talent point on the sky line: an ability that can be seen and trained.','plus','Where have I already used this gift?'],
b2:['self','Talent you carry','A deeper talent point, often noticed later in life.','work','What did I love doing as a child?'],
b3:['self','Inner inspiration','The talent point nearest the centre: what refills your energy.','grow','What makes me feel inspired again?'],
C:['money','Material world: the year energy','The right point, from your birth year. It describes work, achievement and the material task.','work','What kind of work lets me use this energy well?'],
c1:['money','Material habit','The outer money point on the right arm: habits around work and earning.','work','What habit helps or harms my income?'],
c2:['money','Money entrance','The right arm point nearer the centre. It opens the money line.','work','Through what activity does money prefer to come?'],
cash:['money','Money channel: how money flows','The middle of the money line: the behaviour that widens or narrows the flow.','work','What blocks my earning, and what opens it?'],
R:['love','Meeting point of love and money','The hub shared by the love and money lines: what has to be balanced for both to grow.','lesson','What one attitude affects both my relationships and my income?'],
love:['love','Love line: the relationship dynamic','The middle of the love line: how closeness develops and what a relationship asks of you.','love','What do I repeat in relationships?'],
d2:['love','Partner and relationship entrance','The bottom arm point nearer the centre. It opens the love line and also belongs to the karmic tail.','love','What do I look for in a partner?'],
d1:['tail','Karmic tail: middle','The middle number of the karmic tail: how an old pattern repeats today.','minus','When does this pattern show up in my life now?'],
D:['tail','Karmic tail: root','The bottom point: the root lesson that the matrix links with past experience.','past','What would it look like to answer this differently?'],
E:['core','Centre: your core energy','The middle of the matrix, the sum of the four main points. It is read as your comfort zone and inner self.','pers','When do I feel most like myself?'],
F:['family','Father’s line, inherited gift','Upper left corner: talents passed down through the paternal side (read symbolically).','plus','Which strength did I receive from this side?'],
H:['family','Father’s line, inherited task','Lower right corner: what the paternal line leaves for you to work through.','lesson','Which family habit ends with me?'],
G:['family','Mother’s line, inherited gift','Upper right corner: talents passed down through the maternal side.','plus','Which strength did I receive from this side?'],
I:['family','Mother’s line, inherited task','Lower left corner: what the maternal line leaves for you to work through.','lesson','Which family habit ends with me?'],
sky:['purpose','Sky line','Month and karmic root together: your inner, spiritual search.','lesson','What gives my life meaning?'],
earth:['purpose','Earth line','Day and year together: your practical life in the world.','work','What do I want to build?'],
personal:['purpose','Personal purpose','Sky and earth combined. Read as the main task up to about age 40: becoming yourself.','lesson','Who am I when I choose for myself?'],
social:['purpose','Social purpose','Both family lines combined. Read as the task of about 40 to 60: your place among people.','work','What do I contribute to others?'],
spirit:['purpose','Life mission','Personal and social purpose combined: the wider mission that matures over time.','lesson','What do I want to leave behind?'],
male:['family','Father’s line, combined','The two paternal corners added together.','lesson','What is the theme of this side of the family?'],
female:['family','Mother’s line, combined','The two maternal corners added together.','lesson','What is the theme of this side of the family?']};
for(const k of['f','g','h','i']){const K=k.toUpperCase(),b=POS[K];POS[k+'1']=['family',b[1]+': outer point','A supporting point on this ancestral diagonal, showing how the pattern is expressed outwardly.','plus','How does this show in my behaviour?'];POS[k+'2']=['family',b[1]+': inner point','A supporting point nearer the centre, showing how the family pattern affects your inner life.','minus','How does this feel inside me?']}
const PART={es:'Essence',plus:'Positive qualities and strengths',minus:'Negative qualities and challenges',lesson:'Purpose and lessons',pers:'Influence on personality',love:'Love and relationships',work:'Career, money and talents',grow:'What to learn or improve',past:'Past-life story (spiritual interpretation)'};
const ka=()=>I18N.lang==='ka',L=(en,g)=>ka()?g:en;
const ZKA={core:'ცენტრი',self:'პიროვნება და ნიჭი',money:'ფულის არხი',love:'სიყვარულის ხაზი',tail:'კარმული კუდი',family:'გვარის ხაზი',purpose:'დანიშნულება'};
const zn=k=>ka()?ZKA[k]:ZONES[k][0];
/* position: title, what it represents, the question to ask */
const PKA={
A:['პორტრეტი: დაბადების დღის ენერგია','მარცხენა წერტილი, დაბადების დღიდან. ასე ჩანხარ პირველ რიგში: შენი მანერა, ინსტინქტები და ხილული ხასიათი.','როგორ ხვდებიან ადამიანები ჩემში ამ ენერგიას?'],
a1:['პორტრეტი: გარე შრე','დამხმარე წერტილი მარცხენა მკლავზე. პირველ შთაბეჭდილებას მეორე ჩვევით აფერადებს.','ამ თვისებებიდან რომელს ამჩნევენ სხვები ჩემში?'],
a2:['პორტრეტი: შიდა შრე','მარცხენა მკლავის წერტილი ცენტრთან ახლოს: ფარული მოტივი შენი ქცევის უკან.','რა მამოძრავებს, როცა არავინ მიყურებს?'],
a3:['პორტრეტი: მკლავის გული','ცენტრთან ყველაზე ახლო წერტილი მარცხნივ: როგორ კვებავს ხასიათი შინაგან „მეს“.','რა მეხმარება, რომ გარეგნული შიგნითას დაემთხვეს?'],
B:['ნიჭი: დაბადების თვის ენერგია','ზედა წერტილი, დაბადების თვიდან. აღნიშნავს შთაგონებას, თანდაყოლილ ნიჭს და კავშირს უფრო მაღალთან.','რომელი ნიჭი მეძლევა ყველაზე ადვილად?'],
b1:['ნიჭი, რომელსაც აჩვენებ','ნიჭის წერტილი ცის ხაზზე: უნარი, რომელიც ჩანს და იწვრთნება.','სად გამომიყენებია უკვე ეს ნიჭი?'],
b2:['ნიჭი, რომელსაც ატარებ','უფრო ღრმა წერტილი, რომელსაც ხშირად ცხოვრებაში გვიან ამჩნევენ.','რის კეთება მიყვარდა ბავშვობაში?'],
b3:['შინაგანი შთაგონება','ნიჭის წერტილი ცენტრთან ყველაზე ახლოს: ის, რაც ენერგიას გივსებს.','რა მაძლევს ისევ შთაგონებას?'],
C:['მატერიალური სამყარო: დაბადების წლის ენერგია','მარჯვენა წერტილი, დაბადების წლიდან. აღწერს საქმეს, მიღწევას და მატერიალურ ამოცანას.','რა საქმე მაძლევს ამ ენერგიის კარგად გამოყენების საშუალებას?'],
c1:['მატერიალური ჩვევა','ფულის გარე წერტილი მარჯვენა მკლავზე: შრომისა და შემოსავლის ჩვევები.','რომელი ჩვევა ეხმარება ან ვნებს ჩემს შემოსავალს?'],
c2:['ფულის შესასვლელი','მარჯვენა მკლავის წერტილი ცენტრთან ახლოს. აქ იწყება ფულის ხაზი.','რომელი საქმიანობით ურჩევნია ფულს მოსვლა?'],
cash:['ფულის არხი: როგორ მოედინება ფული','ფულის ხაზის შუა წერტილი: ქცევა, რომელიც დინებას აფართოებს ან ავიწროებს.','რა მიბლოკავს შემოსავალს და რა ხსნის მას?'],
R:['სიყვარულისა და ფულის შეხვედრის წერტილი','სიყვარულისა და ფულის ხაზების საერთო კვანძი: რა უნდა დაბალანსდეს, რომ ორივე გაიზარდოს.','რომელი დამოკიდებულება მოქმედებს ურთიერთობებზეც და შემოსავალზეც?'],
love:['სიყვარულის ხაზი: ურთიერთობის დინამიკა','სიყვარულის ხაზის შუა წერტილი: როგორ ვითარდება სიახლოვე და რას გთხოვს ურთიერთობა.','რას ვიმეორებ ურთიერთობებში?'],
d2:['პარტნიორისა და ურთიერთობის შესასვლელი','ქვედა მკლავის წერტილი ცენტრთან ახლოს. აქ იწყება სიყვარულის ხაზი და ის კარმულ კუდსაც ეკუთვნის.','რას ვეძებ პარტნიორში?'],
d1:['კარმული კუდი: შუა','კარმული კუდის შუა რიცხვი: როგორ მეორდება ძველი სქემა დღეს.','როდის ჩნდება ეს სქემა ახლა ჩემს ცხოვრებაში?'],
D:['კარმული კუდი: ფესვი','ქვედა წერტილი: ძირითადი გაკვეთილი, რომელსაც მატრიცა წარსულ გამოცდილებას უკავშირებს.','როგორი იქნებოდა ამაზე სხვაგვარი პასუხი?'],
E:['ცენტრი: შენი ძირითადი ენერგია','მატრიცის შუაგული, ოთხი მთავარი წერტილის ჯამი. იკითხება, როგორც კომფორტის ზონა და შინაგანი „მე“.','როდის ვგრძნობ თავს ყველაზე მეტად საკუთარ თავად?'],
F:['მამის ხაზი: მემკვიდრეობით მიღებული ნიჭი','ზედა მარცხენა კუთხე: მამის მხრიდან გადმოცემული ნიჭი (სიმბოლურად).','რომელი ძალა მივიღე ამ მხრიდან?'],
H:['მამის ხაზი: მემკვიდრეობით მიღებული ამოცანა','ქვედა მარჯვენა კუთხე: რას გიტოვებს მამის ხაზი სამუშაოდ.','რომელი ოჯახური ჩვევა სრულდება ჩემზე?'],
G:['დედის ხაზი: მემკვიდრეობით მიღებული ნიჭი','ზედა მარჯვენა კუთხე: დედის მხრიდან გადმოცემული ნიჭი.','რომელი ძალა მივიღე ამ მხრიდან?'],
I:['დედის ხაზი: მემკვიდრეობით მიღებული ამოცანა','ქვედა მარცხენა კუთხე: რას გიტოვებს დედის ხაზი სამუშაოდ.','რომელი ოჯახური ჩვევა სრულდება ჩემზე?'],
sky:['ცის ხაზი','თვე და კარმული ფესვი ერთად: შინაგანი, სულიერი ძიება.','რა ანიჭებს აზრს ჩემს ცხოვრებას?'],
earth:['მიწის ხაზი','დღე და წელი ერთად: პრაქტიკული ცხოვრება სამყაროში.','რისი აშენება მინდა?'],
personal:['პირადი დანიშნულება','ცა და მიწა გაერთიანებული. იკითხება, როგორც მთავარი ამოცანა დაახლოებით 40 წლამდე: საკუთარ თავად ჩამოყალიბება.','ვინ ვარ, როცა საკუთარი თავისთვის ვირჩევ?'],
social:['სოციალური დანიშნულება','ორივე გვარის ხაზი ერთად. იკითხება, როგორც დაახლოებით 40-დან 60 წლამდე ამოცანა: შენი ადგილი ადამიანებს შორის.','რა წვლილი შემაქვს სხვების ცხოვრებაში?'],
spirit:['ცხოვრების მისია','პირადი და სოციალური დანიშნულება გაერთიანებული: უფრო ფართო მისია, რომელიც დროთა განმავლობაში მწიფდება.','რისი დატოვება მინდა ჩემ შემდეგ?'],
male:['მამის ხაზი: გაერთიანებული','მამის ხაზის ორი კუთხის ჯამი.','რა არის ოჯახის ამ მხარის თემა?'],
female:['დედის ხაზი: გაერთიანებული','დედის ხაზის ორი კუთხის ჯამი.','რა არის ოჯახის ამ მხარის თემა?']};
for(const k of['f','g','h','i']){const b=PKA[k.toUpperCase()];PKA[k+'1']=[b[0]+', გარე წერტილი','დამხმარე წერტილი გვარის ამ დიაგონალზე: როგორ ვლინდება სქემა გარეთ.','როგორ ჩანს ეს ჩემს ქცევაში?'];PKA[k+'2']=[b[0]+', შიდა წერტილი','დამხმარე წერტილი ცენტრთან ახლოს: როგორ მოქმედებს ოჯახური სქემა შინაგან ცხოვრებაზე.','როგორ იგრძნობა ეს ჩემს შიგნით?']}
const pn=id=>ka()?PKA[id][0]:POS[id][1],pd=id=>ka()?PKA[id][1]:POS[id][2],pq=id=>ka()?PKA[id][2]:POS[id][4];
const PART_KA={es:'არსი',plus:'დადებითი თვისებები და ძლიერი მხარეები',minus:'უარყოფითი თვისებები და გამოწვევები',lesson:'დანიშნულება და გაკვეთილები',pers:'გავლენა პიროვნებაზე',love:'სიყვარული და ურთიერთობები',work:'კარიერა, ფული და ნიჭი',grow:'რა ისწავლო ან გააუმჯობესო',past:'წარსული ცხოვრების ამბავი (სულიერი ინტერპრეტაცია)'};
const part=k=>ka()?PART_KA[k]:PART[k];
const ar=n=>(ka()?ARCANA_KA:ARCANA)[n-1];
const past=a=>L(`In the spiritual tradition this is read as the story of ${a.past}. Treat it as a symbol to reflect on, not a fact about a previous life.`,`სულიერ ტრადიციაში ეს ასეთ ამბად იკითხება: ${a.past}. მიიღე ის საფიქრალ სიმბოლოდ და არა წარსული ცხოვრების ფაქტად.`);
const val=(a,k)=>k==='past'?past(a):a[k];
function reading(n,id){const a=ar(n),P=POS[id],first=P[3],order=[first,...['es','plus','minus','lesson','pers','love','work','grow'].filter(k=>k!==first)];
  return{a,P,sections:[[L('What this position represents','რას ნიშნავს ეს პოზიცია'),pd(id)],[L('This energy in this position','ეს ენერგია ამ პოზიციაში'),L(`${a.name} (${n}) speaks here through ${a.key}. Ask yourself: ${pq(id)}`,`${a.name} (${n}) აქ ვლინდება ამ თემებით: ${a.key}. ჰკითხე საკუთარ თავს: ${pq(id)}`)],...order.map(k=>[part(k),val(a,k)]),[L('Practical recommendations','პრაქტიკული რჩევები'),a.tips]]}}
const secs=s=>s.map(([h,t])=>`<h4>${h}</h4>${Array.isArray(t)?`<ul>${t.map(x=>`<li>${x}</li>`).join('')}</ul>`:`<p>${t}</p>`}`).join('');

/* ---------- diagram ---------- */
const XY={E:[500,500]};
(()=>{const at=(r,deg)=>[Math.round(500+r*Math.cos(deg*Math.PI/180)),Math.round(500-r*Math.sin(deg*Math.PI/180))];
  [['A',180],['B',90],['C',0],['D',270]].forEach(([K,g])=>{const l=K.toLowerCase();XY[K]=at(440,g);XY[l+'1']=at(350,g);XY[l+'2']=at(265,g);if(K<'C')XY[l+'3']=at(140,g)});
  [['F',135],['G',45],['H',315],['I',225]].forEach(([K,g])=>{const l=K.toLowerCase();XY[K]=at(440,g);XY[l+'1']=at(350,g);XY[l+'2']=at(268,g)});
  XY.R=[632,632];XY.love=[566,699];XY.cash=[699,566]})();
const R=id=>id==='E'?54:'ABCD'.includes(id)?43:'FGHI'.includes(id)?39:30;
function svg(p,who){const line=(a,b,c='#C6A15B',o=.55,w=2)=>`<line x1="${XY[a][0]}" y1="${XY[a][1]}" x2="${XY[b][0]}" y2="${XY[b][1]}" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}"/>`;
  const poly=(ids,c,o)=>`<polygon points="${ids.map(i=>XY[i].join(',')).join(' ')}" fill="${c}" fill-opacity=".05" stroke="${c}" stroke-opacity="${o}" stroke-width="2.5"/>`;
  return`<svg class="mxsvg" viewBox="0 0 1000 1000" role="group" aria-label="${L('Destiny matrix of','ბედის მატრიცა:')} ${esc(who)}">
<defs><radialGradient id="mxbg"><stop offset="0" stop-color="#3a0e1a"/><stop offset=".75" stop-color="#120608"/><stop offset="1" stop-color="#070304"/></radialGradient></defs>
<circle cx="500" cy="500" r="497" fill="url(#mxbg)" stroke="#C6A15B" stroke-opacity=".5"/>
${[440,265,140].map(r=>`<circle cx="500" cy="500" r="${r}" fill="none" stroke="#C6A15B" stroke-opacity=".17" stroke-dasharray="2 9"/>`).join('')}
${poly(['A','B','C','D'],'#D8BF8A',.75)}${poly(['F','G','H','I'],'#B0304F',.8)}
${line('A','C')}${line('B','D')}${line('F','H','#9A5A3C',.9)}${line('G','I','#9A5A3C',.9)}
${line('d2','R','#D0405F',1,4)}${line('R','c2','#D9B04A',1,4)}${line('D','E','#B5213F',.9,5)}
<text class="mxlab" x="522" y="690" style="text-anchor:end">${L('love line','სიყვარულის ხაზი')}</text><text class="mxlab" x="690" y="532">${L('money line','ფულის ხაზი')}</text><text class="mxlab" x="556" y="932" style="text-anchor:start">${L('karmic tail','კარმული კუდი')}</text><text class="mxlab" x="252" y="140">${L('father’s line','მამის ხაზი')}</text><text class="mxlab" x="748" y="140">${L('mother’s line','დედის ხაზი')}</text>
${Object.keys(XY).map(id=>{const[x,y]=XY[id],z=['d2','d1','D'].includes(id)?'tail':POS[id][0],c=ZONES[z][1],r=R(id);
  return`<g class="mxn z-${z}" data-mx="pt" data-id="${id}" tabindex="0" role="button" aria-label="${pn(id)}: ${p[id]}, ${ar(p[id]).name}" style="--c:${c}"><circle class="halo" cx="${x}" cy="${y}" r="${r+7}"/><circle class="disc" cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y}" style="font-size:${r*1.05}px">${p[id]}</text></g>`}).join('')}
</svg>`}

/* ---------- page ---------- */
let tab='chart',sel=null,lit='',editing=false,cmp={a:'',b:''},note='',current=null;
const list=()=>DB.items.filter(x=>x.t==='matrix').sort((a,b)=>a.made-b.made);
const person=()=>list().find(x=>x.id===sel)||list()[0];
const nice=d=>I18N.t(new Date(d+'T12:00:00').toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric'}));
const form=x=>`<form id="mxform" class="card mxform" novalidate><div><h3>${x?L('Edit birth date','დაბადების თარიღის შეცვლა'):L('Calculate a matrix','მატრიცის გამოთვლა')}</h3><label>${L('Name','სახელი')}<input class="field" name="name" required maxlength="60" value="${esc(x?x.name:list().length?'':DB.name||'')}"></label><label>${L('Date of birth','დაბადების თარიღი')}<input class="field" type="date" name="date" required min="1900-01-01" max="${new Date().toISOString().slice(0,10)}" value="${x?x.date:''}"></label><p class="mxerr" role="alert">${note}</p><div class="row"><button class="btn fill">${x?L('Recalculate','ხელახლა გამოთვლა'):L('Calculate and save','გამოთვლა და შენახვა')}</button>${list().length?`<button type="button" class="btn" data-mx="cancel">${L('Cancel','გაუქმება')}</button>`:''}</div></div></form>`;
const chip=(p,id,extra='')=>`<button class="mxchip" data-mx="pt" data-id="${id}" style="--c:${ZONES[['d2','d1','D'].includes(id)?'tail':POS[id][0]][1]}"><b>${p[id]}</b><span>${pn(id)}<small>${ar(p[id]).name}${extra}</small></span></button>`;
const legend=()=>`<div class="row mxleg">${Object.entries(ZONES).map(([k,[,c]])=>`<button class="btn sm ${lit===k?'on':''}" data-mx="lit" data-id="${k}"><i style="background:${c}"></i>${zn(k)}</button>`).join('')}</div>`;
const GKA=['მთავარი წერტილები','პორტრეტი და ნიჭი','ფულის არხი','სიყვარულის ხაზი','კარმული კუდი','გვარის ხაზი','დანიშნულებები'];
const GROUPS=[['Main points','A B C D E'],['Portrait and talents','a1 a2 a3 b1 b2 b3'],['Money channel','c1 c2 cash R'],['Love line','d2 love R'],['Karmic tail','d2 d1 D'],['Family lineage','F G H I f1 f2 g1 g2 h1 h2 i1 i2 male female'],['Purposes','sky earth personal social spirit']];
function chartView(p,who){return`${legend()}<div class="mxwrap ${lit?'lit lit-'+lit:''}">${svg(p,who)}</div><p class="meta mxhint">${L('Tap any number to read it.','შეეხე ნებისმიერ რიცხვს წასაკითხად.')} <button class="tool" data-mx="zoom">${L('Zoom the diagram','დიაგრამის გადიდება')}</button></p>
${GROUPS.map(([g,ids],n)=>`<h2 class="sec">${L(g,GKA[n])}</h2><div class="mxchips">${ids.split(' ').map(i=>chip(p,i)).join('')}</div>`).join('')}`}

const short=(p,id,fields)=>{const a=ar(p[id]);return`<div class="mxpt"><h4><button class="mxnum" data-mx="pt" data-id="${id}">${p[id]}</button>${pn(id)}: ${a.name}</h4><p class="meta">${pd(id)}</p>${fields.map(f=>`<p><b>${part(f)}.</b> ${val(a,f)}</p>`).join('')}</div>`};
function specials(p){return[
[L('Central energy and personality','ცენტრალური ენერგია და პიროვნება'),L(`Your centre shapes the whole chart, and the left point shows how it first appears to others.`,'ცენტრი მთელ მატრიცას აყალიბებს, მარცხენა წერტილი კი აჩვენებს, როგორ ჩანს ეს თავდაპირველად სხვებისთვის.'),short(p,'E',['es','pers','plus','minus','grow'])+short(p,'A',['pers','plus','minus'])],
[L('Soul purpose','სულის დანიშნულება'),L(`Sky (inner search) and earth (practical life) together give the personal purpose.`,'ცა (შინაგანი ძიება) და მიწა (პრაქტიკული ცხოვრება) ერთად პირად დანიშნულებას ქმნის.'),short(p,'sky',['lesson'])+short(p,'earth',['work'])+short(p,'personal',['es','lesson','grow'])],
[L('Karmic tail and past-life lessons','კარმული კუდი და წარსული ცხოვრების გაკვეთილები'),L(`Your tail is ${p.d2}–${p.d1}–${p.D}, read from the centre outwards. This is a spiritual interpretation, not an established fact about past lives.`,`შენი კუდია ${p.d2}–${p.d1}–${p.D}, იკითხება ცენტრიდან გარეთ. ეს სულიერი ინტერპრეტაციაა და არა დადგენილი ფაქტი წარსულ ცხოვრებებზე.`),short(p,'d2',['lesson','grow'])+short(p,'d1',['minus','lesson'])+short(p,'D',['past','minus','grow'])+L(`<p><b>Working through it:</b> notice the pattern of ${ar(p.D).name} (${ar(p.D).key}), catch how it repeats as ${ar(p.d1).name}, and answer it with the strengths of ${ar(p.d2).name}: ${ar(p.d2).plus}</p>`,`<p><b>როგორ ვიმუშაოთ:</b> შეამჩნიე ფესვის სქემა — ${ar(p.D).name} (${ar(p.D).key}); დააკვირდი, როგორ მეორდება ის შუა ენერგიაში — ${ar(p.d1).name}; უპასუხე მას შესასვლელის ძლიერი მხარეებით — ${ar(p.d2).name}: ${ar(p.d2).plus}</p>`)],
[L('Love and relationship compatibility','სიყვარული და ურთიერთობის თავსებადობა'),L(`Your love line is ${p.d2}–${p.love}–${p.R}. To compare two people, open the Compatibility tab.`,`შენი სიყვარულის ხაზია ${p.d2}–${p.love}–${p.R}. ორი ადამიანის შესადარებლად გახსენი ჩანართი „თავსებადობა“.`),short(p,'d2',['love','plus'])+short(p,'love',['love','minus','grow'])+short(p,'R',['lesson'])],
[L('Money channel and financial potential','ფულის არხი და ფინანსური პოტენციალი'),L(`Your money line is ${p.c2}–${p.cash}–${p.R}. It describes tendencies to reflect on, not a forecast of income.`,`შენი ფულის ხაზია ${p.c2}–${p.cash}–${p.R}. ის საფიქრალ მიდრეკილებებს აღწერს და არა შემოსავლის პროგნოზს.`),short(p,'C',['work','minus'])+short(p,'c2',['work','plus'])+short(p,'cash',['work','minus','grow'])+short(p,'R',['grow'])],
[L('Talents and natural abilities','ნიჭი და ბუნებრივი უნარები'),L(`Read from the top point towards the centre: ${p.B}–${p.b1}–${p.b2}.`,`იკითხება ზედა წერტილიდან ცენტრისკენ: ${p.B}–${p.b1}–${p.b2}.`),short(p,'B',['plus','work'])+short(p,'b1',['plus','work'])+short(p,'b2',['plus','grow'])],
[L('Family lineage and ancestral patterns','გვარის ხაზი და წინაპრების სქემები'),L(`Corners ${p.F} and ${p.H} are read as the father’s line, ${p.G} and ${p.I} as the mother’s line. These are symbolic themes, not family history.`,`კუთხეები ${p.F} და ${p.H} მამის ხაზად იკითხება, ${p.G} და ${p.I} — დედის ხაზად. ეს სიმბოლური თემებია და არა ოჯახის ისტორია.`),short(p,'F',['plus'])+short(p,'H',['minus','lesson'])+short(p,'male',['grow'])+short(p,'G',['plus'])+short(p,'I',['minus','lesson'])+short(p,'female',['grow'])],
[L('Personal life mission','პირადი ცხოვრებისეული მისია'),L(`Three stages: personal ${p.personal}, social ${p.social}, and the wider mission ${p.spirit}.`,`სამი საფეხური: პირადი ${p.personal}, სოციალური ${p.social} და უფრო ფართო მისია ${p.spirit}.`),short(p,'personal',['lesson'])+short(p,'social',['lesson','work'])+short(p,'spirit',['es','lesson','plus','grow'])]]}
const readingsView=p=>specials(p).map(([t,i,b],n)=>`<details class="mxd" ${n?'':'open'}><summary>${t}</summary><p>${i}</p>${b}</details>`).join('');
const DISCLAIMER=()=>L('The Matrix of Destiny is a spiritual, numerological system based on the 22 Arcana. It is not scientifically proven and cannot predict events. Use it for reflection, never in place of medical, psychological, legal or financial advice.','ბედის მატრიცა სულიერი, ნუმეროლოგიური სისტემაა, რომელიც 22 არკანს ეფუძნება. ის მეცნიერულად დადასტურებული არ არის და მოვლენებს ვერ წინასწარმეტყველებს. გამოიყენე საფიქრალად და არასდროს სამედიცინო, ფსიქოლოგიური, იურიდიული ან ფინანსური რჩევის ნაცვლად.');
function byNumber(p){const m={};Object.keys(POS).forEach(id=>(m[p[id]]??=[]).push(pn(id)));return Object.keys(m).map(Number).sort((a,b)=>a-b).map(n=>[n,m[n]])}
const full=n=>{const a=ar(n);return[[L('Symbolism','სიმბოლიკა'),a.sym],...['es','plus','minus','lesson','pers','love','work','grow'].map(k=>[part(k),a[k]]),[L('Practical recommendations','პრაქტიკული რჩევები'),a.tips]]};
function reportView(p,x){return`<div class="row"><button class="btn fill" data-mx="dl">${L('Download report','ანგარიშის ჩამოტვირთვა')}</button></div><article class="mxreport"><h2>${L('Destiny Matrix report:','ბედის მატრიცის ანგარიში:')} ${esc(x.name)}</h2><p class="meta">${L('Born','დაბადების თარიღი:')} ${nice(x.date)}. ${DISCLAIMER()}</p>
<h2 class="sec">${L('All positions','ყველა პოზიცია')}</h2><table><tbody>${Object.keys(POS).map(id=>`<tr><td><button class="mxnum" data-mx="pt" data-id="${id}">${p[id]}</button></td><td>${pn(id)}</td><td>${ar(p[id]).name}</td></tr>`).join('')}</tbody></table>
<h2 class="sec">${L('Special interpretations','სპეციალური ინტერპრეტაციები')}</h2>${specials(p).map(([t,i,b])=>`<h3>${t}</h3><p>${i}</p>${b}`).join('')}
<h2 class="sec">${L('Your energies in detail','შენი ენერგიები დაწვრილებით')}</h2>${byNumber(p).map(([n,w])=>`<h3>${n}. ${ar(n).name}</h3><p class="meta">${L('In:','პოზიციები:')} ${w.join('; ')}</p>${secs(full(n))}`).join('')}</article>`}

function compareView(){const opt=v=>`<option value="">${L('Choose a saved person','აირჩიე შენახული ადამიანი')}</option>${list().map(x=>`<option value="${x.date}|${esc(x.name)}" ${v===x.date+'|'+x.name?'selected':''}>${esc(x.name)}, ${nice(x.date)}</option>`).join('')}`;
  const side=(k,t)=>{const[d='',n='']=cmp[k].split('|');return`<div><h4>${t}</h4>${list().length?`<select class="field" data-mxpick="${k}" aria-label="${t}">${opt(cmp[k])}</select>`:''}<label>${L('Name','სახელი')}<input class="field" name="${k}n" maxlength="60" value="${esc(n)}"></label><label>${L('Date of birth','დაბადების თარიღი')}<input class="field" type="date" name="${k}d" min="1900-01-01" value="${d}"></label></div>`};
  let out='';const[ad,an]=cmp.a.split('|'),[bd,bn]=cmp.b.split('|');
  if(valid(ad||'')&&valid(bd||'')){const p=combine(ad,bd),x=calc(ad),y=calc(bd),N1=esc(an||L('First person','პირველი ადამიანი')),N2=esc(bn||L('Second person','მეორე ადამიანი'));current=p;
    const pair=(t,id,extra)=>{const a=ar(p[id]);return`<div class="mxpt"><h4><button class="mxnum" data-mx="pt" data-id="${id}">${p[id]}</button>${t}: ${a.name}</h4><p>${extra}</p><p><b>${L('Together.','ერთად.')}</b> ${a.pair}</p><p><b>${L('Strengths.','ძლიერი მხარეები.')}</b> ${a.plus}</p><p><b>${L('Challenges.','გამოწვევები.')}</b> ${a.minus}</p><p><b>${L('To practise as a couple.','რაზე იმუშაოთ წყვილმა.')}</b> ${a.grow}</p></div>`};
    out=`<h2 class="sec">${L(`${N1} and ${N2}: relationship matrix`,`${N1} და ${N2}: ურთიერთობის მატრიცა`)}</h2><p class="meta">${L('Each main point of the two charts is added and reduced; all other points follow the same formulas. It shows themes to talk about. There is no score, because no number decides whether two people fit.','ორი მატრიცის თითოეული მთავარი წერტილი იკრიბება და მცირდება; დანარჩენი წერტილები იმავე ფორმულებით ითვლება. ეს საუბრის თემებს აჩვენებს. ქულა არ არის, რადგან ვერცერთი რიცხვი ვერ წყვეტს, უხდება თუ არა ორი ადამიანი ერთმანეთს.')}</p>
<div class="mxwrap">${svg(p,(an||'')+L(' and ',' და ')+(bn||''))}</div>
${pair(L('The heart of the bond','კავშირის გული'),'E',L('The centre of the shared chart: how the relationship feels from inside.','საერთო მატრიცის ცენტრი: როგორ იგრძნობა ურთიერთობა შიგნიდან.'))}${pair(L('How you appear as a couple','როგორ ჩანხართ, როგორც წყვილი'),'A',L('What other people see first.','რას ხედავენ სხვები პირველ რიგში.'))}${pair(L('Shared inspiration and dreams','საერთო შთაგონება და ოცნებები'),'B',L('What you can create and believe in together.','რისი შექმნა და რწმენა შეგიძლიათ ერთად.'))}${pair(L('Love dynamic','სიყვარულის დინამიკა'),'love',L(`The shared love line is ${p.d2}–${p.love}–${p.R}.`,`საერთო სიყვარულის ხაზია ${p.d2}–${p.love}–${p.R}.`))}${pair(L('Shared money','საერთო ფული'),'cash',L(`The shared money line is ${p.c2}–${p.cash}–${p.R}.`,`საერთო ფულის ხაზია ${p.c2}–${p.cash}–${p.R}.`))}${pair(L('What the bond has to work through','რა აქვს კავშირს გადასამუშავებელი'),'D',L(`Shared karmic tail ${p.d2}–${p.d1}–${p.D}, a spiritual symbol for recurring lessons.`,`საერთო კარმული კუდი ${p.d2}–${p.d1}–${p.D}: განმეორებადი გაკვეთილების სულიერი სიმბოლო.`))}${pair(L('Shared purpose','საერთო დანიშნულება'),'spirit',L('What the relationship can grow towards.','საით შეიძლება გაიზარდოს ურთიერთობა.'))}
<h2 class="sec">${L('Side by side','გვერდიგვერდ')}</h2><table class="mxcmp"><thead><tr><th>${L('Position','პოზიცია')}</th><th>${N1}</th><th>${N2}</th><th>${L('Shared','საერთო')}</th></tr></thead><tbody>${['E','A','B','C','D','love','cash','personal'].map(id=>`<tr><td>${pn(id)}</td><td>${x[id]} ${ar(x[id]).name}</td><td>${y[id]} ${ar(y[id]).name}</td><td><b>${p[id]}</b> ${ar(p[id]).name}</td></tr>`).join('')}</tbody></table>
<div class="mxpt"><h4>${L('How your centres meet','როგორ ხვდება თქვენი ცენტრები')}</h4><p><b>${N1} (${ar(x.E).name}).</b> ${ar(x.E).love}</p><p><b>${N2} (${ar(y.E).name}).</b> ${ar(y.E).love}</p></div>`}
  return`<form id="mxcmp" class="card mxform" novalidate><div><div class="two">${side('a',L('First person','პირველი ადამიანი'))}${side('b',L('Second person','მეორე ადამიანი'))}</div><p class="mxerr" role="alert">${note}</p><button class="btn fill">${L('Compare','შედარება')}</button></div></form>${out}`}

const libraryView=()=>`<p>${L('The 22 Major Arcana as they are used in the matrix. Open one for its symbolism, qualities and meaning in each zone.','22 დიდი არკანი ისე, როგორც მატრიცაში გამოიყენება. გახსენი რომელიმე, რომ ნახო მისი სიმბოლიკა, თვისებები და მნიშვნელობა თითოეულ ზონაში.')}</p><div class="mxlib">${(ka()?ARCANA_KA:ARCANA).map(a=>`<button data-mx="arc" data-id="${a.n}"><b>${a.n}</b><span>${a.name}<small>${a.key}</small></span></button>`).join('')}</div>`;
const ctx={'At the centre':a=>a.pers,'As a talent':a=>`${a.plus} ${a.work}`,'On the love line':a=>a.love,'On the money line':a=>a.work,'In the karmic tail':a=>`${past(a)} ${L('It can repeat as:','შეიძლება ასე განმეორდეს:')} ${a.minus} ${L('The way through:','გამოსავალი:')} ${a.lesson}`,'In the family lines':a=>`${L('The inherited gift is read as:','მემკვიდრეობით მიღებული ნიჭი:')} ${a.plus} ${L('The pattern to work through:','გადასამუშავებელი სქემა:')} ${a.minus}`,'As a purpose':a=>a.lesson,'Between two people':a=>a.pair};

const CKA={'At the centre':'ცენტრში','As a talent':'ნიჭის პოზიციაში','On the love line':'სიყვარულის ხაზზე','On the money line':'ფულის ხაზზე','In the karmic tail':'კარმულ კუდში','In the family lines':'გვარის ხაზებში','As a purpose':'დანიშნულებაში','Between two people':'ორ ადამიანს შორის'};
function page(){const x=person(),tabs=[['chart',L('Matrix','მატრიცა')],['readings',L('Special readings','სპეციალური გაშიფვრა')],['report',L('Full report','სრული ანგარიში')],['compare',L('Compatibility','თავსებადობა')],['library',L('22 Arcana library','22 არკანის ბიბლიოთეკა')]];
  if(x){sel=x.id}const p=x?calc(x.date):null;current=p;
  let body;
  if(tab==='library')body=libraryView();
  else if(tab==='compare')body=compareView();
  else if(!x||editing==='new')body=form(null);
  else if(editing==='edit')body=form(x);
  else body=tab==='chart'?chartView(p,x.name):tab==='readings'?readingsView(p):reportView(p,x);
  const people=x&&['chart','readings','report'].includes(tab)&&!editing?`<div class="row mxpeople">${list().map(m=>`<button class="btn sm ${m.id===x.id?'on':''}" data-mx="sel" data-id="${m.id}">${esc(m.name)}</button>`).join('')}<button class="btn sm" data-mx="new">${L('+ Another person','+ სხვა ადამიანი')}</button></div><p class="mxwho"><b>${esc(x.name)}</b>, ${L('born','დაბ.')} ${nice(x.date)} <button class="tool" data-mx="edit">${L('Edit date','თარიღის შეცვლა')}</button> <button class="tool" data-mx="del">${L('Delete','წაშლა')}</button></p>`:'';
  return head(L('My Destiny Matrix','ჩემი ბედის მატრიცა'),L('ბედის მატრიცა · the 22 Arcana','22 არკანი'))+`<p class="meta mxnote">${DISCLAIMER()}</p><div class="row mxtabs">${tabs.map(([k,v])=>`<button class="btn sm ${tab===k?'on':''}" data-mx="tab" data-id="${k}">${v}</button>`).join('')}</div>${people}${body}`}

/* ---------- panels ---------- */
function panel(id){const n=current[id],{a,sections}=reading(n,id),ids=Object.keys(XY),i=ids.indexOf(id);
  modal(`<div class="mxpanel"><button class="mxx" data-a="close" aria-label="${L('Close','დახურვა')}">✕</button><div class="mxhead"><b>${n}</b><div><p class="meta">${pn(id)}</p><h3>${a.name}</h3><p class="meta">${a.key}</p></div></div>${secs(sections)}<div class="row">${i>-1?`<button class="btn sm" data-mx="pt" data-id="${ids[(i+ids.length-1)%ids.length]}">${L('← Previous point','← წინა წერტილი')}</button><button class="btn sm" data-mx="pt" data-id="${ids[(i+1)%ids.length]}">${L('Next point →','შემდეგი წერტილი →')}</button>`:''}<button class="btn sm" data-mx="arc" data-id="${n}">${L('In the library','ბიბლიოთეკაში ნახვა')}</button></div></div>`);$('#dlg').scrollTop=0}
function arc(n){const a=ar(n);modal(`<div class="mxpanel"><button class="mxx" data-a="close" aria-label="Close">✕</button><div class="mxhead"><b>${n}</b><div><h3>${a.name}</h3><p class="meta">${a.key}</p></div></div>${secs(full(n))}<h4>${L('In different positions','სხვადასხვა პოზიციაში')}</h4>${Object.entries(ctx).map(([k,f])=>`<p><b>${L(k,CKA[k])}.</b> ${f(a)}</p>`).join('')}<div class="row"><button class="btn sm" data-mx="arc" data-id="${(n+20)%22+1}">${L('← Previous','← წინა')}</button><button class="btn sm" data-mx="arc" data-id="${n%22+1}">${L('Next →','შემდეგი →')}</button></div></div>`);$('#dlg').scrollTop=0}
async function download(){const x=person(),d=document.createElement('div');d.innerHTML=reportView(calc(x.date),x);const art=d.querySelector('article');
  const text=[...art.querySelectorAll('h2,h3,h4,p,li,tr')].map(e=>e.tagName==='LI'?'- '+e.textContent:e.tagName==='TR'?[...e.cells].map(c=>c.textContent).join(' | '):e.tagName[0]==='H'?'\n'+e.textContent.toUpperCase():e.textContent).join('\n');
  const filename='destiny-matrix-'+x.date+'.txt';try{const dl=window.claude?.use&&await window.claude.use('downloads');if(dl)return await dl.save({filename,data:text});const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));l.download=filename;l.click()}catch(e){toast(L('The download did not start. Please try again.','ჩამოტვირთვა არ დაიწყო. სცადე თავიდან.'))}}

document.addEventListener('click',e=>{const b=e.target.closest('[data-mx]');if(!b||!ready)return;const{mx,id}=b.dataset;
  if(mx==='pt')return panel(id);if(mx==='arc')return arc(+id);if(mx==='dl')return download();
  if(mx==='zoom')return document.querySelector('.mxwrap').classList.toggle('zoom');
  note='';
  if(mx==='tab'){tab=id;editing=false}else if(mx==='sel'){sel=id}else if(mx==='new')editing='new';else if(mx==='edit')editing='edit';else if(mx==='cancel'){editing=false;if(!list().length)tab='chart'}
  else if(mx==='lit')lit=lit===id?'':id;
  else if(mx==='del'){const x=person();return modal(`<h3>${L(`Delete ${esc(x.name)}’s matrix?`,`წავშალოთ მატრიცა: ${esc(x.name)}?`)}</h3><p class="meta">${L('This cannot be undone.','ამის გაუქმება შეუძლებელია.')}</p><div class="row" style="margin-top:16px"><button class="btn fill" data-mx="yes" data-id="${x.id}">${L('Delete','წაშლა')}</button><button class="btn" data-a="close">${L('Keep','დატოვება')}</button></div>`)}
  else if(mx==='yes'){DB.items=DB.items.filter(m=>m.id!==id);sel=null;$('#dlg').close();save()}
  render()});
document.addEventListener('keydown',e=>{const n=e.target.closest?.('.mxn');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();panel(n.dataset.id)}});
document.addEventListener('change',e=>{const k=e.target.dataset?.mxpick;if(!k)return;const f=e.target.form;cmp[k]=e.target.value;const other=k==='a'?'b':'a';cmp[other]=f[other+'d'].value?f[other+'d'].value+'|'+f[other+'n'].value:cmp[other];note='';render()});
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='mxform'&&f.id!=='mxcmp')return;e.preventDefault();if(!ready)return;note='';
  if(f.id==='mxform'){const name=f.elements.name.value.trim(),date=f.elements.date.value;
    if(!name||!valid(date)){f.querySelector('.mxerr').textContent=L('Please enter a name and a real date of birth between 1900 and today.','შეიყვანე სახელი და ნამდვილი დაბადების თარიღი 1900 წლიდან დღემდე.');return}
    const old=editing==='edit'?person():null;if(old){old.name=name;old.date=date}else{const x={t:'matrix',id:uid(),made:stamp(),name,date};DB.items.push(x);sel=x.id}
    editing=false;tab='chart';save();render()}
  else{for(const k of['a','b'])cmp[k]=f[k+'d'].value+'|'+f[k+'n'].value.trim();if(!valid(f.ad.value)||!valid(f.bd.value))note=L('Please enter a real date of birth for both people.','შეიყვანე ორივე ადამიანის ნამდვილი დაბადების თარიღი.');render()}});
return{page,calc,combine,red,POS}
})();
