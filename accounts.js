'use strict';
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('bilim4.'+k))??f}catch{return f}},
write=(k,v)=>{try{localStorage.setItem('bilim4.'+k,JSON.stringify(v));return true}catch{note('Браузерге сақтау мүмкін болмады. Бос орынды тексеріңіз.');return false}},
baseConfig={count:[10,20,20],minutes:105,interval:35,rest:5},
fresh=()=>({users:[],schools:[],classes:[],tasks:[],custom:[],materials:[],config:baseConfig,logs:[]}),
guest={id:'guest',name:'Қонақ',role:'guest'},roleNames={guest:'Қонақ',student:'Оқушы',teacher:'Мұғалім',admin:'Әдіскер',pending:'Мұғалім · мақұлдау күтілуде'},
sheetUrl=CONFIG.sheetsUrl||(!CONFIG.url&&read("sheetsURL",""))||"",sheetMode=!!sheetUrl,remote=sheetMode||!!(CONFIG.url&&CONFIG.publishableKey),uid=()=>crypto.randomUUID?.()||String(Date.now())+String(Math.random()).slice(2);
let db=fresh(),me=guest,client,onlineUser=false,waiting=false,activeClass='',filterSchool='',selectedStudent='',pendingUpload=false;
function localDB(){
 db={...fresh(),...read('local',{})};db.schools=includeDistrictSchools(db.schools);db.logs=db.users.flatMap(u=>read('state'+u.id,{logs:[]}).logs.map(l=>({...l,owner:u.id})));
 me=db.users.find(u=>u.id===read('as','guest'))||guest;
}
function loadState(){
 installCourse();
 if(!mayLearn()){bank=[];run=null;state={logs:[],avatar:''};return}
 bank=BANK.concat(db.custom.filter(q=>q.publish||me.role==='admin').map(q=>({...q,p:q.p||'',pic:''})));
 if(isStaff()){
  if(state?.previewId!==me.id){state={previewId:me.id,logs:[],avatar:''};run=null}
  return
 }
 state=read('state'+me.id,{logs:[],avatar:''});
 if(onlineUser){
 let logs=[...state.logs,...db.logs.filter(r=>r.owner===me.id)];
 state.logs=Array.from(new Map(logs.map(x=>[x.id,x])).values()).sort((a,b)=>b.at-a.at);write('state'+me.id,state)
 }
 run=read('run'+me.id,null);if(run&&!run.edition){note('Сұрақтар жаңартылды, әр жауабыңды тексер.');run.checked={};run.edition=1;storeRun()}if(run&&run.ids.some(id=>!Q(id)&&!run.snap.some(q=>q.id===id)))run=null;
}
async function api(op,data={}){
 if(sheetMode)return requestSheet(op,data);
 let res=await client.rpc('bb_api',{op,p:data});if(res.error)throw res.error;return res.data
}
async function refreshData(){
 if(sheetMode)return refreshSheet();
 if(remote){const {data}=await client.auth.getSession();if(data.session){
 let response=await api('load');db={...fresh(),...response};me=db.me;onlineUser=true
 }else{me=guest;db=fresh();onlineUser=false}}else localDB();
 loadState()
}
async function init(){
 main.innerHTML='<p>Білім әлемі ашылуда…</p>';
 try{if(remote&&!sheetMode)client=supabase.createClient(CONFIG.url,CONFIG.publishableKey);await refreshData();route();if(onlineUser)flush()}
 catch(e){if(sheetMode&&sheetSession)return reconnectScreen();db=fresh();if(sheetMode)db.schools=includeDistrictSchools([]);me=guest;onlineUser=false;loadState();route();note('Серверге қосылмады. Қонақ режимі ашылды. Баптауларды тексеріңіз.')}
}
async function reloadData(){try{await refreshData();render();note('Деректер жаңарды');if(onlineUser)flush()}catch(e){if(e.message==='auth')return lockProfile();note('Жаңарту мүмкін болмады. Байланысты тексеріңіз.')}}
function persist(log){
 if(!isMember()||!mayLearn())return;
 write('state'+me.id,state);
 if(log&&onlineUser){let k='out'+me.id;write(k,[...read(k,[]),log]);flush()}
 if(!remote&&me.id!=='guest'&&log)db.logs.unshift({...log,owner:me.id})
}
async function flush(){
 if(!mayLearn()||!isMember()||pendingUpload)return;pendingUpload=true;let id=me.id,k='out'+id;
 try{while(me.id===id&&read(k,[]).length){const log=read(k,[])[0];if(log.mode==='test'&&log.items.length>20&&Date.now()-log.at<10000){await new Promise(r=>setTimeout(r,Math.random()*6500));if(me.id!==id)break}await api('result',{...log,owner:id});if(!write(k,read(k,[]).filter(x=>x.id!==log.id)))break}}
 catch{note('Нәтиже құрылғыда сақталды. Интернет қосылғанда қайта жіберіледі.')}finally{pendingUpload=false;if(sheetMode&&$('#syncInfo'))$('#syncInfo').textContent=syncCaption()}
}
window.addEventListener('online',()=>{if(sheetMode&&sheetSession&&!onlineUser)init();else flush()});
function saveLocal(){return write('local',{...db,logs:[]})}
function localAction(op,p){
 let u=db.users.find(x=>x.id===p.id),id=uid();
 if(op==='school')db.schools.push({id,name:p.name});
 if(op==='class')db.classes.push({id,name:p.name,teacher:me.id,school:p.school,code:id.replaceAll('-','').slice(0,8).toUpperCase()});
 if(op==='join'){let c=db.classes.find(x=>x.code===p.code);if(!c)throw Error('code');let pupil=db.users.find(x=>x.id===me.id);
 if(!pupil||pupil.class_id||pupil.school_id&&pupil.school_id!==c.school||pupil.letter&&pupil.letter!==classSuffix(c.name))throw Error('wrong class');
 Object.assign(pupil,{class_id:c.id,school_id:c.school,grade:4,letter:classSuffix(c.name)})}
 if(op==='task')db.tasks.unshift({...p,id});
 if(op==='custom'){let newId=p.id||Math.max(549,...db.custom.map(x=>x.id))+1;db.custom=db.custom.filter(x=>x.id!==newId).concat({...p,id:newId})}
 if(op==='material')db.materials.unshift({id,...p});
 if(op==='config')db.config=p;
 if(op==='approve'&&u)u.role='teacher';
 saveLocal()
}
async function change(op,p,msg='Сақталды'){
 if(waiting)return;waiting=true;
 try{if(remote)await api(op,p);else localAction(op,p);await refreshData();
 if(op==='class')activeClass=db.classes.find(c=>c.teacher===me.id&&c.school===p.school&&c.name===p.name)?.id||'';
 closeDlg();render();note(msg)}
 catch(e){note(op==='join'?(e.message==='join'?'Код, мектеп немесе сынып әрпі сәйкес келмейді. Мұғалімнен нақтыла.':'Қосылу расталмады. Интернетті тексеріп, «Жаңарту» батырмасын бас.'):'Сақтау мүмкін болмады. Мәліметті және рұқсатты тексеріңіз.')}finally{waiting=false}
}
function form(body,act,title='Сақтау'){return `<form class="stack" onsubmit="event.preventDefault();${esc(act)}(Object.fromEntries(new FormData(this)))">${body}<button class="btn primary" type="submit">${title}</button></form>`}
function input(n,t,v='',type='text',extra='required maxlength="60"'){return `<label>${t}<input type="${type}" name="${n}" value="${esc(v)}" ${extra}></label>`}
function sel(n,t,options,val='',extra='required'){return `<label>${t}<select name="${n}" ${extra}>${options.map(([id,name])=>`<option value="${esc(id)}" ${String(id)===String(val)?'selected':''}>${esc(name)}</option>`).join('')}</select></label>`}
function area(n,t,v='',max=3000,req='required'){return `<label>${t}<textarea name="${n}" maxlength="${max}" ${req}>${esc(v)}</textarea></label>`}
// Local profiles only. Saved in the current browser alongside the existing progress.
const gradeLetters=[...'АӘБВГҒДЕЁЖЗИІЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫЬЭЮЯ'];
const tidyName=v=>String(v||'').trim().replace(/\s+/gu,' ');
function classSuffix(v){
 const match=String(v||'').toUpperCase().match(/^\s*4\s*[-–«"“]?\s*([А-ЯЁӘҒҚҢӨҰҮҺІ])\s*[»"”]?\s*$/u);
 return match?.[1]||''
}
function classFields(letter='',visible=true){
 return `<div class="gradeFields" ${visible?'':'hidden'}>
 <label>Сынып<input type="text" aria-label="Сынып" name="grade" value="4" readonly ${visible?'':'disabled'}></label>
 ${sel('letter','Сынып әрпі (литера)',[['','Әріпті таңдаңыз'],...gradeLetters.map(v=>[v,v])],letter,visible?'required':'required disabled')}
 </div>`
}
function enrollFields(role,user=null){
 const pupil=role==='student',isAdmin=role==='admin',c=user&&db.classes.find(x=>x.id===user.class_id);
 let school=c?.school||user?.school_id||'',letter=classSuffix(c?.name)||user?.letter||'';
 const rolePicker=user?tag(roleNames[role]):`<div class="roleBar" role="group" aria-label="Профиль түрі">${(sheetMode?['student','teacher']:['student','teacher','admin']).map((r,i)=>`<label><input name="role" type="radio" value="${r}" onchange="toggleRole(this)" ${r===role?'checked':''}><span>${icon(['graduation-cap','book-open','school'][i])} ${roleNames[r]}</span></label>`).join('')}</div>`;
 const fullName=input('name','Аты-жөні',user?.name||(isAdmin?'Әдіскер':''),'text','required maxlength="100" autocomplete="off" placeholder="Тегі мен аты" oninput="this.setCustomValidity(\'\')"');
 const locked=c&&pupil;
 return rolePicker+fullName+(locked?group(tag('Сынып · '+esc(c.name))+tag(esc(schoolName(c.school))),'flex'):classFields(letter,pupil)+schoolChooser(school,false,!isAdmin))
}
function toggleRole(el){
 let f=el.form,admin=el.value==='admin',pupil=el.value==='student';
 for(let [selector,hidden] of [['.gradeFields',!pupil],['.schoolPicker',admin]]){
  let box=f.querySelector(selector);box.hidden=hidden;
  box.querySelectorAll('input,select').forEach(field=>field.disabled=hidden)
 }
 let full=f.elements.namedItem('name');full.setCustomValidity('');
 if(!admin&&full.value==='Әдіскер')full.value='';
 if(admin&&!full.value)full.value='Әдіскер'
}
function localLabels(u){
 const c=db.classes.find(c=>c.id===u.class_id);
 return [roleNames[u.role],c?.name||(u.letter?'4 «'+u.letter+'»':''),schoolName(c?.school||u.school_id)].filter(Boolean).map(esc).join(' · ')
}
function localLogin(role='student'){
 const old=db.users.length?`<details class="pastUsers"><summary>Бұрынғы профильді таңдау (${db.users.length})</summary>${group(db.users.map((u,i)=>btn(`<b>${esc(u.name)}</b><small>${localLabels(u)}</small>`,`switchUser(${i})`,'','savedUser')).join(''))}</details>`:'';
 modal('Тіркелу',old+form(enrollFields(role),'createLocal','Тіркелу')+`<small class="localHint">${icon('circle-help')} Деректер осы браузерде ғана сақталады. Осы құрылғыны пайдаланатын басқа адамдар да профильді аша алады.</small>`)
}
function checkRegistration(p,editing=false){
 const role=editing?me.role:p.role, name=tidyName(p.name),el=dlg.querySelector('input[name="name"]');
 const count=name.split(' ').filter(n=>/\p{L}/u.test(n)).length;
 if(!name||name.length>100||role!=='admin'&&(count<2||/[^\p{L}\p{M} .’'ʼ\-‑–]/u.test(name))){
  let message='Тегіңіз бен атыңызды әріптермен, арасына бос орын қойып енгізіңіз.';
  if(el){el.setCustomValidity(message);el.reportValidity()}else note(message);return
 }
 if(role==='admin')return {role,name,school_id:null};
 const c=editing&&db.classes.find(x=>x.id===me.class_id),school=c?.school||p.school;
 if(!['teacher','student'].includes(role)||!availableSchools().some(s=>s.id===school)){note('Тізімнен мектепті таңдаңыз.');return}
 const out={name,role,school_id:school};
 if(role==='student'){
  let letter=c?classSuffix(c.name)||me.letter:p.letter;
  if(!c&&!gradeLetters.includes(letter)){note('Сынып әрпін таңдаңыз.');return}
  out.grade=4;out.letter=letter||''
 }
 return out
}
function createLocal(p){
 if(remote)return;
 const details=checkRegistration(p);if(!details)return;
 const next={...details,id:uid()};
 db.users.push(next);
 if(!saveLocal()){db.users.pop();return}
 switchUser(db.users.length-1);note('Профиль сақталды.')
}
function editLocal(){
 if(remote||me.role==='guest')return;
 modal('Профильді өңдеу',form(enrollFields(me.role,me),'updateLocal','Өзгерістерді сақтау'))
}
function updateLocal(p){
 if(remote||me.role==='guest')return;
 const details=checkRegistration(p,true);if(!details)return;
 const prev={...me};Object.assign(me,details);
 if(!saveLocal()){Object.assign(me,prev);return}
 closeDlg();render();note('Мәліметтер жаңартылды.')
}

function switchUser(i){if(remote)return;write('as',db.users[i]?.id||'guest');localDB();loadState();resetFilters();goTo(me.role==='admin'?'admin':me.role==='teacher'?'staff':'profile')}
function login(role='student',signup=false){
 if(sheetMode)return sheetLogin(role,role!=='admin');
 if(!remote)return localLogin(role);
 modal(signup?'Тіркелу':'Кіру',form((signup?input('name','Бүркеншік ат','','text','required maxlength="24"')+sel('role','Профиль',[['student','Оқушы'],['pending','Мұғалім']],role==='teacher'?'pending':'student','required onchange="schoolRole(this)"')+schoolChooser('',false,role==='teacher'):'')+input('email','Электрондық пошта','','email','required autocomplete="email"')+input('password','Құпиясөз','','password','required minlength="8" autocomplete="'+(signup?'new':'current')+'-password"'),signup?'signUp':'signIn',signup?'Тіркелу':'Кіру')+sp+btn(signup?'Аккаунтым бар':'Тіркелу',`login('${role}',${!signup})`,'','text')+'<p>Мұғалімге әдіскер рұқсат береді. Оқушы мектеп мақұлдаған поштаны пайдалансын.</p>')
}
async function signIn(p){await authAction(p,false)}
async function signUp(p){await authAction(p,true)}
async function authAction(p,reg){
 if(waiting||!client)return;waiting=true;
 try{let {email,password,name,role}=p;let {data,error}=reg?await client.auth.signUp({email,password,options:{data:{name,role,school_code:role==='pending'?p.school:null}}}):await client.auth.signInWithPassword({email,password});
 if(error)throw error;if(!data.session){closeDlg();note('Электрондық поштаңыздағы растау сілтемесін ашыңыз.');return}
 await refreshData();goTo(me.role==='teacher'?'staff':me.role==='admin'?'admin':'profile');flush()
 }catch{note('Кіру сәтсіз болды. Пошта, құпиясөз және сервер баптауын тексеріңіз.')}finally{waiting=false}
}
async function logout(){
 if(!remote)return switchUser(-1);if(run&&!confirm('Аяқталмаған жұмыс бұл құрылғыдан өшеді. Шығасыз ба?'))return;
 if(isMember()&&read('out'+me.id,[]).length){if(sheetMode)return lockProfile();await flush();if(read('out'+me.id,[]).length)return note('Сақталмаған нәтижелер бар. Интернетті қосып, қайта көріңіз.')}
 try{let id=me.id;if(sheetMode){saveSession(null);closeDlg();dlg.replaceChildren();exportRows=[];exportDetail=[];expSheet=[]}else{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error}localStorage.removeItem('bilim4.state'+id);localStorage.removeItem('bilim4.reflect'+id);localStorage.removeItem('bilim4.run'+id);resetFilters();await refreshData();goTo('home')}catch{note('Шығу сәтсіз болды. Байланысты тексеріңіз.')}
}
function resetFilters(){reportFilter={};activeClass='';filterSchool='';selectedStudent=''}
function join(p){
 const code=p.code.replace(/[\s-]/g,'').toUpperCase();
 if(sheetMode&&!/^B[0-9A-F]{10}$/.test(code))return note('Сынып коды B әрпінен басталады және 11 таңбадан тұрады.');
 if(!remote){
  let c=db.classes.find(x=>x.code===code);
  if(c&&((me.school_id&&me.school_id!==c.school)||(me.letter&&me.letter!==classSuffix(c.name))))return note('Код басқа мектепке немесе сыныпқа тиесілі. Профиль мен кодты тексеріңіз.');
 }
 change('join',{code},'Сыныпқа қосылдың!')
}
function setAvatar(i){state.avatar=['🦊','🐼','🐯','🐧','🦉','🐳',''][i];persist();render()}
function profile(){
 if(!mayLearn())return accessPanel();
 let c=db.classes.find(c=>c.id===me.class_id),tasks=db.tasks.filter(t=>t.class_id===me.class_id&&(!t.student||t.student===me.id));
 return head('Менің кабинетім',remote?'Ортақ жүйе · '+roleNames[me.role]:'Жергілікті режим · Деректер осы браузерде сақталады.')+(isMember()?panel(group('<b>'+esc(schoolName(c.school))+' · '+esc(c.name)+' · Сыныпқа қосылдың</b>'+go('Жаттығуды бастау','learn','play','btn primary'),'spread'),'s2')+sp:'')+resume()+panel(group(`<h2>${state.avatar||'👋'} ${esc(me.name)}</h2>`+group((me.role!=='guest'&&!remote?btn('Профильді өңдеу','editLocal()','pen-line','btn small'):'')+ (me.role!=='guest'?btn('Шығу','logout()','log-out','btn small'):'')+(!remote||me.role==='guest'?btn(sheetMode?'Тіркелу / Кіру':remote?'Кіру':me.role==='guest'?'Тіркелу':'Профиль ауыстыру','login()','log-in','btn primary small'):btn('Жаңарту','reloadData()','refresh-cw','btn small')),'flex'),'spread')+line+group(['🦊','🐼','🐯','🐧','🦉','🐳','×'].map((v,i)=>btn(v,'setAvatar('+i+')','','avatar')).join(''),'flex')+sp+`<p>${me.role==='guest'?'Тапсырмаларды ашу үшін сыныбыңа қосыл.':localLabels(me)}</p>`+go('Жетістіктерім','stats','trophy','btn'))+sheetIdentity()+sp+
 (me.role==='student'?(c?panel('<p>'+sinceJoin(me)+'</p><h2>'+esc(schoolName(c.school))+' · '+esc(c.name)+'</h2>'+group(tasks.map(t=>btn(esc(t.name)+(taskLabel(t)),`openTask(${db.tasks.indexOf(t)})`,'clipboard-list','btn')).join('')||'<p>Мұғалім тапсырма бергенде осы жерден көресің.</p>')):panel('<h3>Мұғалімнің тапсырмалары</h3><p>Мұғалім берген тапсырмаларды алу үшін сынып кодын енгіз.</p>'+form(input('code','Мұғалім берген сынып коды'),'join','Сыныпқа қосылу'))):'')+sp+advice()+sp+group(infoBtn('school','Мұғалім кабинеті',"goTo('staff')")+infoBtn('chart-column','Әдіскер кабинеті',"goTo('admin')"),'two')
}
function openTask(i){if(!isMember()||!mayLearn())return goTo('profile');let t=db.tasks[i];if(t.ids[0]<0)return openTripTask(i);start(t.name,t.ids,t.mode,t.id,false,t.config||db.config)}
