'use strict';
const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),
icon=(n,c='')=>`<svg class="ico ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">${(ICONS[n]||ICONS.star).map(([tag,vals])=>'<'+tag+' '+Object.entries(vals).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`,
btn=(title,act,ic='',c='btn primary')=>`<button class="${c}" onclick="${esc(act)}">${ic?icon(ic):''}${title}</button>`,
go=(t,path,i='',c='text')=>btn(t,`goTo('${path}')`,i,c),closeDlg=()=>dlg.close(),
bar=p=>`<div class="bar"><i style="width:${p}%"></i></div>`,
pcent=(a,b)=>b?Math.round(a*100/b):0,
sum=a=>a.reduce((s,x)=>s+x,0),
arr=n=>Array.from({length:n},(_,i)=>i),unique=a=>[...new Set(a)],
day=(offset=0,d=new Date())=>{d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')},
dateStr=t=>new Date(t).toLocaleDateString('kk-KZ'),elapsed=s=>[Math.floor(s/60),s%60].map(x=>('0'+x).slice(-2-(x>=100))).join(':'),
fields=['Оқу сауаттылығы','Математикалық сауаттылық','Жаратылыстану'],lev=['Барлығы','Бастапқы','Орташа','Күрделі'],
author='Боранбай Аружан Шекерқызы',job='Балқаш аудандық білім бөлімінің әдістемелік орталығының әдіскері',
navs=[['home','Басты бет','house'],['learn','Жаттығулар','book-open'],['tests','Сынама тест','clipboard-list'],['stats','Жетістіктер','trophy']],
more=[['expedition','Балқаш экспедициясы','route'],['errors','Қатемен жұмыс','rotate-ccw'],['profile','Менің кабинетім','user-round'],['info','МОДО дегеніміз не?','circle-help'],['lab','Зертхана','atom'],['schools','Аудан мектептері','school'],['staff','Мұғалім кабинеті','school'],['admin','Әдіскер кабинеті','chart-column'],['kit','Әдістемелік қоржын','library'],['author','Автор туралы','graduation-cap'],['settings','Баптаулар','settings']],
logo=`<button class="brand" onclick="goTo('home')"><img src="assets/logo.svg" alt="Балқаш ауданы" width="50" height="59"><div>BILIM<br><span>BALQASH</span></div></button>`,
sp='<div class="sp"></div>',line='<hr>',tag=(s,c='')=>`<span class="pill ${c}">${s}</span>`,
head=(title,desc='',back='home')=>go(back==='home'?'Басты бет':'Артқа',back,'arrow-left','text back')+`<h1>${title}</h1><p>${desc}</p>${sp}`,
panel=(s,c='')=>`<div class="panel ${c}">${s}</div>`,group=(s,c='stack')=>`<div class="${c}">${s}</div>`,
link=(name,path,i)=>go(icon(i)+name+icon('chevron-right','right'),path,'','menu row'),
part=(t,action='')=>group('<h2>'+t+'</h2>'+action,'section spread'),
infoBtn=(ic,label,act,extra='')=>btn(icon(ic,'square')+`<div><h3>${label}</h3><small>${extra}</small></div>`+icon('chevron-right','right'),act,'','card row'),
num=(val,txt)=>`<div class="statbox"><strong class="stat">${val}</strong><small>${txt}</small></div>`;
let page='home',opt=read('pref',{sound:false,size:100}),toastID,level=0,timer,bank=BANK.slice(),state,run,subject=0;
const Q=id=>bank.find(z=>z.id===id),ids=a=>a.map(z=>z.id),of=s=>bank.filter(z=>z.s===s),topics=s=>unique(of(s).map(z=>z.t)),
answers=()=>state.logs.flatMap(r=>r.items),lastAnswers=()=>Object.fromEntries(answers().reverse().map(x=>[x.id,x])),
miss=()=>Object.values(lastAnswers()).filter(x=>!x.ok&&Q(x.id)),done=()=>new Set(Object.values(lastAnswers()).filter(x=>x.ok).map(x=>x.id)),
xp=()=>done().size*10,
weak=()=>{let a=miss(),t=unique(a.map(x=>x.t));return t.sort((i,j)=>a.filter(x=>x.t===j).length-a.filter(x=>x.t===i).length)[0]},
dayItems=()=>state.logs.filter(x=>x.day===day()).flatMap(x=>x.items),
streak=()=>{let days=new Set(state.logs.map(r=>r.day)),j=days.has(day())?0:1,i=0;while(days.has(day(-j-i)))i++;return i};
function modal(title,html){dlg.innerHTML=group(`<h3>${title}</h3><button aria-label="Жабу" class="icon" onclick="closeDlg()">${icon('x')}</button>`,'spread')+sp+html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function note(t){clearTimeout(toastID);let a=dlg.open?dlg.querySelector('.notice'):$('#toast');if(!a){a=document.createElement('p');a.className='notice bad feedback';dlg.append(a)}a.textContent=t;if(dlg.open)a.scrollIntoView({block:'nearest'});toastID=setTimeout(()=>{a.textContent='';if(a.classList.contains('notice'))a.remove()},4100)}
function menu(all=false){modal('Мәзір',[...(all?navs:[]),...more].map(([p,t,i])=>link(t,p,i)).join(''))}
let ac;function ding(ok=true){if(!opt.sound)return;try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=ok?740:300;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.22);o.start();o.stop(ac.currentTime+.25)}catch{}}
function prefs(k,v){opt[k]=v;write('pref',opt);shell();if(k==='sound')ding();if(page==='settings')render()}
function shell(){
 document.documentElement.style.fontSize=opt.size+'%';
 $('header').innerHTML=`<nav class="wrap">${logo}<div class="links row">${navs.map(([p,t,i])=>go(t,p,i,page.split('/')[0]===p?'active':'')).join('')}${btn('Тағы '+icon('chevron-down'),'menu()','','')}</div><div class="row">
 <button class="icon" aria-label="Дыбысты ${opt.sound?'өшіру':'қосу'}" title="Дыбыс" onclick="prefs('sound',!opt.sound)">${icon(opt.sound?'volume-2':'volume-off')}</button>
 ${me.role==='guest'&&(!remote||sheetMode)?btn(sheetMode?'Тіркелу / Кіру':'Тіркелу','login()','user-round','btn primary small registerNow'):`<button class="guest row" aria-label="Жеке кабинет" onclick="goTo('profile')"><div class="avatar">${state.avatar||icon('user-round')}</div><span>${esc(me.name.length>13?me.name.slice(0,12)+"…":me.name)}</span>${icon('chevron-down','desktop')}</button>`}<button aria-label="Мәзір" class="icon mobile" onclick="menu(true)">${icon('menu')}</button></div></nav>`;
 $('footer').innerHTML=`<div class="wrap spread">${logo}<div>© 2026 BILIM BALQASH · Барлық құқықтар қорғалған.<br>Автор — ${author}</div><div class="flex">${go('Мектептер','schools','','')+go('Мұғалімге','staff','','')+go('Әдіскерге','admin','','')+go('Автор туралы','author','','')+go('Баптаулар','settings','','')}</div></div>`
}
function goTo(p){closeDlg();if(p===page)render();else{if(p.split('/')[0]!==page.split('/')[0])level=0;page=p;history.pushState(null,'','#'+p);render()}window.scrollTo(0,0)}
function route(){let p=location.hash.slice(1);page=/^[a-z]+(\/[\d]+){0,2}$/.test(p)?p:'home';closeDlg();render()}
window.onpopstate=()=>{if(state)route()};
function render(){
 clearInterval(timer);shell();let [p,i,j]=page.split('/');i=Number(i);j=Number(j);
 let pages={home,schools:directory,expedition:tripHome,mission:()=>mission(i),learn:()=>fields[i]?catalog(i,j):learn(),tests,quiz:()=>run?quiz():tests(),stats,errors:errorsPage,result:()=>state.logs[i]?result(state.logs[i]):stats(),lab,profile,kit,staff:()=>dashboard('teacher'),admin:()=>dashboard('admin'),author:authorPage,settings,info,sheet:()=>sheet(i),plan:()=>plan(i)};
 main.innerHTML=(sheetMode&&onlineUser&&p==='result'?syncLabel()+sp:'')+(pages[p]||home)();if(run)tickStart()
}
function subjectCards(){let set=done();return group(fields.map((t,s)=>{let qs=of(s),n=qs.filter(q=>set.has(q.id)).length,p=pcent(n,qs.length);
return btn(`<div class="row"><img src="assets/${s}.webp" alt=""><div><h3>${s<2?t.replace(' ','<br> '):t}</h3><small>${qs.length} тапсырма</small></div>${icon('arrow-right','arrow')}</div><div class="spread"><span>Орындалды</span><b>${p}%</b></div>${bar(p)}`,`goTo('learn/${s}')`,'','card subject s'+s)}).join(''),'grid')}
function resume(){return run?panel(group(icon('clock-3','square')+`<div><b>${esc(run.name)}</b><p>${Object.keys(run.a).length} / ${run.ids.length} жауап сақталды</p></div>`+go('Жалғастыру','quiz','play','btn primary right'),'flex'),'s1')+sp:''}
function home(){let n=dayItems().filter(x=>x.a!=null).length;return `<div class="landing">${resume()}<div class="hero"><div class="copy"><div class="tag">${icon('graduation-cap')} 4-СЫНЫП &nbsp;•&nbsp; ББЖМ (МОДО)</div>
 <h1>Сәлем, <br><span>жас зерттеуші!</span></h1>
 <p>Білімбекпен бірге МОДО-ға дайындал. <br>Тапсырма орындап, жаңа белестерді бағындыр!</p>
 <div class="flex">${go('Дайындықты бастау','learn','play','btn primary')+btn('Деңгейімді анықтау','diagnose()','target','btn light')}</div></div></div>
 <button class="authorline" onclick="goTo('author')">${icon('graduation-cap')} <span><b>${author}</b>ның авторлық білім беру платформасы</span>${icon('chevron-right')}</button>
 ${tripBanner()}
 ${part('Дайындық бағыттары',go('Барлығын көру '+icon('arrow-right'),'learn'))+subjectCards()}
 <section class="daily">${panel(group(icon('target','square')+`<div><h3>Күнделікті тапсырма</h3><p>Бүгін ${Math.min(n,5)} / 5 тапсырма орындалды</p>${bar(Math.min(n*20,100))}</div>`+btn(n>=5?'Тағы 5 тапсырма':'Бастау '+icon('arrow-right'),'daily()','','btn primary right'),'row'),'s1')+panel(group(num('⭐ '+xp(),'XP ұпайы')+num('🔥 '+streak(),'Күн қатарынан')+num('🏆 '+badges().filter(x=>x[1]).length,'Марапат'),'spread'))}</section>
 <section class="grid">${infoBtn('clipboard-list','Сынама тест',"goTo('tests')",'10 нұсқа · Таймермен')+infoBtn('rotate-ccw','Қатемен жұмыс',"goTo('errors')",miss().length+' тапсырма')+infoBtn('atom','Зертхана',"goTo('lab')",'Тәжірибе жасап көр')}</section>
 <section>${panel(group(`<div><h3>${author}</h3><p>${job}</p></div>`+go('Автор туралы','author','arrow-right','btn'),'spread'))}</section></div>`}
function recommended(n=7,s=-1){let a=s<0?bank:of(s),d=done(),w=weak(),m=miss().map(x=>x.id),a0=Number(day().replaceAll('-',''))%a.length;a=a.slice(a0).concat(a.slice(0,a0));let weight=x=>(m.includes(x.id)?-8:0)+(x.t===w?-4:0)+(d.has(x.id)?10:0)+x.l;let by=fields.map((_,i)=>a.filter(q=>i===q.s).sort((x,y)=>weight(x)-weight(y)));return s>=0?ids(by[s].slice(0,n)):ids(arr(n).map(i=>by[i%3][Math.floor(i/3)]).filter(Boolean))}
function daily(){let n=dayItems().filter(x=>x.a!=null).length;start('Күнделікті тапсырма',recommended(n>=5?5:5-n))}
function diagnose(){start('Деңгейімді анықтау',[0,2,4,150,212,295,350,384,429],'diag')}
function advice(){let w=weak(),q=bank.find(q=>q.t===w);return panel(`<div class="flex"><div>${tag('15–20 минут','g')}<h3 style="margin-top:10px">Бүгінгі жеке жоспарың</h3><p>${w?'«'+esc(w)+'» тақырыбын қайтала.':'Үш бағыттан күшіңді сынап көр.'} 3 минут қайтала, 10 минут жаттық, 5 минут қатеңді талда.</p></div>${btn('Жоспармен оқу',`start('Жеке жоспар',recommended(9,${q?q.s:-1}))`,'route','btn primary right')}</div>`)}
function learn(){return head('Жаттығулар','Бағытты таңда, тақырыппен таныс, содан кейін тапсырманы орында.')+resume()+subjectCards()+tripBanner()+sp+advice()+sp+group(infoBtn('target','Деңгейімді анықтау','diagnose()','9 сұрақ')+infoBtn('atom','Зертхана',"goTo('lab')",'Тәжірибе мен ойын'),'two')}
function tabs(ls,k,fn){return group(ls.map((v,i)=>btn(v,fn(i),'','tab '+(k===i?'sel':''))).join(''),'flex')}
function catalog(s,j){
 subject=s;let t=topics(s)[j],a=of(s),set=done();if(t)return lesson(s,j);
 return head(fields[s],s?'Тақырыпты таңдап, мысалды талда.':'Мәтінді оқы. Жауабыңды дәлелдейтін сөйлемді тап.','learn')+resume()+group(tabs(lev,level,i=>'level='+i+';render()')+btn('Аралас жаттығу',`start('Аралас жаттығу',ids(of(${s}).filter(q=>!level||q.l===level).sort(()=>Math.random()-.5).slice(0,5)))`,'play','btn primary small'),'spread')+sp+
 group(topics(s).map((t,i)=>{let list=a.filter(q=>q.t===t&&(!level||level===q.l)),d=list.filter(x=>set.has(x.id)).length;return !list.length?'':go(`<div class="spread"><span class="pill">${String(i+1).padStart(2,'0')}</span>${icon(d===list.length?'circle-check':'chevron-right','accent')}</div>${sp}<h3>${esc(t)}</h3><small>${d} / ${list.length} тапсырма</small>${bar(pcent(d,list.length))}`,`learn/${s}/${i}`,'','card s'+s)}).join(''),'grid')
}
function fig(q){
 let [k,a,b,c]=q.pic.split(' ');return k==='rect'?`<div class="fig"><center>${a} м<div style="border:3px solid #7157ee;background:#eeeaff;width:75%;aspect-ratio:${a}/${b};max-height:155px;display:grid;place-items:center">${b} м</div></center></div>`:k==='fraction'?group(arr(4).map(i=>`<div style="height:40px;flex:1;border:2px solid #7558ef;background:${i===3?'white':'#bbaafe'}"></div>`).join(''),'fig row'):k==='bars'?group([a,b,c].map((x,i)=>`<div>${x} кг<i style="height:${x*3}px"></i>${['Дс','Сс','Ср'][i]}</div>`).join(''),'chart fig'):''
}
function passage(q,show=false){return panel(`<h3>${esc(q.t)}</h3>`+q.p.split('~').map(a=>'<p>'+(show&&q.why.includes(a)?'<mark>'+esc(a)+'</mark>':esc(a))+'</p>').join(''),'passage')}
function lesson(s,j){let t=topics(s)[j],a=of(s).filter(q=>q.t===t),l=a.filter(q=>!level||q.l===level),q=a[0];
return head(esc(t),fields[s],`learn/${s}`)+group((q.p?passage(q):panel(`<img width="90" src="assets/${s}.webp" alt=""><h2>Үйренейік</h2><p>${esc(theory(q))}</p>${fig(q)}<h3>Мысал</h3>${esc(q.q)}${line}<b>${esc(q.a[q.k])}</b><p>${esc(q.why)}</p>`))+panel(`<h2>${q.p?'Мәтінмен жұмыс':'Өз бетіңмен орында'}</h2><p>${q.p?'Кейіпкерді, уақытты және оқиға орнын тап. Әр бөлікке қысқаша атау беріп, негізгі ойды бір сөйлеммен айт.':'Жауапты таңдаған соң «Тексеру» батырмасын бас. Қиын болса, түсіндірмені оқып шық.'}</p>${tabs(lev,level,i=>'level='+i+';render()')}${line}${l.length?group(btn('Жаттығу · '+l.length+' сұрақ',`startTopic(${s},${j})`,'play')+btn('Бекіту тесті',`startTopic(${s},${j},true)`,'clipboard-list','btn')):'Бұл деңгейде тапсырма жоқ. Басқа деңгейді таңда.'}`),'two')}
function startTopic(s,j,test=false){let t=topics(s)[j];start(t,ids(of(s).filter(q=>q.t===t&&(!level||level===q.l))),test?'check':'practice')}

function variant(i,c=db.config){
 let pool=[arr(150).map(k=>(10*i+k)%150),arr(200).map(k=>150+(k%20)+20*((Math.floor(k/20)+i+k%20)%10)),arr(200).map(k=>350+10*(k%20)+(i+k%20+Math.floor(k/20))%10)];
 let list=pool.flatMap((v,j)=>v.slice(0,c.count[j]));list.forEach((id,j)=>{let x=c.swap?.[i+"-"+j],q=Q(x);if(q&&q.publish!==false&&q.s===Q(id).s&&!list.includes(x))list[j]=x});return list
}
function tests(){let c=db.config;return head('Сынама тест','Авторлық жаттығу нұсқалары. Тест аяқталғанда жауаптар мен түсіндірмелер ашылады.')+resume()+panel(group(fields.map((t,s)=>num(c.count[s],t)).join('')+num(c.minutes+' мин','Жұмыс уақыты'),'four')+line+group(`<small>${c.rest?'Әр '+c.interval+' минут жұмыстан кейін '+c.rest+' минут үзіліс. ':''}Уақыт парақ жабылғанда да жалғасады.</small>`+go('МОДО туралы','info','circle-help'),'spread'))+part('Нұсқаны таңда')+group(arr(10).map(i=>{let r=state.logs.find(r=>r.name==='№'+(i+1)+' сынама тест');return btn(`<div class="spread">${icon('clipboard-list','square')}${r?tag(r.p+'%','g'):icon('arrow-right','arrow')}</div>${sp}<h3>№${i+1} сынама тест</h3><p>${sum(c.count)} тапсырма · ${c.minutes} мин</p>`,`mock(${i})`,'','card s'+i%3)}).join(''),'grid')}
function mock(i){start('№'+(i+1)+' сынама тест',variant(i),'test')}
function start(name,list,mode='practice',assignment=null,force=false,config=db.config){
 if(!list.length||list.some(x=>!Q(x)))return note('Тапсырма табылмады. Деректі жаңартыңыз.');
 if(run&&!force){modal('Аяқталмаған жұмыс бар',`<p>«${esc(run.name)}» жұмысын жалғастыра аласың. Жаңа жұмыс бастасаң, алдыңғы жауаптар аяқталған нәтиже ретінде сақталады.</p>`+group(go('Жалғастыру','quiz','play','btn primary')+btn('Алдыңғысын аяқтап, жаңасын бастау','replaceRun()','','btn')));window.replaceRun=()=>{if(run)finish(false);start(name,list,mode,assignment,true,config)};return}
 run={name,ids:list,mode,assignment,at:Date.now(),a:{},checked:{},flags:{},i:0,c:config,snap:list.map(Q).filter(q=>q.id>=550)};
 storeRun();goTo('quiz')
}
function storeRun(){write('run'+me.id,run)}
function clock(){
 let e=Math.max(0,Math.floor((Date.now()-run.at)/1000)),{minutes,interval,rest}=run.c;
 if(run.mode!=='test')return {used:e};
 let len=interval*60,br=rest*60,unit=len+br,rem=e%unit,used=Math.floor(e/unit)*len+Math.min(rem,len);
 return {used:Math.min(used,minutes*60),left:Math.max(0,minutes*60-used),pause:rem>=len?unit-rem:0}
}
function tickStart(){if(run.mode!=='test')return;
 function tick(){if(!run)return;let c=clock();if(!c.left){closeDlg();finish();note('Уақыт аяқталды. Нәтиже сақталды.');return}
 let p=$('#time');if(page==='quiz'&&p){if(!!c.pause!==!!$('#pause'))return render();p.textContent=elapsed(c.pause||c.left)}}
 timer=setInterval(tick,500)
}
function nowQ(i=run.i){let id=run.ids[i];return run.snap.find(z=>z.id===id)||Q(id)}
function quiz(){
 let r=run,{i,ids:qs,checked,a}=r,q=nowQ(),n=qs.length,check=checked[i],opt=a[i],prac=r.mode==='practice',c=clock();
 if(c.pause&&c.left)return panel(`<div id="pause" style="text-align:center;padding:70px 0"><img width="110" style="border-radius:50%" src="assets/bot.webp" alt=""><h1>Үзіліс</h1><p>Орныңнан тұрып, сергіп ал. Жауаптар сақталды.</p><h2 id="time">${elapsed(c.pause)}</h2></div>`);
 let top=group(`<div><h2>${esc(r.name)}</h2><small>${n} сұрақтың ${Object.keys(a).length} сұрағына жауап бердің</small></div>`+group((c.left!=null?tag(icon('clock-3')+'<b id="time">'+elapsed(c.left)+'</b>','y'):'')+go('Сақтап шығу','home','save','btn small'),'flex'),'spread');
 let ok=q.k===opt,feed=check?`<div class="feedback ${ok?'good':'bad'}"><div class="row nowrap"><img src="assets/bot.webp" alt="Білімбек"><div><b>${ok?'Жарайсың! Дұрыс жауап.':'Бірге талдайық!'}</b><br>${!ok?'Дұрыс жауап — '+esc(q.a[q.k]):''}</div></div>${sp}${esc(q.why)}</div>`:'';
 let nav=panel(`<h3>Сұрақтар</h3>${group(qs.map((_,j)=>btn(j+1,`jump(${j})`,'','navq'+(a[j]!=null?' done':'')+(r.flags[j]?' flag':'')+(j===i?' here':''))).join(''),'flex navgrid')}${sp}<p class="mini">Көк – жауап берілген. Сары сызық – белгіленген.</p>${btn('Аяқтау','confirmEnd()','circle-check','btn fill')}`);
 let opts=group(q.a.map((v,j)=>`<button class="pick ${check&&j===q.k?'good':opt===j?(check?'bad':'chosen'):''}" aria-pressed="${j===opt}" onclick="pick(${j})" ${check?'disabled':''}><span>${'ABCD'[j]}</span>${esc(v)}</button>`).join(''));
 let actions=group((i?btn('Артқа','jump(run.i-1)','arrow-left','btn small'):'')+(prac&&!check&&opt!=null?btn('Тексеру','checkOne()','check','btn primary right'):i<n-1?btn('Келесі '+icon('arrow-right'),'jump(run.i+1)','','btn primary right'):btn('Аяқтау','confirmEnd()','circle-check','btn primary right')),'spread');
 let task=panel(group(group(tag((i+1)+' / '+n)+tag(lev[q.l],['','g','y','r'][q.l]),'flex')+btn(r.flags[i]?'Белгіленді':'Белгілеу','flag()','flag',r.flags[i]?'pill y':'text'),'spread')+sp+`<small>${fields[q.s]} · ${esc(q.t)}</small><h2>${esc(q.q)}</h2>`+fig(q)+sp+opts+sp+feed+sp+actions);
 return top+bar(pcent(Object.keys(a).length,n))+sp+group((q.p?passage(q,check):'')+task+(q.p?'':nav),'quiz'+(q.p?' read':''))+(q.p?sp+nav:'')
}
function pick(j){if(run.mode==='test'&&(!clock().left||clock().pause))return;if(run.checked[run.i])return;run.a[run.i]=j;storeRun();render()}
function checkOne(){run.checked[run.i]=true;ding(nowQ().k===run.a[run.i]);storeRun();render();$('.feedback')?.scrollIntoView({block:'nearest'})}
function jump(i){run.i=i;storeRun();render();scrollTo(0,0)}
function flag(){run.flags[run.i]=!run.flags[run.i];storeRun();render()}
function confirmEnd(){let l=run.ids.length-Object.keys(run.a).length;modal('Жұмысты аяқтайсың ба?',`<p>${l?'Жауап берілмеген сұрақ саны — '+l+'. Олар үшін ұпай қосылмайды.':'Барлық сұраққа жауап бердің.'}</p>`+group(btn('Нәтижені көру','finish()','circle-check')+btn('Әрі қарай орындау','closeDlg()','','btn'),'flex'))}
function finish(show=true){
 let r=run;if(!r)return;
 let items=r.ids.map((id,i)=>{let q=nowQ(i),a=r.a[i]??null;return {id,a,ok:q.k===a,s:q.s,t:q.t}}),p=pcent(items.filter(x=>x.ok).length,items.length);
 let log={id:crypto.randomUUID?.()||String(Date.now())+Math.random(),at:Date.now(),day:day(),name:r.name,assignment:r.assignment,used:clock().used,p,items,snap:r.snap,mode:r.mode};
 state.logs.unshift(log);persist(log);run=null;storeRun();clearInterval(timer);if(show){ding();goTo('result/0')}
}
const band=p=>p>=90?'Жоғары дайындық':p>=75?'Жақсы дайындық':p>=50?'Дағдыларды жетілдіру қажет':'Қосымша қолдау қажет';
function breakdown(items){return group(fields.map((v,s)=>{let a=items.filter(x=>x.s===s),n=a.filter(x=>x.ok).length;return panel(`<small>${v}</small><div class="spread"><b>${n} / ${a.length}</b><b class="accent">${a.length?pcent(n,a.length)+'%':'—'}</b></div>${bar(pcent(n,a.length))}`,'s'+s)}).join(''),'grid')}
function showItem(x,n,snap=[]){let q=snap.find(q=>q.id===x.id)||Q(x.id);if(!q)return '';
 return `<details><summary>${icon(x.ok?'circle-check':'circle-x')} ${n+1}. ${esc(q.q)}</summary>${q.p?passage(q,true):fig(q)}${sp}<p>Сенің жауабың — <b>${esc(q.a[x.a]??'Жауап жоқ')}</b></p><b>Дұрыс жауап — ${esc(q.a[q.k])}</b><p>${esc(q.why)}</p>${Q(x.id)?group(btn('Қайталау',`start('Қайталау',[${x.id}])`,'rotate-ccw','btn small')+btn('Ұқсас сұрақ','similar('+x.id+')','puzzle','btn small'),'flex'):''}</details>`}
function similar(id){let q=Q(id),pool=bank.filter(z=>z.id!==id&&z.t===q.t);if(!pool.length)pool=of(q.s).filter(z=>z.id!==id&&z.l===q.l);start('Қосымша тапсырма',[pool[Math.floor(Math.random()*pool.length)].id])}
function result(r){if(isTrip(r))return tripResult(r);let a=r.items,ok=a.filter(x=>x.ok).length,blank=a.filter(x=>x.a==null).length;
return head('Нәтиже',''+esc(r.name)+' · '+dateStr(r.at),'stats')+celebrate(r)+panel(group(`<div class="result" style="background:conic-gradient(#1763ef ${r.p}%,#e9f1fd 0)"><strong>${r.p}%</strong></div><div><h2>${ok} / ${a.length} ұпай</h2><p>${band(r.p)} · ${elapsed(r.used)}</p>${group(tag(ok+' дұрыс','g')+tag((a.length-ok-blank)+' қате','r')+tag(blank+' жауапсыз','y'),'flex')}</div>`+group(btn('Қайта орындау',`retry(${state.logs.indexOf(r)})`,'rotate-ccw','btn')+go('Қатемен жұмыс','errors','list-checks','btn primary'),'stack right noprint'),'flex'))+sp+breakdown(a)+sp+advice()+part('Жауаптарды талдау',btn('PDF','print()','printer','text'))+group(a.map((x,n)=>showItem(x,n,r.snap)).join(''))}
function retry(i){let r=state.logs[i];start(r.name,r.items.map(x=>x.id),r.mode,r.assignment)}
function errorsPage(){let a=miss();let pending=stops.filter(t=>latestTrip(t.id)&&!tripOK(t.id));return head('Қатемен жұмыс','Соңғы әрекетте қате кеткен немесе жауапсыз қалған сұрақтар. Дұрыс орындаған сұрағың тізімнен алынады.')+(pending.length?panel('<h3>Экспедицияда қайталауды қажет ететін тапсырмалар</h3>'+group(pending.map(t=>go(t.place.name+' · '+expNames[t.s],'mission/'+t.id,'route','btn')).join(''),'flex'))+sp:'')+(a.length?btn('Барлығын қайталау · '+a.length,"start('Қатемен жұмыс',ids(miss()))",'rotate-ccw')+sp+group(a.map((x,i)=>showItem(x,i)).join('')):panel('<h2>Негізгі жаттығуларда қате жоқ</h2>'+go('Жаттығуға өту','learn','play','btn primary')))}

function badges(){let set=done(),counts=fields.map((_,s)=>of(s).filter(x=>set.has(x.id)).length);return [['Зерек оқырман',counts[0]>=5,'5 оқу тапсырмасы'],['Математика чемпионы',counts[1]>=10,'10 есеп'],['Жас ғалым',counts[2]>=10,'10 жаратылыстану тапсырмасы'],['Логика шебері',bank.filter(q=>q.t==='Логика'&&set.has(q.id)).length>=3,'3 логикалық есеп'],['Білім жұлдызы',streak()>=3,'3 күн қатарынан'],['Дәл мерген',state.logs.some(x=>x.p===100&&x.items.length>=5),'Кемінде 5 сұрақтан 100%'],['МОДО шебері',state.logs.some(x=>x.mode==='test'&&x.p>=90),'Сынама тесттен 90%'],['Білім шыңын бағындырушы',set.size>=150,'150 дұрыс жауап']]}
function theory(q){
if(q.s===0)return 'Алдымен мәтінді тұтас оқы. Сұрақтағы тірек сөзді тап. Жауапты мәтіннен алынған сөйлеммен дәлелде.'
if(q.s===2)return of(2).filter(x=>x.t===q.t).filter((_,i)=>!(i%2)).map(x=>x.why).slice(0,3).join(' ')
return ['Санның оң жақ шетінен бірлік, ондық, жүздік, мыңдық деп сана.','Қосылған зат санды арттырады, алынған зат кемітеді.','Бірдей топтарды көбейт. Тең бөліктерге бөлу үшін бөлу амалын қолдан.','Алдымен жақша, кейін көбейту мен бөлу, соңында қосу мен азайту амалдарын орында.','Белгісізді табу үшін амалдарды кері ретпен орында. Жауапты орнына қойып тексер.','Бөлім бүтіннің неше тең бөлікке бөлінгенін, алым қанша бөлік алынғанын көрсетеді.','Периметр – барлық қабырғаның ұзындықтарының қосындысы. P = 2 × (a + b).','Аудан ішкі беттің өлшемін көрсетеді. Тіктөртбұрыштың ауданы S = a × b.','Бір сағатта 60 минут бар. Уақыт аралығын толық сағатқа дейін және одан кейін бөліп есепте.','1 метрде 100 сантиметр бар. Алдымен бәрін бір өлшемге ауыстыр.','1 килограммда 1000 грамм бар. Бірдей қаптардың массасын көбейту арқылы тап.','Сыйымдылықты литрмен өлшейміз. Қалдық болса, оған да бос ыдыс керек.','Құн = баға × сан. Қайтарым = берілген ақша − құн.','Қашықтық = жылдамдық × уақыт. Уақыт пен жылдамдықтың өлшемін сәйкестендір.','Көршілес сандардың айырмасын тап. Ереженің әр қадамда орындалуын тексер.','Шартты суретке түсір. Бір нысан екі рет саналғанын тексер.','Бірінші таңдаудың әр түріне екіншісінің барлық түрі сәйкес келсе, олардың санын көбейт.','Диаграммадағы атаулар мен өлшем бірлігін оқы. Сосын керекті бағандарды салыстыр.','Екі санның қосындысы мен айырмасы белгілі болса, кішісін табу үшін қосындыдан айырманы алып, екіге бөл.','Үшбұрышта үш төбе, төртбұрышта төрт төбе бар. Төбе – екі қабырға қосылатын нүкте.'][topics(1).indexOf(q.t)]||q.why}
function chart(logs,n=7){
 let pts=arr(n).map(i=>{let date=day(i+1-n),it=logs.filter(x=>x.day===date).flatMap(x=>x.items),v=pcent(it.filter(x=>x.ok).length,it.length);
 return `<div title="${date} · ${it.length} сұрақ · ${v}%">${n===7?(it.length?v+'%':'–'):''}<i style="height:${v}px;opacity:${it.length?1:.2}"></i>${n===7||i%5===0?date.slice(-2):'&nbsp;'}</div>`}).join('');return group(pts,'chart')
}
let period=0;
function stats(){let a=answers(),n=xp(),lv=1+Math.floor(n/100);return head('Менің жетістіктерім','Әр меңгерген тапсырма үшін 10 XP аласың. Экспедицияның екі қадамы бөлек есептеледі. 100 XP жинасаң, келесі деңгейге өтесің.')+resume()+summaryTrip(state.logs,true)+sp+panel(group(num(lv,'Деңгей')+num(n,'XP ұпайы')+num('⭐ '+done().size,'Меңгерілді')+num('🔥 '+streak(),'Күн қатарынан'),'four')+bar(n%100))+part('Білім жолы')+journey(n)+part('Бағыттар бойынша дәлдік')+breakdown(a)+sp+panel(group('<h3>Күндік нәтиже, %</h3>'+tabs(['Апта','30 күн'],period,i=>'period='+i+';render()'),'spread')+chart(state.logs,period?30:7))+part('Марапаттар')+group(badges().map(([t,ok,req])=>panel(group(icon(ok?'trophy':'lock','square')+`<div><b>${t}</b><br><small>${req}</small></div>`,'row nowrap'),ok?'s2':'')).join(''),'four')+sp+advice()+part('Менің жұмыстарым',go('Қателерім','errors','rotate-ccw'))+group(state.logs.map((r,i)=>go(`<div><b>${esc(r.name)}</b><br><small>${dateStr(r.at)} · ${r.items.length} сұрақ</small></div>${tag(r.p+'%',r.p>=75?'g':'y')}`,'result/'+i,'','card spread')).join('')||panel('Бірінші тапсырмадан кейін нәтижең осында шығады. '+go('Бастау','learn')))}
function authorPage(){return head('Автор туралы')+panel(group((CONFIG.authorPhoto?`<img class="avatarBig" src="${esc(CONFIG.authorPhoto)}" alt="${author}">`:'<div class="avatarBig center">АБ</div>')+`<div class="authorInfo"><h2>${author}</h2><p>${job}</p></div><img class="districtSeal" src="assets/logo.svg" alt="Балқаш ауданының логотипі" width="96" height="113">`,'flex')+line+`<h3>BILIM BALQASH</h3><p>${author}ның авторлық білім беру платформасы</p><h3>Жауабыңды дәлелде</h3><p>«Балқаш экспедициясында» бала бір жағдаятқа үш қырынан қарайды. Мәтінге сүйенеді, есеп шығарады, бақылау дерегін түсіндіреді. Әр шешімге дәлел таңдайды. Мұғалім қай қадамды қайта түсіндіру керегін көре алады.</p><h3>Жобаның мақсаты</h3><p>Бастауыш сынып оқушыларының функционалдық сауаттылығын арттыру, білімді өмірлік жағдаяттарда қолдану дағдыларын қалыптастыру және білім алушылардың білім жетістіктерінің мониторингіне жүйелі дайындық жүргізу.</p><h3 class="blue">«Білімге бастар әр қадам – жеңіске жетелер!»</h3>`+go('Дайындықты бастау','learn','play','btn primary'))}
function info(){return head('МОДО дегеніміз не?')+panel(`<h2>Білім алушылардың білім жетістіктерінің мониторингі</h2><p>ББЖМ (орысша МОДО) оқушының алған білімін күнделікті өмірде қолдануын бағалайды. Мұнда мәтінді түсіну, есеп шығару, табиғат құбылыстарын түсіндіру дағдыларын жаттықтырасың.</p><p>Алдымен 9 сұраққа жауап бер. Қиналған тақырыпты жеке жоспарыңнан тауып, бірнеше күн жаттық. Дайын болғанда уақытпен сынама тест орында.</p><p>Платформадағы сұрақтар мен пайыздық көрсеткіштер дайындыққа арналған. Олар ресми мониторинг тапсырмалары мен шкаласын алмастырмайды.</p>`+btn('Деңгейімді анықтау','diagnose()','target'))+sp+subjectCards()}
function settings(){return head('Баптаулар')+panel('<h3>Қаріп өлшемі</h3>'+tabs(['Қалыпты','Үлкен','Өте үлкен'],[100,110,120].indexOf(opt.size),i=>'prefs("size",'+[100,110,120][i]+')')+line+btn('Дыбыс '+(opt.sound?'қосулы':'өшірулі'),"prefs('sound',!opt.sound)",opt.sound?'volume-2':'volume-off','btn')+line+sheetSettings()+go('Жеке кабинет','profile','user-round','btn'))}
function lab(){
 let water=`<h2>Мұздан буға дейін</h2><p>Қалыпты атмосфералық қысымда температураны өзгерт. Таза судың күйін бақыла.</p><div class="center" style="height:150px"><div id="drop" style="font-size:4rem">💧</div><strong id="phase">20 °C · Сұйық су</strong></div><input type="range" aria-label="Судың температурасы" min="-20" max="120" value="20" oninput="phase(+this.value)"><div class="spread"><small>−20 °C</small><small>120 °C</small></div><p>0 °C және 100 °C кезіндегі өзгерісті салыстыр.</p>`;
 let shade=`<h2>Көлеңкені зертте</h2><p>Күннің биіктігін өзгерт. Биіктігі бір метр бағанның көлеңкесі қалай өзгереді?</p><svg viewBox="0 0 360 157" width="100%"><rect width="360" height="157" rx="16" fill="#e4f6ff"/><path d="M0 130H360" stroke="#54b282" stroke-width="6"/><path d="M150 130V75" stroke="#745844" stroke-width="9"/><path id="shadow" d="M150 130H205" stroke="#25365d" stroke-width="6"/><path id="ray" stroke="#efa816" stroke-dasharray="5 3" fill="none" d="M95 20L205 130"/><circle id="sun" cx="95" cy="20" r="15" fill="#ffc537"/></svg><input type="range" aria-label="Күн биіктігі" min="20" max="85" value="45" oninput="shade(+this.value)"><p id="sh">45° · Көлеңке 100 см</p>`;
 return head('Білімбек зертханасы','Модельді басқар, болжамыңды тексер.')+group(panel(water)+panel(shade),'two')+sp+group([['Сәйкестендіру',['Тамыр','Сабақ','Жапырақ'],['Су сіңіреді','Су өткізеді','Жарықта қорек түзеді']],['Даму реті',['1-кезең','2-кезең','3-кезең'],['Дән','Өскін','Гүлдеген өсімдік']],['Топтастыру',['Қайың','Бүркіт','Гранит'],['Өсімдік','Жануар','Тау жынысы']]].map(([title,rows,opts],j)=>panel('<h3>'+title+'</h3>'+form(rows.map((x,i)=>sel('n'+i,x,[['','Таңда'],...[2,0,1].map(k=>[k,opts[k]])])).join(''),'labCheck','Тексеру'))).join(''),'grid')}
function labCheck(p){let n=arr(3).filter(i=>+p['n'+i]===i).length;ding(n===3);note(n===3?'Барлығы дұрыс! Жарайсың!':n+' / 3 дұрыс. Тағы ойланып көр.')}
function phase(t){$('#drop').textContent=t<=0?'🧊':t>=100?'♨️':'💧';$('#phase').textContent=t+' °C · '+(t<0?'Мұз':t===0?'Мұз бен су':t<100?'Сұйық су':t===100?'Қайнау':'Су буы')}
function shade(t){let a=t*Math.PI/180,x=55/Math.tan(a),u=150-85*Math.cos(a),v=75-85*Math.sin(a);if(v<17){u=150-58/Math.tan(a);v=17}$('#sun').setAttribute('cx',u);$('#sun').setAttribute('cy',v);$('#ray').setAttribute('d',`M${u} ${v}L${150+x} 130`);$('#shadow').setAttribute('d','M150 130H'+(150+x));$('#sh').textContent=t+'° · Көлеңке '+Math.round(x*100/55)+' см'}

function journey(n){
 return panel(group(['Бастау','Ізденіс','Зерттеу','Тәжірибе','Білім шыңы'].map((t,i)=>'<div class="stop '+(n>=i*100?'on':'')+'"><span>'+icon(['play','book-open','atom','brain','trophy'][i])+'</span><b>'+t+'</b><small>'+i*100+' XP</small></div>').join(''),'trail'))
}
function celebrate(r){return group('<img src="assets/bot.webp" class="buddy" alt="Білімбек"><div><h3>'+(r.p>=90?'Керемет нәтиже!':r.p>=50?'Жақсы қадам!':'Бірге талдап көрейік!')+'</h3><p>'+(r.p===100?'Барлық жауап дұрыс. Келесі деңгейге дайынсың!':'Төмендегі сұрақты ашып, шешу жолын қарап шық.')+'</p></div>','row encouragement')+sp}
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
