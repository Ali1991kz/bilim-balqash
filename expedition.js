'use strict';
// Each mission consists of two separately scored decisions. Negative keys keep them
// apart from the original question bank and teacher-created positive identifiers.
let stops=[];
function rebuildStops(){stops=TRIPS.flatMap((place,j)=>place.steps.map((step,s)=>({...step,s,j,place,id:3*j+s})));}
const isTrip=r=>r?.items?.length===2&&r.items[0].id<0&&r.items[0].id>=-36&&r.items[0].id%2!==0&&r.items[1].id===r.items[0].id-1;
const stopId=r=>(-r.items[0].id-1)/2;
const statusText=['Екі қадамды да қайтала','Дәлел дұрыс, жауапты тексер','Жауап дұрыс, дәлелді тексер','Жауап та, дәлел де дұрыс'];
const statusCode=r=>Number(r.items[0].ok)*2+Number(r.items[1].ok);
const tripLogs=(logs=state.logs)=>logs.filter(isTrip);
const latestTrip=(id,logs=state.logs)=>logs.find(r=>isTrip(r)&&stopId(r)===id);
const tripOK=id=>latestTrip(id)?.p===100;
const masteredTrips=()=>stops.filter(t=>tripOK(t.id)).length;
const expNames=['Мәтін','Есеп','Зерттеу'];
const expSymbols=['book-open','brain','atom'];
const expLabels=['Сөйлемді тап','Шешу жолын таңда','Дерекпен түсіндір'];
const expHints=['Мәтіндегі қай сөзді немесе сөйлемді негізге алдың?','Әр санның нені білдіретінін айт. Қай амалды бірінші орындадың?','Қандай деректі өзің бақылай алар едің? Дерек нені көрсетеді?'];
function tripBanner(){
 let n=masteredTrips(),due=nextPractice(true);
 return `<section class="tripBanner flex"><span class="trailmark">${icon('route')}</span>
 <div class="tripIntro"><div class="row"><h3>Балқаш экспедициясы</h3>${tag(n+' / 18','g')}</div>
 <p>${due!=null?'Кешегі қиын тапсырманы қайта тексеретін уақыт келді.':'Жауабыңды дәлелде. Көл жағасындағы 6 аялдамада 18 тапсырма күтеді.'}</p></div>
 ${go('Жауабыңды дәлелде '+icon('arrow-right'),'expedition','','btn primary right')}</section>`
}
function tripDrafts(){return state.tripDrafts||(state.tripDrafts={})}
function nextPractice(dueOnly=false){
 let unfinished=stops.filter(t=>latestTrip(t.id)&&!tripOK(t.id)).sort((a,b)=>latestTrip(a.id).at-latestTrip(b.id).at);
 let due=unfinished.find(t=>latestTrip(t.id).day<day());
 if(due||dueOnly)return due?.id;
 let draft=stops.find(t=>tripDrafts()[t.id]);if(draft)return draft.id;
 let fresh=stops.filter(t=>!latestTrip(t.id)),last=tripLogs()[0];
 if(last&&last.p<100){let s=stops[stopId(last)].s;let similar=fresh.find(t=>t.s===s);if(similar)return similar.id}
 return fresh[0]?.id??unfinished[0]?.id
}
function summaryTrip(logs,person=false){
 let data=tripLogs(logs);if(!data.length)return '';
 let n=data.length,good=data.filter(r=>statusCode(r)===3).length,ans=data.filter(r=>r.items[0].ok).length,proof=data.filter(r=>r.items[1].ok).length;
 let items=[['Жауабы дұрыс',ans],['Дәлелі дұрыс',proof],['Екеуі де дұрыс',good]];
 let detail=fields.map((f,s)=>{let a=data.filter(r=>r.items[0].s===s);if(!a.length)return '';
 let c=arr(4).map(i=>a.filter(r=>statusCode(r)===i).length);return [f,c[3],c[2],c[1],c[0]]}).filter(Boolean);
 let advice=ans>good?'Дұрыс жауаптың дәлелін бірге талдаңыз. Оқушыдан бір сөйлем, бір өрнек немесе бір бақылау дерегін сұраңыз.':proof>good?'Дәлелді таңдаған соң оның қай жауапты қолдайтынын айтқызыңыз.':good===n?'Келесі қадамда оқушыға дәлелді өз сөзімен айтқызыңыз.':'Жағдаятты қайта оқытып, негізгі деректерді белгілеңіз.';
 return panel(`<h3>${person?'Менің дәлелдерім':'Балқаш экспедициясы · екі қадамды талдау'}</h3><p>Барлық әрекет саны — ${n}. Қайта орындау да есепке кіреді.</p>`+
 group(items.map(([t,k],i)=>`<div class="s${i}"><small>${t}</small> <b class="accent">${k}/${n}</b>${bar(pcent(k,n))}</div>`).join(''),'grid')+sp+
 table(['Бағыт','Екеуі де дұрыс','Тек жауап дұрыс','Тек дәлел дұрыс','Екеуі де қате'],detail)+sp+
 (person?`<p>${ans-good} рет жауабың дұрыс болды, бірақ дәлелің сәйкес келмеді. Қиын тапсырмаларды картадан қайта ашуға болады.</p>`:`<p>${advice}</p>`))
}
function tripHome(){
 let n=masteredTrips(),next=nextPractice(),due=nextPractice(true),r=tripLogs()[0],msg=due!=null?'Бұрынғы тапсырманы бүгін тағы бір рет орында.':next==null?'Барлық аялдаманы аяқтадың!':r&&r.p<100&&stops[next].s===stops[stopId(r)].s?'Сол дағдыны тағы бір рет жаттықтыр.':'Алдымен жауап бер. Содан кейін таңдауыңды дәлелде.';
 let lead=panel(`<div class="flex"><div class="tripIntro"><div class="row"><h2>${next==null?'Экспедиция аяқталды!':stops[next].place.name}</h2>${tag(n+' / 18','g')}</div><p>${msg}</p>${bar(pcent(n,18))}</div>${next==null?btn('Нәтижені басып шығару','print()','printer','btn'):go((due!=null?'Қайталау':'Бастау')+' · '+expNames[stops[next].s],'mission/'+next,'play','btn primary')}</div>`,'s2');
 let cards=TRIPS.map((place,j)=>{
 let count=arr(3).filter(s=>tripOK(3*j+s)).length;
 return `<article class="panel station s${j%3}"><div class="spread"><span class="pill">${j+1}-аялдама</span><b class="accent">${count===3?icon('circle-check')+' ':''}${count}/3</b></div><h2>${place.name}</h2><p>${place.target}</p>${group(place.steps.map((_,s)=>{let id=3*j+s,x=latestTrip(id),draft=tripDrafts()[id];return go(icon(expSymbols[s])+expNames[s]+(draft?tag('Жалғастыр','y'):x?tag(x.p===100?'Өттің':'Қайтала',x.p===100?'g':'y'):'')+icon('chevron-right','right'),'mission/'+id,'','row tripRow')}).join(''),'stack')}</article>`}).join('');
 return head('Балқаш экспедициясы','Әр аялдамада бір оқиғаны оқып, есеп шығарып, зерттеу жүргізесің. Жағдаяттар мен өлшемдер оқу үшін құрастырылған.')+lead+tripMap()+part('Саяхат бағыты',go('Менің жұмыстарым','stats','trophy'))+group(cards,'grid')+sp+summaryTrip(state.logs,true)
}
function evidenceBox(t){
 return panel(`<div class="flex">${tag((t.j+1)+'-аялдама')+tag(fields[t.s],'g')}</div>${sp}<h2>${t.place.name}</h2><p class="story">${t.place.story}</p>${group(t.place.facts.map(([k,v])=>group(`<span>${k}</span><b>${v}</b>`,'spread fact')).join(''),'stack dataBlock')}`,'readingProof')
}
function openTripTask(i){
 let task=db.tasks[i],id=(-task.ids[0]-1)/2;
 if(!stops[id])return note('Тапсырма табылмады.');
 let drafts=tripDrafts(),d=drafts[id];
 if(!d||d.assign!==task.id)drafts[id]={at:Date.now(),assign:task.id};
 persist();goTo('mission/'+id)
}
function mission(id){
 let t=stops[id];if(!t)return tripHome();
 let draft=tripDrafts()[id]||{at:Date.now()},phase=Number(draft.a!=null),item=t.items[phase],task=db.tasks.find(x=>x.id===draft.assign);
 let left=evidenceBox(t);
 let actions=group(item.a.map((v,k)=>btn(`<span>${'ABC'[k]}</span>${v}`,`tripSelect(${id},${k},${phase})`,'','pick '+(draft.selected===k?'chosen':''))).join(''));
 let title=phase?expLabels[t.s]:'Жауабыңды таңда';
 let right=panel(group(tag((phase+1)+' / 2 · '+title)+(phase?icon('lock'):' '),'spread')+bar(phase?100:50)+sp+
 (phase?`<div class="proofChosen"><small>Бірінші таңдауың сақталды</small><br><b>${t.items[0].a[draft.a]}</b></div>${sp}`:'')+`<h2>${item.q}</h2>`+actions+sp+
 `<button class="btn primary fill" id="commitProof" onclick="tripCommit(${id},${phase})" ${draft.selected==null?'disabled':''}>${phase?'Екеуін тексеру':'Дәлелге өту'} ${icon('arrow-right')}</button>`+
 `<p class="mini" style="margin:12px 0 0">${phase?'Жауап пен дәлел бірге тексеріледі.':'Келесі қадамда жауабың бекітіледі. Дұрыс жауап дәлелді таңдаған соң ашылады.'}</p>`,'proofTask');
 return go('Саяхат бағыты','expedition','arrow-left','text back')+(task?`<p>Мұғалім тапсырмасы · ${esc(task.name)}</p>`:'')+group(left+right,'two proofPair')
}
function tripSelect(id,k,phase){
 let ds=tripDrafts(),d=ds[id]||{at:Date.now()};if(Number(d.a!=null)!==phase)return;
 ds[id]={...d,selected:k};persist();
 document.querySelectorAll('.proofTask .pick').forEach((el,i)=>{el.classList.toggle('chosen',k===i);el.setAttribute('aria-pressed',String(k===i))});
 $('#commitProof').disabled=false
}
function tripCommit(id,phase){
 let t=stops[id],ds=tripDrafts(),d=ds[id];if(!d||Number(d.a!=null)!==phase||d.selected==null)return;
 if(!phase){d.a=d.selected;delete d.selected;persist();render();$('.proofTask').scrollIntoView({block:'nearest'});return}
 let items=t.items.map((q,i)=>{let a=i?d.selected:d.a;return {id:q.id,a,ok:a===q.k,s:t.s,t:t.place.name+' · '+(i?'Дәлел':'Жауап')}});
 let log={edition:2,id:uid(),name:'Экспедиция · '+t.place.name+' · '+expNames[t.s],assignment:d.assign||null,day:day(),at:Date.now(),used:Math.max(0,Math.floor((Date.now()-d.at)/1000)),items,mode:'check',snap:[],p:items.filter(q=>q.ok).length*50};
 delete ds[id];state.logs.unshift(log);persist(log);ding(log.p===100);goTo('result/0')
}
function tripResult(r){
 let id=stopId(r),t=stops[id],code=statusCode(r),task=db.tasks.findIndex(x=>x.id===r.assignment),pair=t.items.map((q,i)=>{let a=r.items[i];
 return `<div class="feedback ${a.ok?'good':'bad'}"><b>${icon(a.ok?'circle-check':'circle-x')} ${i?'Дәлел':'Жауап'} · ${a.ok?'дұрыс':'қайта қара'}</b><div>${q.q}</div><div>Сенің таңдауың — ${q.a[a.a]}</div>${a.ok?'':'<b>Дұрысы — '+q.a[q.k]+'</b>'}</div>`}).join('');
 let alt=stops.find(x=>x.id!==id&&x.s===t.s&&!latestTrip(x.id))||stops.find(x=>x.id!==id&&x.s===t.s&&!tripOK(x.id))||stops[(id+3)%18];
 let help=['Шартты қайта оқып, шешімге қажет деректі ізде.','Дұрыс дәлелді таңдадың. Енді сол дәлел қай жауапқа әкелетінін тексер.','Жауабың дұрыс! Таңдаған дәлелің оны неге растамайтынын талдап көр.','Жарайсың! Шешіміңді енді өз сөзіңмен айтып көр.'][code];
 return go('Саяхат бағыты','expedition','arrow-left','text back')+`<div class="spread"><h1>${statusText[code]}</h1>${tag((r.p/50)+' / 2 қадам',code===3?'g':'y')}</div><p>${help}</p><small>Әр қадамды алғаш дұрыс орындау 10 XP береді. Тапсырманы меңгеру үшін екі жауап та дұрыс болуы керек.</small>`+sp+
 group(evidenceBox(t)+group(pair+panel('<h3>Білімбекпен бірге талда</h3><p>'+t.explain+'</p><b>'+ (code===3?expHints[t.s]:t.tip)+'</b>')),'two proofPair')+sp+
 group((code!==3?btn('Қайта орындау',task>=0?'openTripTask('+task+')':"goTo('mission/"+id+"')",'rotate-ccw','btn'):'')+go(code!==3?'Ұқсас тапсырма':'Келесі тапсырма','mission/'+(code!==3?alt.id:((id+1)%18)),'arrow-right','btn primary')+go('Картаға оралу','expedition','route','text'),'flex noprint')
}
function proofExport(logs,pupils){
 return [['Күні','Оқушы','Аялдама','Бағыт','Жауап','Дәлел','Қорытынды'],...tripLogs(logs).map(r=>{let t=stops[stopId(r)];return [r.day,pupils.find(x=>x.id===r.owner)?.name||'—',t.place.name,fields[t.s],...r.items.map(x=>x.ok?'Дұрыс':'Қате'),statusText[statusCode(r)]]})]
}
