'use strict';
let activity=Date.now(),directoryTime=0;
function privacyBody(){
 return '<p>Жаттығулар қазақ тілінде. Тапсырмаларды тіркеліп, мұғалімнің кодымен сыныпқа қосылған оқушы орындайды. Мұғалім мен әдіскер материалдарды алдын ала қарай алады. Тіркелгенде аты-жөнің осы қойындыда ғана көрінеді. Жеке кодыңды құпия сақта.</p>'+
 '<p>Google Sheets кестесіне шартты белгі, мектеп, сынып, жауаптар, уақыт және ұпай түседі. Деректер дайындықты талдау үшін қолданылады. Сыныпқа қосылғаннан кейінгі жұмыстар мұғалім мен әдіскер есебіне кіреді.</p>'+
 '<p>Сенімділік, дәлел және қатенің себебі осы құрылғыда қалады. Шығу кезінде жергілікті мәлімет тазаланады. Жіберілмеген жұмыс болса, кабинет құлыпталады.</p>'+
 '<p>Бұл пилоттық қызмет. Сақтау орны, мерзімі, өңдеуге негіз және заңды өкілдің келісім тәртібі ұйыммен расталғанша тек сынақ профилін қолданыңыз. Жеке код жоғалса немесе деректі түзету, жою қажет болса, мектеп арқылы Балқаш аудандық білім бөлімінің әдістемелік орталығына жүгініңіз.</p>'
}
function privacyPage(){return head('Деректер мен құпиялық','BILIM BALQASH · Қазақ тіліндегі нұсқа')+panel(privacyBody()+line+btn('Қонақ дерегін тазарту','clearGuest()','x','btn'))}
function clearGuest(){
 if(!confirm('Осы браузердегі қонақтың жаттығулары мен нәтижелері өшеді. Жалғастырасыз ба?'))return;
 for(let k of ['state','run','reflect'])localStorage.removeItem('bilim4.'+k+'guest');
 if(me.role==='guest'){loadState();render()}note('Қонақ деректері тазартылды.')
}
const permissionBox=()=>'<details><summary>Деректер қалай сақталады?</summary>'+privacyBody()+'</details><label class="agree"><input type="checkbox" required name="permission"> Пилот ережесін оқыдым. Тек сынақ деректерін қолданамын.</label>';
const lostKeyInfo=()=>'<details><summary>Жеке код жоғалды ма?</summary><p>Мектеп арқылы әдіскерге өз белгіңді хабарла. Тұлғаңды мектеп растағаннан кейін әдіскер жаңа код береді. Бұрынғы код жарамсыз болады.</p></details>';
async function refreshSchools(){
 if(!sheetMode||onlineUser||Date.now()-directoryTime<15000)return;
 try{
  let schools=await requestSheet('directory',{},null);
  if(onlineUser||!Array.isArray(schools))return;
  db.schools=includeDistrictSchools(schools);write('directory',schools);directoryTime=Date.now();
  if(page==='schools'&&$('#schoolLookup'))$('#schoolList').innerHTML=directoryCards($('#schoolLookup').value);
  let input=dlg.querySelector('.schoolPicker input');if(dlg.open&&input)filterChoices(input);
 }catch{if(dlg.open&&dlg.querySelector('.schoolPicker'))note('Желі қолжетімсіз. Сақталған мектептер көрсетілді.')}
}
function sinceJoin(u){return 'Мұғалім есебіне сыныпқа қосылғаннан кейінгі жұмыстар кіреді.'+(u.joined?' Қосылған күн — '+dateStr(u.joined):'')}
function lockProfile(){
 if(!sheetMode||!onlineUser)return;
 clearInterval(timer);saveSession(null);resetFilters();onlineUser=false;me=guest;db=fresh();db.schools=includeDistrictSchools(read('directory',[]));exportRows=[];exportDetail=[];expSheet=[];loadState();closeDlg();dlg.replaceChildren();goTo('home');sheetLogin('student',false);note('Кабинет құлыпталды. Жұмысты жалғастыру үшін кодпен кіріңіз.')
}
for(let ev of ['pointerdown','keydown','touchstart','scroll'])addEventListener(ev,()=>activity=Date.now(),{passive:true})
function autoLock(){if(sheetMode&&onlineUser&&Date.now()-activity>900000)lockProfile()}
setInterval(autoLock,15000);document.addEventListener('visibilitychange',autoLock)
function reconnectScreen(){
 clearInterval(timer);closeDlg();$('header').innerHTML='';$('footer').innerHTML='';
 main.innerHTML=panel('<h2>Кабинетке қайта қосылу</h2><p>Желі немесе кіру коды тексерілмеді. Жұмыс құрылғыда сақталды. Бөлек қонақ профилін тек өз таңдауыңмен аш.</p>'+group(btn('Қайта қосылу','init()','refresh-cw')+btn('Кодты қайта енгізу','returnGuest(true)','','btn')+btn('Қонақ ретінде жалғастыру','returnGuest(false)','','text'),'flex'))
}
async function returnGuest(signin){saveSession(null);await refreshSheet();goTo('home');if(signin)sheetLogin('student',false)}
function resetCodeForm(){
 let list=db.users.filter(u=>['teacher','pending','student'].includes(u.role));
 if(!list.length)return note('Профильдер жоқ.');
 modal('Кодты қайта беру',form(sel('id','Профиль',list.map(u=>[u.id,u.name+' · '+schoolName(u.school_id)+' '+(u.letter||'')]))+'<label class="agree"><input type="checkbox" required name="checked"> Мектеп арқылы иесін растадым. Ескі код жарамсыз болады.</label>','rotateAccess','Жаңа код беру'))
}
async function rotateAccess(p){
 if(me.role!=='admin'||!p.checked||waiting)return;
 const who=db.users.find(u=>u.id===p.id);
 if(!who||!confirm(who.name+' үшін ескі кодты ауыстыру керек пе?'))return;
 waiting=true;
 try{const {pin:newKey}=await api('renew',{id:p.id});if(!/^[0-9]{8}$/.test(newKey))throw Error('setup');if(me.role==='admin')modal('Жеке код · '+esc(who.name),'<p>Тек иесіне жеке беріңіз. Қайта көрсетілмейді.</p><div class="myKey">'+newKey+'</div>'+btn('Көшіру','copySheetKey()','copy'))}
 catch{note('Кодтың өзгеруі расталмады. Байланысты тексеріңіз.')}finally{waiting=false}
}
async function moreHistory(){
 if(waiting||!db.before||!sheetSession)return;
 const current=sheetSession;waiting=true;
 try{const r=await api('load',{before:db.before});if(current!==sheetSession)return;db.before=r.before;db.logs=Array.from(new Map([...db.logs,...r.logs].map(l=>[l.id,l])).values());loadState();render();note('Алдыңғы жазбалар тексерілді.')}
 catch{note('Тарих жүктелмеді. Қайта көріңіз.')}finally{waiting=false}
}
function historyNote(){return db.before?panel('<b>Есеп жүктелген жазбалармен шектелген.</b><p>Толық талдау үшін алдыңғы кезеңдерді де ашыңыз.</p>'+btn('Алдыңғы жазбаларды жүктеу','moreHistory()','refresh-cw','btn small'),'s1')+sp:''}
function afterPage(){
 if(page==='schools'&&!onlineUser)refreshSchools();
 if(['stats','family','path','staff','admin','profile'].includes(page)&&db.before)main.insertAdjacentHTML('afterbegin',historyNote());
 if(onlineUser&&sheetMode&&!(db.release>=3))main.insertAdjacentHTML('afterbegin',panel('Сервер жаңартуы қажет. Қосымша редакциялау мүмкіндіктері әзірге жабық.','s1'))
}
setInterval(()=>{if(onlineUser&&navigator.onLine&&!pendingUpload&&read('out'+me.id,[]).length)flush()},45000)
