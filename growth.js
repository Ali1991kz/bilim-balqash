'use strict';
const CONCEPTS=[
 'Өскінге су қалай жетеді? Боялған судағы гүлдің сабағын бақыла.',
 'Құрылыс пен тіршілік ортасын байланыстыр. Құм мен қардағы іздерді салыстыр.',
 'Мүшелер бірге жұмыс істейді. Қимылдан кейін жүрек соғысы қалай өзгереді?',
 'Күн тәртібін салыстыр. Қай әрекет тазалыққа, қайсысы демалысқа көмектеседі?',
 'Судың үш күйін ажырат. Шалшық кепкенде су қайда кетеді?',
 'Аспан мен жердегі белгілерді бөлек жаз. Көріну қашықтығы неліктен өзгереді?',
 'Топырақ қоспа. Екі үлгіге бірдей су құйсаң, қайсысы суды ұзақ сақтайды?',
 'Аспан денелерін жарық көзіне және айналатын денесіне қарай ажырат.',
 'Шар мен шамды қолдан. Шарды бұрғанда жарық түскен бөлік өзгере ме?',
 'Сәуле жолын сыз. Мөлдір және мөлдір емес заттарды салыстыр.',
 'Тербеліс дыбыс туғызады. Бір ішекті әртүрлі күшпен шертсең, не өзгереді?',
 'Төмен кернеулі оқу моделін қара. Жол үзілсе, ток жүре ме?',
 'Бір магнитті аударғанда екіншісіне әсері қалай өзгереді?',
 'Материалды мақсатына қарай таңда. Суға арналған ыдыс қандай болуы керек?',
 'Бір күндік шығынды салыстыр. Қандай затты қайта пайдалануға болады?',
 'Картадан судың бағытын және құрлықтың пішінін бақыла.',
 'Алдымен сұрақ қой. Әділ салыстыру үшін тек бір шартты өзгерт.',
 'Жануарға қоректі табуға қай мүшесі көмектесетінін болжа.',
 'Күштің бағытын көрсет. Тегіс және кедір-бұдыр жолды салыстыр.',
 'Судың табиғаттағы айналымын сыз. Жылу мен салқынның рөлін ата.'
];
const diagnosticIds=()=>[100,117,139,150,212,295,350,384,429];
const skill=q=>q.s===0&&q.id<150?['Мәтіндегі дерек','Мәтінді түсіну','Ойды дәлелдеу','Мәтін ерекшелігі','Оқиға байланысы'][q.id%5]:q.t;
const skillFor=x=>Q(x.id)?skill(Q(x.id)):x.t;
const pct=items=>items.length?pcent(items.filter(x=>x.ok).length,items.length)+'%':'—';
const responded=r=>r.items.filter(x=>x.a!=null).length;
const complete=r=>responded(r)===r.items.length;
const progressText=r=>!responded(r)?'Бос':complete(r)?'Толық':'Ішінара';
const taskLabel=t=>{let a=state.logs.filter(l=>l.assignment===t.id);return a.some(complete)?' · Орындалды':a.length?' · '+progressText(a[0]):' · Бастау'};
const statusLine=r=>r.mode==='test'&&r.items.length>=50&&complete(r)&&fields.every((f,s)=>r.items.filter(x=>x.s===s).length>=10)?'Осы сынама · '+band(r.p):progressText(r)+' · '+responded(r)+' жауап';
function pathBanner(){
 return '<section class="learnPath"><div>'+icon('route','square')+'<div><h3>Менің оқу жолым</h3><small>Дағды картасы, қайталау және оқу паспорты</small></div></div>'+go('Жолымды ашу','path','arrow-right','btn')+'</section>'
}
function questionGrid(r){
 let left=r.ids.length-Object.keys(r.a).length;
 return panel('<h3>Сұрақтар</h3>'+group(r.ids.map((_,i)=>{
  let a=r.a[i]!=null,flag=r.flags[i],sel=i===r.i;
  return `<button class="navq ${a?'done':''} ${flag?'flag':''} ${sel?'here':''}" aria-label="${i+1}-сұрақ, ${a?'жауап бар':'бос'}${flag?', белгіленген':''}" ${sel?'aria-current="step"':''} onclick="jump(${i})">${i+1}<small aria-hidden="true">${a?'✓':''}${flag?'⚑':''}</small></button>`
 }).join(''),'flex navgrid')+sp+'<p class="mini">✓ Жауап бар · ⚑ Белгіленді · Бос '+left+'</p>'+(r.i<r.ids.length-1?btn('Аяқтау','confirmEnd()','circle-check','btn fill'):'')+btn('Бағалаусыз тоқтату','cancelQuiz()','','text noprint'))
}
function cancelQuiz(){if(run&&confirm('Сақталған жауаптар жойылады. Жұмыс есепке қосылмайды. Тоқтатасың ба?')){run=null;storeRun();goTo('learn')}}
const reflections=()=>read('reflect'+me.id,{});
const reasons=['Шартты қате оқыдым','Амалдан шатастым','Ұғымды түсінбедім','Асықтым'];
const remedies=['Тірек сөзді тауып, шартты өз сөзіңмен қайтала.','Шешіміңді кері амалмен тексер.','Алдымен тақырыптың мысалын қара.','Асықпай оқы. Жауапты екінші рет тексер.'];
function recordChoice(id,key,n){let data=reflections();data[id]={...data[id],[key]:n};write('reflect'+me.id,data)}
function reflection(r,q,check){
 if(r.mode!=='practice'||r.a[r.i]==null)return '';
 let saved=r.confidence?.[r.i];
 if(check)return saved!=null?'<p>Сенімділік · '+['Болжадым','Күмәнім бар','Сенімдімін'][saved]+(saved===2&&q.k!==r.a[r.i]?' · Дәлелді қайта қара.':'')+'</p>':'';
 return '<div class="think"><small>Қаншалықты сенімдісің? Ұпайға әсер етпейді.</small>'+tabs(['Болжадым','Күмәнім бар','Сенімдімін'],saved,i=>'chooseConfidence('+i+')')+'</div>'
}
function chooseConfidence(n){(run.confidence??={})[run.i]=n;recordChoice(nowQ().id,'confidence',n);storeRun();render()}
function reasonCard(r){
 let errors=r.items.filter(x=>!x.ok&&x.a!=null&&Q(x.id));if(!errors.length)return '';
 let data=reflections();
 return '<details class="panel noprint"><summary>Қай жерде қиналдым? · '+errors.length+'</summary>'+errors.map(x=>{
  let n=data[x.id]?.reason;
  return '<div class="think"><b>'+esc(Q(x.id).q)+'</b>'+tabs(reasons,n,i=>'chooseReason('+x.id+','+i+',this)')+'<p aria-live="polite">'+(remedies[n]||'Бір себепті таңда.')+'</p></div>'
 }).join('')+'</details>'+sp
}
function chooseReason(id,n,el){recordChoice(id,'reason',n);let box=el.closest('.think');box.querySelector('p').textContent=remedies[n];box.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('sel',i===n));let plan=main.querySelector('.planCard');if(plan)plan.outerHTML=planCard()}
function paragraphs(q){return q.p.split('~').flatMap(a=>a.match(/[^.!?]+[.!?]+[»”]?|[^.!?]+$/gu)||[a]).map(s=>s.trim()).filter(Boolean)}
function proofIndices(q){
 let a=paragraphs(q),words=v=>v.toLowerCase().match(/[а-яёәіғүұқөңһ0-9]+/gu)||[],w=new Set(words(q.why+' '+q.a[q.k]).filter(t=>t.length>2));
 let scores=a.map(t=>words(t).filter(u=>w.has(u)).length);
 if(q.id<150&&q.id%5===3&&q.id>=50)return [0,a.length-1];
 return scores.map((v,i)=>v===Math.max(...scores)?i:-1).filter(i=>i>=0)
}
function evidenceText(q,show){
 let target=proofIndices(q),interactive=page==='quiz'&&run?.mode==='practice'&&!show;
 let selected=run?.evidence?.[run.i];
 return panel('<h3>'+esc(q.t)+'</h3>'+(interactive?'<p class="mini">Жауабыңа дәлел болатын сөйлемді бас. Ұпайға әсер етпейді.</p>':'')+paragraphs(q).map((t,i)=>interactive?`<button type="button" class="sentence" aria-pressed="${selected===i}" onclick="pickEvidence(${i})">${esc(t)}</button>`:'<p>'+(show&&target.includes(i)?'<mark>'+esc(t)+'</mark>':esc(t))+'</p>').join('')+(show?'<small>Сары түс — түсіндірмемен байланысты үзінді. Басқа дәлелді мұғаліммен талқыла.</small>':'')+(show&&page==='quiz'&&selected!=null?'<p>Сенің дәлелің · '+esc(paragraphs(q)[selected])+'</p>':''),'passage')
}
function pickEvidence(i){(run.evidence??={})[run.i]=i;recordChoice(nowQ().id,'proof',i);storeRun();render()}
function mapSkills(logs=state.logs){
 let cells=new Map();
 for(let q of bank){let k=skill(q);if(!cells.has(k))cells.set(k,{title:k,s:q.s,qs:[],history:[]});cells.get(k).qs.push(q)}
 for(let l of logs.slice().sort((a,b)=>a.at-b.at))for(let x of l.items)if(x.id>=0&&x.a!=null)cells.get(skillFor(x))?.history.push({...x,day:l.day,at:l.at});
 return [...cells.values()].map(c=>{
  let latest=Array.from(new Map(c.history.map(x=>[x.id,x])).values()),last=c.history.at(-1),recent=c.history.slice(-2);
  let stage=0,when='';
  for(let x of c.history){
   if((stage!==3&&(!when||x.day>=when))||!x.ok){stage=x.ok?(when?Math.min(3,stage+1):0):0;when=stage===3?'':day([1,3,7][stage]||7,new Date(x.at))}
  }
  let level=!last?1:Math.min(3,Math.max(1,(Q(last.id)?.l||1)+(recent.length===2&&recent.every(x=>!x.ok)?-1:last.ok?1:0)));
  return {...c,last,latest,when,due:!!when&&when<=day(),level}
 })
}
function routeList(c,n=3){
 let seen=new Set(c.history.map(x=>x.id)),score=q=>(seen.has(q.id)?10:0)+(q.id===c.last?.id?30:0)+Math.abs(c.level-q.l)*2;
 return ids(c.qs.slice().sort((a,b)=>score(a)-score(b)).slice(0,n))
}
function focusSkill(cells){
 return cells.filter(x=>x.last).sort((a,b)=>Number(b.due)-Number(a.due)||Number(a.last.ok)-Number(b.last.ok)||b.last.at-a.last.at)[0]
}
function startPath(i){let c=mapSkills()[i];if(!c)return diagnose();start('Жеке жоспар · '+c.title,routeList(c))}
function planCard(){
 let cells=mapSkills(),c=focusSkill(cells),why=c?reflections()[c.last.id]:null;
 let next=c?.due?'Бүгін қайтала':c?.last.ok?'Келесі қадам':'Қайталап көр';
 return panel(group('<div class="tripIntro">'+tag(c?next:'Алғашқы қадам','g')+'<h3>'+esc(c?.title||'Бүгінгі жеке жоспарың')+'</h3><p>'+(c?esc(remedies[why?.reason]||(why?.confidence===0?'Таңдауыңды бір дәлелмен түсіндір.':theory(c.qs[0])))+' · '+lev[c.level]+' деңгейіне жақын '+routeList(c).length+' тапсырма.':'Үш мәтін, үш есеп және үш зерттеу сұрағы арқылы өзіңді тексер.')+'</p></div>'+btn(c?'Жоспармен оқу':'Диагностика','startPath('+cells.indexOf(c)+')','route','btn primary'),'flex'),'planCard s2')
}
let chosenSubject=0;
function learningPath(){
 let cells=mapSkills();
 let due=cells.map((c,i)=>c.due?btn(esc(c.title),'startPath('+i+')','clock-3','btn small'):'').join('');
 let cards=cells.map((c,i)=>c.s!==chosenSubject?'':panel(group('<h3>'+esc(c.title)+'</h3>'+tag(!c.latest.length?'Басталмады':c.latest.length<3?'Дерек аз':pct(c.latest),c.latest.length>=3?'g':'y'),'spread')+bar(pcent(c.latest.filter(x=>x.ok).length,c.qs.length))+'<p>'+c.latest.filter(x=>x.ok).length+' / '+c.qs.length+' тапсырма меңгерілді</p><small>'+(c.when?'Қайталау · '+c.when:c.last?'Қайталау циклі аяқталды':'Алғашқы жаттығу')+'</small>'+sp+btn('Жаттығу','startPath('+i+')','play','btn small'))).join('');
 return head('Менің оқу жолым','Дұрыс орындасаң, күрделірек мысал ұсынамыз. Екі рет қиналсаң, жеңілірек тапсырмадан бастаймыз.')+planCard()+sp+panel('<h3>Қайталау күнтізбесі</h3><p>Дұрыс жауаптан кейін 1, 3, 7 күн аралатып қайтала. Қате жіберсең, ертең қайта бастайсың.</p>'+group(due||'Бүгін мерзімі келген тақырып жоқ.','flex'))+part('Дағды картасы',go('Ата-анаға есеп','family','users','btn small'))+tabs(fields,chosenSubject,i=>'chosenSubject='+i+';render()')+sp+group(cards,'grid')+part('Оқу паспорты')+passport(state.logs)
}
function passport(logs){
 let a=logs.filter(r=>!isTrip(r)&&responded(r)).sort((a,b)=>a.at-b.at);
 let rows=fields.map((t,s)=>{
  let seen=new Set(),scores=[],unseen=[];
  for(let r of a){let xs=r.items.filter(x=>x.s===s&&x.a!=null);if(!xs.length)continue;scores.push(pct(xs));unseen=xs.filter(x=>!seen.has(x.id));xs.forEach(x=>seen.add(x.id))}
  return [t,scores[0]||'—',scores.at(-1)||'—',pct(unseen),seen.size]
 });
 return panel(table(['Бағыт','Алғашқы','Соңғы','Соңғыдағы жаңа','Бөлек сұрақ'],rows)+'<small>Тек жауап берілген сұрақтар. «Жаңа» бағанында жүктелген тарихта бұрын кездеспеген тапсырмалар есептеледі.</small>')
}
function familyReport(){
 let cells=mapSkills(),good=cells.filter(c=>c.latest.some(x=>x.ok)).sort((a,b)=>b.latest.filter(x=>x.ok).length-a.latest.filter(x=>x.ok).length).slice(0,2);
 let need=focusSkill(cells),ix=need?.s||0;
 return '<div class="noprint">'+head('Ата-анаға есеп','Құпия кодтар мен сынып деректері басылмайды.','path')+printBtn()+sp+'</div>'+panel('<small>BILIM BALQASH · 4-сынып · '+day()+'</small><h2>Осы кезеңдегі жетістік</h2><p>'+ (good.length?good.map(c=>esc(c.title)+' · '+c.latest.filter(x=>x.ok).length+' дұрыс').join('<br>'):'Жетістікті көру үшін жаттығуды бастаңыз.')+'</p><h3>Келесі тақырып</h3><p>'+esc(need?.title||'Алғашқы диагностика')+'</p><h3>Үйде бірге · 5 минут</h3><p>'+['Бір абзацты оқып, негізгі ойды бірге атаңыздар. Бала оны дәлелдейтін сөйлемді тапсын.','Үш затқа баға қойыңыздар. 1000 теңгеге қандай екі зат алуға болатынын бірге есептеңіздер.','Екі заттың бір қасиетін салыстырыңыздар. Алдымен болжап, кейін бақылауыңызды түсіндіріңіздер.'][ix]+'</p>')+sp+passport(state.logs)
}
function tripMap(){
 let nodes=[[14,68],[26,32],[42,52],[57,24],[72,47],[88,23]];
 return '<section class="lakeMap noprint"><h3>Көлге саяхат</h3><small>Оқу картасы · нөмірді басып, аялдаманы таңда</small><div class="lakeArt"><svg aria-hidden="true" viewBox="0 0 500 180" preserveAspectRatio="none"><path fill="#86d9ef" d="M0 110 Q78 175 137 96 T239 108 Q265 127 310 80 T400 44 L500 18 V180H0Z"/><polyline fill="none" stroke="#155985" stroke-width="3" stroke-dasharray="6 5" points="70,122 130,58 210,94 285,43 360,85 440,41"/></svg>'+nodes.map(([x,y],i)=>`<button style="left:${x}%;top:${y}%" onclick="visit(${i})" aria-label="${i+1}. ${esc(TRIPS[i].name)}">${i+1}</button>`).join('')+'</div></section>'
}
function visit(i){let t=TRIPS[i];modal(esc(t.name),'<p>'+esc(t.story)+'</p>'+table(['Дерек','Шама'],t.facts.map(pair=>pair.map(esc)))+sp+group(expNames.map((name,s)=>go(name,'mission/'+(3*i+s),expSymbols[s],'btn')).join(''),'flex'))}

