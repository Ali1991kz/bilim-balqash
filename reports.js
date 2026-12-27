'use strict';
let reportFilter={};
const modeLabel=r=>isTrip(r)?'Экспедиция':({test:'Сынама',practice:'Жаттығу',check:'Бекіту',diag:'Диагностика'}[r.mode]||'Басқа');
function equalAccuracy(logs){
 let groups=new Map();
 for(let r of logs){if(!groups.has(r.owner))groups.set(r.owner,[0,0]);let pair=groups.get(r.owner);pair[0]+=r.items.filter(x=>x.ok).length;pair[1]+=r.items.length}
 return groups.size?Math.round(sum([...groups.values()].map(([n,d])=>100*n/d))/groups.size)+'%':'—'
}
function attempts(logs,pick){
 if(pick==='all')return logs;
 let groups=new Map();
 for(let r of logs.slice().sort((a,b)=>a.at-b.at)){
  let k=[r.owner,r.mode,r.assignment||r.name,r.items.map(x=>x.id).join(','),r.edition||1].join('|');
  if(!groups.has(k)||pick==='last'||pick==='best'&&groups.get(k).p<r.p)groups.set(k,r)
 }
 return [...groups.values()].sort((a,b)=>b.at-a.at)
}
const attemptLabels=[['first','Алғашқы'],['last','Соңғы'],['best','Үздік'],['all','Барлығы']];
function attemptStats(logs){return attemptLabels.map(([k,t])=>t+' '+equalAccuracy(attempts(logs,k))).join('<br>')}
function filteredReport(a){
 let f=reportFilter;
 return attempts(a.filter(r=>(!f.kind||modeLabel(r)===f.kind)&&(!f.work||r.name===f.work)&&(!f.from||r.day>=f.from)&&(!f.to||r.day<=f.to)&&(!+f.edition||(r.edition||1)==+f.edition)),f.pick||'last')
}
function setReport(p){if(p.from&&p.to&&p.to<p.from)return note('Күндердің ретін тексеріңіз.');reportFilter=p;render()}
function filterPanel(logs){
 let f=reportFilter,opts=xs=>[['','Барлығы'],...unique(xs).map(v=>[v,v])];
 return panel('<div class="noprint">'+form(group(sel('kind','Режим',opts(logs.map(modeLabel)),f.kind,'')+sel('work','Тапсырма / нұсқа',opts(logs.map(x=>x.name)),f.work,'')+sel('pick','Талпыныс',attemptLabels,f.pick||'last','')+input('from','Бастап',f.from,'date','')+input('to','Дейін',f.to,'date','')+sel('edition','Қор',[[0,'Барлығы'],[2,'Жаңа'],[1,'Бұрынғы']],f.edition||0,''),'grid'),'setReport','Есепті сүзу')+btn('Сүзгіні тазарту','setReport({})','x','text')+'</div><small>'+esc([f.kind||'Барлық режим',f.work||'Барлық жұмыс',attemptLabels.find(([k])=>k===(f.pick||'last'))[1]+' талпыныс',f.from,f.to,f.edition==='1'?'Бұрынғы қор':f.edition==='2'?'Жаңа қор':''].filter(Boolean).join(' · '))+'</small>')+sp
}
function insights(logs,admin){
 const groupSkills=new Map(),counts=new Map();
 for(let l of logs){
  if(isTrip(l))continue;
  let touched=new Set();
  for(let x of l.items){
   if(x.a==null)continue;
   let label=skillFor(x),q=Q(x.id);
   if(!groupSkills.has(label))groupSkills.set(label,{owners:new Set(),items:[],wrong:new Map(),q});
   let c=groupSkills.get(label);c.owners.add(l.owner);c.items.push(x);
   if(!x.ok){
    touched.add(label);
    let error=l.edition===2&&q?'№'+x.id+' · '+q.a[x.a]:'Бұрынғы сұрақ · '+('ABCD'[x.a]||'—');
    c.wrong.set(error,(c.wrong.get(error)||0)+1)
   }
  }
  for(let name of touched){if(!counts.has(name))counts.set(name,new Map());let owners=counts.get(name);owners.set(l.owner,1+(owners.get(l.owner)||0))}
 }
 let visible=[...groupSkills.entries()].filter(([k,c])=>!admin||c.owners.size>=5).sort((a,b)=>parseInt(pct(a[1].items))-parseInt(pct(b[1].items)));
 let rows=visible.map(([k,c])=>{
  let error=[...c.wrong.entries()].sort((a,b)=>b[1]-a[1])[0];
  let repeat=[...(counts.get(k)||[])].filter(([id,n])=>n>=2);
  return [esc(k),c.owners.size,pct(c.items),admin?'—':error?esc(error[0])+' × '+error[1]:'—',repeat.length?(admin?'Қайталау қажет':repeat.map(([id])=>esc(db.users.find(u=>u.id===id)?.name)).join(', ')):'—']
 });
 let tips=visible.filter(([k,c])=>c.wrong.size&&c.q).slice(0,3).map(([k,c])=>'<p><b>'+esc(k)+'</b> · '+esc(theory(c.q))+'</p>').join('');
 return part(admin?'Ауданның дағды картасы':'Сыныптың қате картасы')+panel('<p>'+(admin?'Кемінде 5 оқушы жауап берген дағдылар. Сынып бойынша жеке деректер мұнда көрсетілмейді.':'Бір дағдыдан екі бөлек жұмыста қате жіберген оқушыға қайта түсіндіру ұсынылады.')+'</p>'+(rows.length?table(['Дағды','Қатысушы','Жауап дәлдігі','Жиі қате жауап','Қайта түсіндіру'],rows):'<small>Талдауға жеткілікті жауап жоқ.</small>')+(tips?line+'<h3>Шағын сабаққа ұсыныс</h3>'+tips:'')) 
}
function reviewPanel(admin){
 if(!sheetMode||!(db.release>=3))return '';
 if(admin)return '<div class="noprint">'+part('Әдіскер құралдары')+group(btn('Кодты қайта беру','resetCodeForm()','lock','btn')+btn('ЖИ көмекшісі','assistantForm()','brain','btn primary'),'flex')+'</div>';
 return '<div class="noprint">'+part('Тәуелсіз сараптама')+panel(group(btn('ЖИ көмекшісі','assistantForm()','brain','btn')+db.drafts.map((q,i)=>q.voted?tag('№'+q.id+' · Пікір берілді','g'):btn('№'+q.id+' · '+esc(q.t),'reviewDraft('+i+')','clipboard-list','btn')).join(''),'flex'))+'</div>'
}
function reviewDraft(i){
 let q=db.drafts[i];
 modal('Тәуелсіз тексеру · №'+q.id,'<p>'+esc(q.p)+'</p><h3>'+esc(q.q)+'</h3>'+form('<input type="hidden" name="index" value="'+i+'">'+sel('answer','Дұрыс жауапты өзіңіз таңдаңыз',[['','Жауап таңдаңыз'],...q.a.map((v,j)=>[j,v])])+sel('accept','Тілі, оқу мақсаты, деңгейі · '+lev[q.l],[['','Бағалаңыз'],['yes','Мақұлдаймын'],['no','Қайта өңдеу қажет']]),'submitReview','Пікірді сақтау'))
}
function submitReview(p){let q=db.drafts[+p.index];change('review',{id:q.id,rev:q.rev,answer:+p.answer,accept:p.accept==='yes'},'Пікір сақталды.')}
function openReview(i){
 if(!sheetMode)return customForm(i);
 let q=db.custom[i],votes=q.review||[],ready=votes.length>=2&&votes.every(x=>x.ok);
 modal('№'+q.id+' · '+esc(q.t),'<h3>'+esc(q.q)+'</h3><p>'+esc(q.a[q.k])+'</p><p>'+esc(q.why)+'</p>'+ (q.publish?tag('Жарияланған','g'):'<p>Екі тәуелсіз мақұлдау қажет. Алынғаны · '+votes.filter(x=>x.ok).length+'</p>'+votes.map(v=>'<p>'+dateStr(v.at)+' · '+('ABCD'[v.answer]||'—')+' · '+(v.ok?'Мақұлданды':'Түзету қажет')+'</p>').join('')+group(btn('Түзету','customForm('+i+')','pen-line','btn')+(ready?btn('Жариялау','publishDraft('+i+')','check'):'') ,'flex'))+(q.history?.length?'<details><summary>Бұрынғы редакциялар</summary>'+q.history.map(x=>'<p>'+esc(x.q)+' · '+x.review.length+' пікір</p>').join('')+'</details>':''))
}
function publishDraft(i){let q=db.custom[i];change('publish',{id:q.id,rev:q.rev},'Екі сарапшы мақұлдаған сұрақ жарияланды.')}
function assistantForm(){
 modal('ЖИ көмекшісі · тапсырма жобасы','<p>Құрал қордағы ұқсас мысалды тауып, жергілікті үлгімен жоба дайындайды. Оқушы дерегін енгізбеңіз. Өңдеу браузерде жүреді.</p>'+form(input('topic','Іздейтін дағды','Аудан','text','required maxlength="90"')+sel('place','Жағдаят',[['0','Мектеп бағы'],['1','Қамысты жағалау'],['2','Кітапхана']])+sel('l','Күрделілік',lev.slice(1).map((v,i)=>[i+1,v]),2),'buildDraft','Жоба ұсыну'))
}
function closestTask(topic){
 let grams=s=>s.toLowerCase().split(/[^а-яёәғқңөұүіһ]+/iu).flatMap(w=>arr(Math.max(0,w.length-2)).map(i=>w.slice(i,i+3)));
 let docs=BANK.map(q=>new Set(grams(q.t+' '+q.q))),query=new Set(grams(topic));
 let df=new Map();for(let d of docs)for(let t of d)df.set(t,(df.get(t)||0)+1);
 let weight=t=>Math.log(1+docs.length/(df.get(t)||1))**2;
 let best=-1,max=0;
 docs.forEach((doc,i)=>{let score=sum([...query].filter(t=>doc.has(t)).map(weight))/Math.sqrt(1+sum([...doc].map(weight)))+(BANK[i].t.toLowerCase()===topic.trim().toLowerCase()?1000:0);if(score>max){max=score;best=i}});
 return BANK[best]
}
let suggested;
function buildDraft(p){
 let q=closestTask(p.topic),a=9+Math.floor(Math.random()*9),b=4+Math.floor(Math.random()*4),l=+p.l,place=['Мектеп бағында','Көл жағасында','Кітапхана ауласында'][+p.place];
 let cost=l===1?0:2,size=a*b-cost,answer=l===3?size*2:size;
 let draft={s:1,l,t:'Аудан',p:'',q:place+' ұзындығы '+a+' м, ені '+b+' м тік төртбұрышты алаң бар. '+(cost?'Оның 2 м² бөлігіне орындық қойылды. ':'')+(l===3?'Бос жердің әр шаршы метріне екі көшеттен отырғызса, неше көшет керек?':'Бос жердің ауданы неше м²?'),a:[answer-1,answer+2,answer,answer+5].map(String),k:2,why:a+' × '+b+(cost?' − 2':'')+' = '+size+'.'+(l===3?' '+size+' × 2 = '+answer+'.':'')};
 if(q&&q.s===0){
  let text=paragraphs(q),sentence=text.find(t=>t.split(' ').some(w=>w.length>=6));
  if(sentence){
   let word=sentence.split(' ').find(w=>w.length>=6).replace(/[^а-яёіәғүұқңөһ]/giu,'');
   let choices=unique(text.join(' ').split(' ').map(w=>w.replace(/[^а-яёіәғүұқңөһ]/giu,'')).filter(w=>w.length>=4&&w!==word));
   if(word&&choices.length>=3)draft={s:0,l,t:q.t,p:q.p,q:'Мәтіндегі сөйлемді толықтыр. '+sentence.replace(word,'____'),a:[choices[0],choices[1],word,choices[2]],k:2,why:sentence}
  }
 }else if(q&&q.s===2){
  let z=BANK[q.id-q.id%2],pair=BANK[z.id+1];
  draft={s:2,l,t:q.t,p:'',q:z.q.split('. ')[0]+' Осы жағдайға қатысты белгіні немесе нәтижені тап.',a:pair.a.slice(),k:pair.k,why:z.why+' '+pair.why}
 }else if(q&&q.s===1&&q.t!=='Аудан'){
  const sample=BANK.filter(x=>x.t===q.t&&!x.pic&&x.id!==q.id);
  if(sample.length){let z=sample[Math.floor(Math.random()*sample.length)];draft={s:1,l,t:q.t,p:'',q:z.q,a:z.a.slice().reverse(),k:3-z.k,why:z.why}}
 }
 suggested=draft;
 let prompt='4-сыныпқа «'+p.topic+'» дағдысын тексеретін «'+place+'» тақырыбында '+lev[l].toLowerCase()+' деңгейдегі жаңа жағдаят құрастыр. Төрт түрлі жауап, бір дұрыс кілт, қысқа түсіндірме және тексеру өлшемін бер. Нақты адамның есімін пайдаланба.';
 modal('Ұсынылған жоба','<p>Сұрақты өзіңіз өңдеп, қайталануын, шартын және кілтін тексеріңіз.</p><p>Ұқсас мысал · '+(q?esc(q.t)+' · '+esc(q.q):'Табылмады')+'</p><h3>Өңдеуге ұсынылған үлгі · '+esc(draft.t)+'</h3><p>'+esc(draft.p)+' '+esc(draft.q)+'</p><p>'+esc(draft.why)+'</p><label>ЖИ сұрауы<textarea id="aiPrompt" rows="5">'+esc(prompt)+'</textarea></label>'+group(btn('Сұрауды көшіру','copyPrompt()','copy','btn')+btn('Қайта құрау','assistantForm()','refresh-cw','btn')+(me.role==='admin'?btn('Редакторда ашу','editSuggestion()','pen-line'):btn('Тапсырманы көшіру','copyExercise()','copy')),'flex'))
}
async function copyPrompt(){try{await navigator.clipboard.writeText($('#aiPrompt').value);note('Сұрау көшірілді.')}catch{$('#aiPrompt').select();note('Белгіленген мәтінді көшіріңіз.')}}
async function copyExercise(){let q=suggested;$('#aiPrompt').value=[q.p,q.q,...q.a,q.why].join('\n');await copyPrompt()}
function editSuggestion(){customForm();for(let [k,v] of Object.entries(suggested)){if(k==='a')v.forEach((a,i)=>dlg.querySelector('[name=a'+i+']').value=a);else dlg.querySelector('[name='+k+']').value=v}}
