'use strict';
// The URL is public. Login codes never go in the URL, config or exported files.
const sheetRE=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
const sessionName='bb4.session.'+sheetUrl;
let sheetSession=null;
try{if(sheetMode)sheetSession=JSON.parse(sessionStorage.getItem(sessionName))}catch{}
function saveSession(s){
 const prev=sheetSession?.key;
 if(prev?.startsWith('bb8.')&&prev!==s?.key)requestSheet('ownerLogout',{},prev).catch(()=>{});
 sheetSession=s;
 try{if(!s)sessionStorage.removeItem(sessionName);else sessionStorage.setItem(sessionName,JSON.stringify(s))}catch{}
}
async function requestSheet(op,p={},key=sheetSession?.key,url=sheetUrl){
 if(!sheetRE.test(url))throw Error('url');
 if(op==='result')p={...p,items:p.items.map(({id,a})=>({id,a})),snap:undefined};
 // Only retry reads and operations deduplicated by the server. Keep the
 // original key and result ID even if the first response was lost.
 const body=JSON.stringify({op,p,key});
 try{return await sendSheet(op,body,url)}
 catch(e){
  const transient=['busy','server','network'].includes(e.message)||['TypeError','AbortError','SyntaxError'].includes(e.name);
  if(!transient||!['load','ping','register','result'].includes(op)||!navigator.onLine)throw e;
  for(let n=0;n<(op==='result'?3:1);n++){
   await new Promise(resolve=>setTimeout(resolve,(750+Math.random()*1500)*2**n));
   try{return await sendSheet(op,body,url)}catch(err){if(!['busy','server','network'].includes(err.message)&&!['TypeError','AbortError','SyntaxError'].includes(err.name)||!navigator.onLine||n===2||op!=='result')throw err}
  }
 }
}
async function sendSheet(op,body,url){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),45000);
 try{
  const res=await fetch(url,{method:'POST',credentials:'omit',redirect:'follow',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},body,signal:ctrl.signal});
  if(!res.ok)throw Error('network');
  const r=await res.json();
  if(op==='ping'){if(r.app!=='BILIM-BALQASH'||!r.ready||r.version!==1||!(r.release>=3))throw Error('setup');return true}
  if(!r.ok)throw Object.assign(Error(r.error||'server'),{remaining:r.remaining,seconds:r.seconds});
  if(op==='load'&&!JSON.parse(body).p.before&&!(r.data?.release>=3))throw Error('setup');
  return r.data||r
 }finally{clearTimeout(timer)}
}
function applySheet(response){
 db={...fresh(),...response};if(response.schools)write('directory',response.schools.map(({id,name})=>({id,name})));
 if(db.me?.role==='admin'&&db.me.id==='bb-owner')db.me={...db.me,name:author};
 me={...db.me,name:sheetSession?.name||db.me.name};onlineUser=true
}
async function refreshSheet(){
 const current=sheetSession;
 if(!current){db=fresh();db.schools=includeDistrictSchools(read('directory',[]));me=guest;onlineUser=false}
 else{const data=await requestSheet('load');if(current!==sheetSession)return;applySheet(data)}
 loadState()
}
function sheetLogin(role='student',signup=true){
 const admin=role==='admin';
 if(admin)signup=false;if(signup)refreshSchools();
 const intro=signup?'Оқушы тіркелген соң мұғалім берген сынып кодын енгізеді. Аты-жөнің осы бетте ғана көрінеді. Google кестесіне жеке белгің, мектеп, сынып және нәтижелер жазылады.':admin?'Кодты қатарынан 5 рет қате енгізсеңіз, әдіскер кабинетіне кіру 15 минутқа бұғатталады.':'Оқушы мен мұғалімге 32 таңбалы жеке код, әдіскерге 8 цифр қажет. Сынып коды бұл жерге жарамайды.';
 const fields=signup?enrollFields(role):admin?
  input('key','Әдіскердің жеке коды','','password','required inputmode="numeric" autocomplete="off" maxlength="8" pattern="[0-9]{8}" placeholder="8 цифр"')+'<input type="hidden" name="owner" value="yes">':
  input('key','Жеке кіру коды','','password','required autocomplete="off" maxlength="64" placeholder="32 таңбалы код немесе әдіскердің 8 цифры"');
 const choice=admin?btn('Оқушы немесе мұғалім ретінде кіру',"sheetLogin('student',false)",'user-round','text'):btn(signup?'Жеке кодым бар · Кіру':'Жаңа профиль ашу',"sheetLogin('"+role+"',"+!signup+")",'user-round','text');
 const help=signup?permissionBox():(admin?'':lostKeyInfo())+'<p id="loginFeedback" role="alert" hidden></p>';
 modal(signup?'Тіркелу':admin?'Әдіскер кабинетіне кіру':'Жеке кодпен кіру',group(choice)+sp+form(fields+'<small>'+intro+'</small>'+help,signup?'registerSheet':'enterSheet',signup?'Тіркелу':'Кіру'))
}
function loginFeedback(text){
 const block=dlg.querySelector('#loginFeedback');
 if(!block)return note(text);
 block.hidden=false;block.textContent=text;
}
function registerSheet(p){
 if(waiting)return;
 const data=checkRegistration(p);if(!data||!['student','teacher'].includes(data.role))return;if(!p.permission)return note('Тіркелу шарттарымен танысыңыз.');
 const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
 const {name,...profile}=data;
 const finish=()=>enterSheet({key,name,profile});
 modal('Жеке кіру коды',`<p>Кодты жеке сақтап ал. Оны басқа адамға берме. Келесі жолы осы кодпен кіресің. Бұл код сыныпқа қосылуға арналмаған.</p>
 <div class="myKey">${key}</div>`+sp+group(btn('Кодты көшіру','copySheetKey()','copy','btn')+'<button type="button" class="btn primary">Сақтадым · Тіркелуді аяқтау</button>')+'<small class="localHint">Код жоғалса, мектеп арқылы әдіскерге хабарлас. Аты-жөнің осы қойынды жабылғанға дейін ғана көрінеді.</small>');
 dlg.querySelector('.primary').onclick=finish
}
async function copySheetKey(){
 let el=dlg.querySelector('.myKey');
 try{await navigator.clipboard.writeText(el.textContent);note('Код көшірілді.')}
 catch{window.getSelection().selectAllChildren(el);note('Белгіленген кодты көшіріп алыңыз.')}
}
async function enterSheet({key,name='',profile,owner}){
 if(waiting)return;
 key=key.trim().toLowerCase();
 const byPin=!profile&&/^[0-9]{8}$/.test(key);
 if(owner==='yes'&&!byPin)return loginFeedback('Әдіскердің коды 8 цифрдан тұрады.');
 if(!byPin)key=key.replace(/[\s-]/g,'');
 if(!byPin&&!/^[a-f0-9]{32}$/.test(key))return loginFeedback('32 таңбалы жеке код немесе әдіскердің 8 цифрлық кодын енгізіңіз.');
 waiting=true;
 const active=dlg.querySelector('.primary'),label=active.textContent;
 const feedback=dlg.querySelector('#loginFeedback');
 if(feedback)feedback.hidden=true;
 active.disabled=true;active.textContent='Байланыс орнатылуда…';
 try{
  if(profile)await requestSheet('register',profile,key);
  if(byPin){
   const response=await requestSheet('ownerPin',{},key);
   key=response?.token;
   if(!/^bb8\.[0-9a-f]{32}$/.test(key||''))throw Error('auth');
   if(!dlg.open||!active.isConnected){requestSheet('ownerLogout',{},key).catch(()=>{});return}
  }
  const data=await requestSheet('load',{},key);
  if(byPin&&(!dlg.open||!active.isConnected)){requestSheet('ownerLogout',{},key).catch(()=>{});return}
  saveSession({key,name});resetFilters();applySheet(data);loadState();
  activity=Date.now();goTo(me.role==='teacher'?'staff':me.role==='admin'?'admin':'profile');flush()
 }catch(e){
  if(!active.isConnected||!dlg.open)return;
  if(byPin&&dlg.querySelector('input[name=key]'))dlg.querySelector('input[name=key]').value='';
  if(e.message==='locked'){
   const seconds=Math.max(1,Math.min(900,Number(e.seconds)||900));
   loginFeedback('Код қатарынан 5 рет қате енгізілді. Әдіскер кабинетіне кіру 15 минутқа бұғатталды. '+Math.floor(seconds/60)+' мин '+seconds%60+' с кейін қайта көріңіз.')
  }else if(e.message==='pin')loginFeedback('Әдіскер коды қате. Қалған әрекет саны — '+e.remaining+'.');
  else loginFeedback(e.message==='auth'?'Код табылмады. Жеке кодыңызды тексеріңіз.':'Кіру мүмкін болмады. Интернетті тексеріп, қайталаңыз.')
 }finally{waiting=false;active.disabled=false;active.textContent=label}
}
function sheetIdentity(){
 if(!sheetMode||!onlineUser)return '';
 return sp+panel('<h3>'+esc(db.me.name)+'</h3><p>'+(me.role==='pending'?'Әдіскерге осы белгіні хабарлаңыз. Мақұлдағаннан кейін «Жаңарту» батырмасын басыңыз.':me.role==='student'?'Мұғалімге осы белгіңді айт. Жеке кіру кодыңды көрсетпе.':'Google Sheets')+'</p>'+syncLabel()+sp+btn('Кабинетті құлыптау','lockProfile()','lock','btn small')+btn('Деректер тәртібі',"goTo('privacy')",'','text')+(me.role!=='admin'?sp+btn('Аты-жөнін енгізу немесе түзету','changeDisplayName()','pen-line','btn small'):'')+ (me.role==='student'&&!me.class_id&&mayLearn()?sp+btn('Мектеп пен әріпті түзету','correctSchool()','pen-line','btn small'):''))
}
function correctSchool(){modal('Мектеп пен сынып',form(classFields(me.letter)+schoolChooser(me.school_id),'fixSchool'))}
function fixSchool(p){change('profile',{school_id:p.school,letter:p.letter})}
function sheetSettings(){
 if(remote&&!sheetMode)return '<p>Supabase бапталған.</p>';
 return '<h3>Google Sheets</h3><p>'+(sheetMode?'Ортақ база таңдалды. Тапсырмаға кіру үшін интернет қажет.':'Қазір нәтижелер осы браузерде сақталады. Ортақ база үшін Apps Script веб-мекенжайын қосыңыз.')+'</p>'+
 (sheetMode?btn('Байланысты тексеру','testConnection()','refresh-cw','btn'):'')+
 (!CONFIG.sheetsUrl&&!onlineUser?sp+form(input('url','Apps Script веб-мекенжайы',sheetUrl||'','url','required maxlength="300" placeholder="https://script.google.com/macros/s/…/exec"')+'<small>Тек өз жобаңыздың сілтемесін енгізіңіз. Осы браузерге ғана қолданылады. Барлығына қосу жолы README.md файлында берілген.</small>','setSheet','Тексеру және қосу')+(sheetMode?btn('Жергілікті режимге оралу','clearSheet()','','text'):''):'')+line
}
async function testConnection(){try{await requestSheet('ping',{},null);note('Google Sheets-пен байланыс орнатылды.')}catch{note('Байланыс жоқ. Интернет пен веб-қосымша рұқсатын тексеріңіз.')}}
async function setSheet(p){
 const url=p.url.trim();if(!sheetRE.test(url))return note('Google Apps Script сілтемесі /exec деп аяқталуы керек.');
 try{await requestSheet('ping',{},null,url);if(write('sheetsURL',url))location.reload()}catch{note('Қосылмады. Apps Script баптауын тексеріңіз.')}
}
function clearSheet(){saveSession(null);localStorage.removeItem('bilim4.sheetsURL');location.reload()}

function changeDisplayName(){
 modal('Осы беттегі аты-жөніңіз',form(input('name','Аты-жөні',sheetSession.name||'','text','required maxlength="100" autocomplete="off"')+'<small>Есіміңіз осы қойындыда ғана көрінеді. Кестедегі белгіңіз өзгермейді.</small>','saveDisplayName'))
}
function saveDisplayName(p){
 const name=tidyName(p.name);
 if(name.split(' ').filter(n=>/\p{L}/u.test(n)).length<2||/[^\p{L}\p{M} .’'ʼ\-‑–]/u.test(name))return note('Тегіңіз бен атыңызды жазыңыз.');
 saveSession({...sheetSession,name});me.name=name;closeDlg();render()
}
function syncCaption(){
 const n=read('out'+me.id,[]).length;
 return !n?'Google Sheets · Нәтижелер сақталды':pendingUpload?'Google Sheets · Жіберілуде…':'Құрылғыда сақталды · Жіберілмеген нәтиже саны '+n
}
function syncLabel(){
 return '<small id="syncInfo" role="status">'+syncCaption()+'</small>'
}
document.querySelector('dialog').addEventListener('close',()=>{
 if(!dlg.open&&sheetMode&&dlg.querySelector('.myKey,input[name=key],input[name=name]'))dlg.replaceChildren()
});
