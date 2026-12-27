'use strict';
const weeks=[
 ['Бастапқы диагностика','Үш бағыт бойынша 9 сұрақ беріңіз. Қате жауаптарды дағды бойынша топтастырыңыз.','Әр оқушыға екі жаттығу мақсатын таңдаңыз.'],
 ['Нақты ақпарат','«Кітап алмасу» мен «Мұражайға сапар» мәтіндерінен орын мен уақытты тапқызыңыз.','Жауапқа дәлел болатын екі сөйлемді белгілетіңіз.'],
 ['Негізгі ой','«Қамыстағы қайықты» оқытып, кейіпкер шешімін талқылаңыз.','Оқушы мәтінге жаңа тақырып қойып, таңдауын түсіндіреді.'],
 ['Сандар мен амалдар','Санның разрядтарын ажыратып, амал ретін түрлі түспен белгілеңіз.','Кемінде 4 өрнекті кері амалмен тексертіңіз.'],
 ['Ақша және уақыт','Дүкен ойынын өткізіңіз. Бюджет беріп, қайтарымды есептетіңіз.','Сатып алу тізімі мен уақыт кестесін құрыңыз.'],
 ['Периметр мен аудан','Дәптерде екі тіктөртбұрыш сызып, жиегі мен ішін әр түске боятыңыз.','Ұзындық пен аудан бірліктерін дұрыс таңдауды тексеріңіз.'],
 ['Мәтінді есептер','Қозғалысқа арналған есепті сызбаға айналдырыңыз.','Белгісіз шаманы және қажетті амалды түсіндіртіңіз.'],
 ['Тірі табиғат','Өсімдік мүшелері мен қоректік байланыстарды топтастырыңыз.','Сәйкестендіру тапсырмасын өздігінен орындатыңыз.'],
 ['Су және ауа','Зертханада су күйінің өзгерісін бақылаңыз.','Болжам мен нақты нәтижені кестеге түсіріңіз.'],
 ['Зерттеу дағдысы','Көлеңке моделінің үш түрлі бұрышын салыстырыңыз.','Бір шартты ғана өзгертіп, заңдылықты айтқызыңыз.'],
 ['Аралас тапсырма','Кесте, диаграмма және мәтінге негізделген шағын жұмыс беріңіз.','Алдыңғы үш қате бойынша жаңа есеп орындатыңыз.'],
 ['Қорытынды сынақ','Жеке сынама нұсқа тағайындап, үзіліс тәртібін түсіндіріңіз.','Алғашқы және соңғы дәлдікті салыстырып, келесі мақсатты жазыңыз.']
];
const printBtn=()=>btn('Басып шығару / PDF','print()','printer','btn');
function kit(){return head('Әдістемелік қоржын','Жұмыс парағын ашып, басып шығару терезесінен «PDF ретінде сақтау» тармағын таңдаңыз.')+group(infoBtn('calendar-days','12 апталық жоспар',"goTo('plan/0')",'Апталық мақсаттар мен бағалау')+infoBtn('file-text','Қатемен жұмыс',"goTo('plan/1')",'Мұғалімге арналған нұсқаулық')+infoBtn('users','Ата-аналарға кеңес',"goTo('plan/2')",'Үйде қолдау'),'grid')+part('Жұмыс парақтары')+group([...fields,'Диагностикалық тест','Өмірлік жағдаяттар'].map((f,i)=>infoBtn('printer',f,`goTo('sheet/${i}')`,i===3?'9 сұрақ':'5 тапсырма')).join(''),'grid')+part('Тақырыптық материалдар')+group(fields.map((f,s)=>`<details><summary>${f}</summary>${group(topics(s).map((t,i)=>go(esc(t),'sheet/'+(100*(s+1)+i),'file-text','menu row')).join(''))}</details>`).join(''))+(db.materials.length?part('Әдіскер жариялаған материалдар')+group(db.materials.map((m,i)=>go(esc(m.name),'plan/'+(i+3),'file-text','card row')).join('')):'')}
function plan(i){
 let m=db.materials[i-3];if(i>2&&!m)return kit();
 let title=['12 апталық дайындық жоспары','Қатемен жұмыс әдістемесі','Ата-аналарға кеңес'][i]||esc(m?.name);
 return head(title,'BILIM BALQASH · 4-сынып · '+author,'kit')+printBtn()+sp+(i===0?group(weeks.map(([t,a,b],n)=>panel(`<h3>${n+1}-апта · ${t}</h3><p>${a}</p><b>Бекіту</b><p>${b}</p>`)).join(''),'two'):panel(i===1?'<h2>Қатенің себебін анықтау</h2><ol><li>Оқушыға шешімін өз сөзімен айтқызыңыз. Қай тұста күмәнданғанын сұраңыз.</li><li>Себебін белгілеңіз. Шартты түсіну, амал таңдау, есептеу немесе өлшем бірлігі.</li><li>Қате мен дұрыс жауапты қатар қойыңыз. Мәтіндегі дәлелді немесе есептегі жетіспеген қадамды тапқызыңыз.</li><li>«Ұқсас сұрақ» арқылы сол дағдыға жаңа тапсырма беріңіз.</li><li>Екі күннен соң көмексіз тексеріңіз. Үш сұрақтың екеуі орындалса, келесі дағдыға көшіңіз.</li></ol><h3>Бақылау парағы</h3><p>Күні ________ Тақырып __________________</p><p>Қиындық __________ Дәлел ________________</p><p>Қайта тексеру күні __________ Нәтиже ______</p>':i===2?'<h2>Күніне 15 минут</h2><p>5 минут бірге оқыңыз. «Мұны қай сөйлемнен білдің?» деп сұраңыз.</p><p>5 минут дүкендегі бағаны, уақытты немесе қашықтықты есептеңіз. Балаға есептеу тәсілін таңдауға мүмкіндік беріңіз.</p><p>Соңғы 5 минутта бір жаңалығын тыңдаңыз. Қателессе, алдымен өзіне түзетуге уақыт беріңіз.</p><p>Аптаның соңында баланың бұрынғы және қазіргі нәтижесін бірге қараңыз. Келесі аптаға бір шағын мақсат қойыңыз.</p>':`<div style="white-space:pre-wrap">${esc(m.body)}</div>`))
}
function sheet(i){
 let s=Math.floor(i/100)-1,t=topics(s)[i%100],qs=i>=100?of(s).filter(q=>q.t===t):i===3?diagnosticIds().map(Q):i===4?[5,7,162,168,490].map(Q):of(i).slice(0,5);
 let texts=new Set();return head(esc(t||[...fields,'Диагностика','Өмірлік жағдаяттар'][i]),'BILIM BALQASH · 4-сынып · '+author,'kit')+printBtn()+sp+panel('<p>Аты ______________________ Күні ______________</p>'+qs.map((q,j)=>{let show=q.p&&!texts.has(q.p);texts.add(q.p);return (show?passage(q):'')+`<div style="break-inside:avoid;margin:20px 0"><b>${j+1}. ${esc(q.q)}</b>${fig(q)}<div>${q.a.map((v,k)=>'○ '+'ABCD'[k]+') '+esc(v)).join(' &nbsp; ')}</div></div>`}).join('')+`<details><summary>Мұғалімге арналған жауап кілті</summary>${qs.map((q,j)=>(j+1)+' – '+'ABCD'[q.k]).join(' · ')}</details>`)}

const table=(cols,rows)=>`<div class="scroll"><table><thead><tr>${cols.map(v=>'<th>'+esc(v)+'</th>').join('')}</tr></thead><tbody>${rows.map(a=>'<tr>'+a.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
let exportRows=[],exportDetail=[],expSheet=[];
function measure(logs){let a=logs.flatMap(l=>l.items),n=a.length,f=pct,w={},p=equalAccuracy(logs);
 for(let x of a)if(!x.ok)w[x.t]=(w[x.t]||0)+1;
 let hard=Object.keys(w).sort((x,y)=>w[y]-w[x]).slice(0,3);
 return {p,n,hard,row:[logs.length,n,p,...fields.map((_,s)=>f(a.filter(x=>x.s===s))),logs.filter(complete).length,hard.join(', ')||'—']}
}
function dashboard(role){
 let admin=role==='admin',title=admin?'Әдіскер кабинеті':'Мұғалім кабинеті';
 if(me.role!==role)return head(title)+panel(`<h2>${admin?author:'Сыныппен жұмыс'}</h2><p>${admin?'Аудан мектептері, салыстырмалы нәтижелер және оқу материалдары.':'Сынып ашу, тапсырма беру, жеке жоспар мен есептер.'}</p><p>${!remote?'Қазір жергілікті режим. Бұл құрылғыда кабинет ашып, жүйені сынауға болады. Нақты оқушы деректерін енгізбеңіз.':me.role==='pending'?'Әдіскердің мақұлдауын күтіңіз.':'Бұл бөлімге тиісті рұқсаты бар аккаунтпен кіріңіз.'}</p>`+(!remote||me.role==='guest'?btn('Кабинетке кіру',`login('${role}')`,'log-in'):go('Менің кабинетім','profile','user-round','btn primary'))+sp+go('Аудан мектептері','schools','school')+go('Әдістемелік қоржын','kit','library'));
 let cls=db.classes.filter(c=>admin||c.teacher===me.id),schools=db.schools,active=cls.find(c=>c.id===activeClass)||cls[0];if(!admin)activeClass=active?.id||'';
 let classes=cls.filter(c=>admin?(!filterSchool||c.school===filterSchool):c.id===activeClass),
 pupils=db.users.filter(u=>u.role==='student'&&classes.some(c=>c.id===u.class_id)),logs=db.logs.filter(l=>pupils.some(p=>p.id===l.owner)),teachers=db.users.filter(u=>u.role==='teacher'&&(!filterSchool||u.school_id===filterSchool||classes.some(c=>c.teacher===u.id)));
 let allLogs=logs;logs=filteredReport(allLogs);let total=measure(logs),activity=unique(logs.filter(r=>responded(r)).map(l=>l.owner)).length;
 let filters=admin?schoolChooser(filterSchool,true)+(filterSchool?btn('Ауданға оралу',"filterSchool='';render()",'x','btn small'):''):active?sel('class','Менің сыныптарым',cls.map(c=>[c.id,schoolName(c.school)+' · '+c.name]),activeClass,'onchange="activeClass=this.value;selectedStudent=\'\';render()"')+tag('Сынып коды · '+esc(active.code),'noprint'):'';
 let top=head(title,esc(me.name)+(me.school_id?' · '+esc(schoolName(me.school_id)):'')+' · '+(remote?'Ортақ деректер':'Жергілікті сынақ режимі. Ақпарат тек осы браузерде сақталады.'))+group(btn('Жаңарту','reloadData()','refresh-cw','btn')+go('Аудан мектептері','schools','school','btn')+go('Әдістемелік қоржын','kit','library','btn')+(admin?btn('Мектеп қосу','newSchool()','plus')+btn('Тест баптаулары','configForm()','settings','btn'):btn('Сынып ашу','newClass()','plus')+(active?btn('Тапсырма беру','assignForm()','clipboard-list','btn') :'')),'flex noprint')+sp+group(filters,'flex noprint')+sp+filterPanel(allLogs);
 let statsPanel=group((admin?panel(num(filterSchool?1:schools.length,'Мектеп'))+panel(num(teachers.length,'Мұғалім')):panel(num(cls.length,'Сынып'))+panel(num(db.tasks.filter(t=>t.class_id===activeClass).length,'Тапсырма')))+panel(num(activity+' / '+pupils.length,'Белсенді / қосылған'))+panel(num(total.p,'Оқушыға тең салмақ')),'four');
 let groups=admin?schools.filter(s=>!filterSchool||s.id===filterSchool):pupils,
 cols=[admin?'Мектеп':'Оқушы','Жұмыс','Сұрақ','Дәлдік','Оқу','Математика','Жаратылыстану','Толық','Қиын тақырыптар'];
 exportRows=[cols,...groups.map(g=>{let sub=admin?logs.filter(l=>pupils.some(u=>u.id===l.owner&&u.class_id===cls.find(c=>c.id===u.class_id&&c.school===g.id)?.id)):logs.filter(l=>l.owner===g.id);return [g.name,...measure(sub).row]})];
 expSheet=proofExport(logs,pupils);
 exportDetail=[['Күні','Мектеп','Сынып','Оқушы','Жұмыс','Нәтиже, %','Уақыт, с','Мәртебе','Жауап берді','Режим'],...logs.map(l=>{let u=pupils.find(u=>u.id===l.owner),c=classes.find(c=>c.id===u.class_id);return [l.day,schools.find(s=>s.id===c.school)?.name||'—',c.name,u.name,l.name,l.p,l.used,progressText(l),responded(l),modeLabel(l)]})];
 let rows=exportRows.slice(1).map((row,i)=>row.map((x,j)=>j===0&&!admin?btn(esc(x),`studentDetail(${db.users.indexOf(groups[i])})`,'','text'):esc(x)));
 let report=part(admin?'Мектептерді салыстыру':'Оқушылардың нәтижелері',group(btn('Excel','excel()','download','btn small')+printBtn(),'flex'))+
 panel((rows.length?table(cols,rows):'<p>'+(admin?'Алғашқы мектепті қосыңыз.':active?'Оқушы өз кабинетінде сынып кодын енгізген соң тізімге қосылады.':'Алдымен сынып ашыңыз.')+'</p>')+line+`<small>Дәлдік — әр оқушының таңдалған жұмыстардағы көрсеткішінің орташа мәні. Пәндер сұрақ саны бойынша есептеледі. Белсенді оқушы кемінде бір жауап берген. Сыныпқа қосылғандар ғана есепке алынады.</small>`)+sp+
 breakdown(logs.flatMap(l=>l.items))+sp+group(panel('<h3>Соңғы 7 күн · дәлдік, %</h3>'+chart(logs))+panel('<h3>Әдістемелік ұсыныс</h3>'+recommend(total)),'two');
 let extra=admin?adminTools():active?teacherTasks(active,pupils,allLogs):'';
 return top+statsPanel+insights(logs,admin)+reviewPanel(admin)+(tripLogs(logs).length?sp+summaryTrip(logs):'')+report+extra
}
function recommend(m){return !m.n?'<p>Дайындықты бастапқы диагностикадан бастаңыз. Нәтижелер түскен соң қиын тақырыптар көрінеді.</p>':m.hard.length?'<p>Қате жиі кездесетін тақырыптар</p>'+m.hard.map(t=>`<p><b>${esc(t)}</b> · ${esc(t.endsWith(' · Дәлел')?'Алдымен шешімге негіз болған сөйлемді, өрнекті немесе бақылауды тапқызыңыз.':t.endsWith(' · Жауап')?'Сұрақты қайта оқып, деректі қорытындымен байланыстыртыңыз.':bank.find(q=>q.t===t)?.s===1?'Шартқа сызба жасатып, кері амалмен тексертіңіз.':bank.find(q=>q.t===t)?.s===0?'Жауапты дәлелдейтін сөйлемді тапқызыңыз.':'Болжамды бақылау дерегімен салыстырыңыз.')}</p>`).join('')+'<small>Әр тақырыптан 3 сұрақ беріп, екі күннен кейін қайта тексеріңіз.</small>':'<p>Нәтиже жоғары. Күрделі деңгейдегі тапсырма беріп, шешімін өз сөзімен түсіндіртіңіз.</p>'}
function teacherTasks(c,students,logs){
 let rows=db.tasks.filter(t=>t.class_id===c.id).map(t=>{
  let ppl=students.filter(u=>!t.student||u.id===t.student),r=logs.filter(l=>l.assignment===t.id);
  let done=ppl.filter(u=>r.some(x=>x.owner===u.id&&complete(x)));
  return [esc(t.name),esc(t.student?ppl[0]?.name:'Сынып'),done.length+' / '+ppl.length,attemptStats(r),ppl.map(u=>{let a=r.filter(x=>x.owner===u.id).sort((a,b)=>b.at-a.at);return esc(u.name)+' · '+(a.length?progressText(a[0])+' '+responded(a[0])+'/'+a[0].items.length:'Бастамады')}).join('<br>')||'—']
 });
 return part('Берілген жұмыстар · барлық талпыныс')+panel(rows.length?table(['Тапсырма','Кімге','Толық орындады','Талпыныстар','Соңғы күй'],rows):'Сыныпқа немесе жеке оқушыға жұмыс беріңіз.')+part('Жеке талдау')+group(students.map(u=>btn(esc(u.name),`studentDetail(${db.users.indexOf(u)})`,'user-round','btn')).join('')||'<p>Оқушы қосылғанда жеке жоспар ашылады.</p>','flex')
}
function studentDetail(i){let u=db.users[i],l=db.logs.filter(x=>x.owner===u.id),m=measure(l);modal(esc(u.name)+' · '+m.p,'<p>'+sinceJoin(u)+'</p><h3>Жеке жұмыс жоспары</h3>'+passport(l)+recommend(m)+summaryTrip(l)+chart(l)+sp+table(['Күні','Жұмыс','Дәлдік'],l.map(r=>[esc(r.day),esc(r.name)+' · '+progressText(r)+' '+responded(r)+'/'+r.items.length,r.p+'%']))+sp+btn('Жеке тапсырма беру',`assignForm(${i})`,'plus'))}
function excel(){
 let b=XLSX.utils.book_new();for(let [name,rows] of [['Нәтижелер',exportRows],['Жұмыстар',exportDetail],['Экспедиция',expSheet],['Мектеп атаулары',[['Мектеп','Қазақша атауы','Орысша атауы'],...availableSchools().filter(s=>me.role==='admin'?(!filterSchool||s.id===filterSchool):db.classes.some(c=>c.teacher===me.id&&c.school===s.id)).map(s=>[s.name,s.kz,s.ru])]]]){let ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=rows[0].map((_,j)=>({wch:Math.min(55,Math.max(15,...rows.map(row=>String(row[j]).length+3)))}));XLSX.utils.book_append_sheet(b,ws,name)}
 XLSX.writeFile(b,'BILIM_BALQASH_'+day()+'.xlsx')
}
function newSchool(){modal('Мектеп қосу',form(input('name','Мектеп атауы'),'addSchool'))}
function addSchool(p){
 p.name=p.name.trim();let key=schoolKey(p.name);
 if(!key)return note('Мектеп атауын жазыңыз.');
 if(availableSchools().some(s=>[s.name,s.kz,s.ru].map(schoolKey).includes(key)))return note('Бұл мекеме тізімде бар.');
 change('school',p)
}
function newClass(index=-1){
 let available=availableSchools(),id=sheetMode?me.school_id:available[index]?.id||me.school_id||'';
 modal('Сынып ашу',available.length?form((sheetMode?tag(esc(schoolName(id)))+'<input type="hidden" name="school" value="'+esc(id)+'">':schoolChooser(id))+classFields(),'addClass'):'<p>Дерекқорға мектептер тізімін жүктеңіз. Орнату нұсқаулығы архивте берілген.</p>')
}
function addClass(p){
 if(!gradeLetters.includes(p.letter))return note('Сынып әрпін таңдаңыз.');
 let found=db.classes.find(c=>c.teacher===me.id&&c.school===p.school&&classSuffix(c.name)===p.letter);
 if(found){activeClass=found.id;closeDlg();goTo('staff');note('Бұрын ашылған сынып таңдалды.');return}
 activeClass='';change('class',{school:p.school,name:'4 '+p.letter})
}
function assignForm(i=-1){
 let u=db.users[i],choices=[['d','Диагностика'],...stops.map(t=>['e'+t.id,'Экспедиция · '+t.place.name+' · '+expNames[t.s]]),...arr(10).map(i=>['v'+i,'Сынама тест №'+(i+1)]),...fields.flatMap((f,s)=>topics(s).map((t,i)=>['q'+s+'-'+i,f+' · '+t]))];
 modal('Тапсырма беру',form(sel('student','Орындаушы',[['','Бүкіл сынып'],...db.users.filter(u=>u.class_id===activeClass).map(u=>[u.id,u.name])],u?.id||'','')+sel('kind','Жұмыс түрі',choices)+input('name','Тапсырма атауы (қосымша)','','text','maxlength="70"'),'assign','Тағайындау'))
}
function assign(p){let v=p.kind[0],i=+p.kind.slice(1),[s,j]=p.kind.slice(1).split('-').map(Number),title=v==='e'?'Экспедиция · '+stops[i].place.name+' · '+expNames[stops[i].s]:v==='d'?'Диагностика':v==='v'?'Сынама тест №'+(i+1):topics(s)[j],list=v==='e'?ids(stops[i].items):v==='d'?diagnosticIds():v==='v'?variant(i):ids(of(s).filter(q=>q.t===title));
 change('task',{name:p.name.trim()||title,ids:list,mode:v==='v'?'test':'check',student:p.student||null,class_id:activeClass,config:db.config},'Тапсырма берілді')}
function adminTools(){
 let pending=db.users.filter(x=>x.role==='pending');
 return part('Мұғалімдерді мақұлдау')+panel(group(pending.map(u=>btn(esc(u.name)+(u.school_id?' · '+esc(schoolName(u.school_id)):'')+(u.email?' · '+esc(u.email):'')+' · Мақұлдау',`approve(${db.users.indexOf(u)})`,'check','btn')).join('')||'<p>Күтіп тұрған өтінім жоқ.</p>','flex'))+
 part('Тапсырмалар мен материалдар')+group(btn('Сұрақ қосу','customForm()','plus')+btn('Нұсқаны өңдеу','versionForm()','pen-line','btn')+btn('Материал жүктеу','materialForm()','file-text','btn'),'flex noprint')+sp+
 group(db.custom.map((q,i)=>btn(esc(q.q)+' · '+(q.publish?'Жарияланған':'Жоба'),'openReview('+i+')','pen-line','card row')).join(''))
}
function approve(i){change('approve',{id:db.users[i].id},'Мұғалім мақұлданды')}
function configForm(){let c=db.config,f=(n,t,v,min,max)=>input(n,t,v,'number',`required min="${min}" max="${max}"`);
 modal('Сынама тест баптаулары',form(fields.map((t,i)=>f('s'+i,t,c.count[i],1,i?20:10)).join('')+f('minutes','Жұмыс уақыты, минут',c.minutes,1,180)+f('interval','Үзіліске дейінгі жұмыс, минут',c.interval,1,180)+f('rest','Үзіліс ұзақтығы, минут (0 – үзіліссіз)',c.rest,0,30),'saveConfig'))}
function saveConfig(p){change('config',{...db.config,count:arr(3).map(i=>+p['s'+i]),minutes:+p.minutes,interval:+p.interval,rest:+p.rest})}
function customForm(i=-1){let q=db.custom[i]||{a:[]};
 modal('Авторлық тапсырма',form(`<input type="hidden" name="id" value="${q.id||''}">`+sel('s','Бағыт',fields.map((t,i)=>[i,t]),q.s)+input('t','Тақырып',q.t)+sel('l','Деңгей',lev.slice(1).map((t,i)=>[i+1,t]),q.l)+area('p','Мәтін (қажет болса)',q.p,4000,'')+area('q','Сұрақ',q.q,600)+arr(4).map(i=>input('a'+i,'ABCD'[i],q.a[i],'text','required maxlength="240"')).join('')+sel('k','Дұрыс жауап',arr(4).map(i=>[i,'ABCD'[i]]),q.k)+area('why','Түсіндірме',q.why,800)+(sheetMode?'<small>Жоба екі мұғалімнің тексеруіне беріледі. Жеке дерек жазбаңыз.</small>':sel('pub','Мәртебе',[[1,'Жариялау'],[0,'Жоба ретінде сақтау']],q.publish===false?0:1)),'saveCustom'))}
function saveCustom(p){let a=arr(4).map(i=>p['a'+i].trim());if(unique(a).length!==4||a.includes(''))return note('Төрт түрлі жауап енгізіңіз.');change('custom',{id:+p.id,t:p.t,s:+p.s,l:+p.l,q:p.q,p:p.p,a,k:+p.k,why:p.why,publish:p.pub==='1'})}
function materialForm(){modal('Әдістемелік материал',form(input('name','Материалдың атауы')+'<label>Мәтінді TXT файлынан алу<input type="file" accept=".txt,text/plain" onchange="importTxt(this)"></label>'+area('body','Мәтін','',30000),'addMaterial','Жариялау'))}
async function importTxt(el){if(!el.files[0])return;let t=await el.files[0].text();if(t.length>30000)return note('Материал 30 000 таңбадан аспауы қажет.');el.form.elements.body.value=t}
function addMaterial(p){change('material',p,'Материал қоржынға қосылды')}
function versionForm(i=0){let qs=variant(i);modal('Нұсқаны өңдеу',sel('ver','Нұсқа',arr(10).map(x=>[x,'№'+(x+1)]),i,'onchange="versionForm(+this.value)"')+sp+group(qs.map((id,j)=>btn((j+1)+'. '+esc(Q(id).q),`replaceForm(${i},${j})`,'pen-line','card row')).join('')))}
function replaceForm(i,j){let list=variant(i),id=list[j],q=Q(id);
 modal('Сұрақты ауыстыру',form(`<input type="hidden" name="i" value="${i}"><input type="hidden" name="j" value="${j}">`+sel('id',fields[q.s],[[id,q.q],...of(q.s).filter(z=>!list.includes(z.id)&&z.publish!==false&&z.l===q.l).map(z=>[z.id,z.t+' · '+z.q])]),'swapQuestion')+sp+btn('Бастапқы сұрақты қайтару',`swapQuestion({i:${i},j:${j}})`,'rotate-ccw','text'))}
function swapQuestion(p){let key=p.i+'-'+p.j,swap={...db.config.swap};if(p.id)swap[key]=+p.id;else delete swap[key];change('config',{...db.config,swap})}

