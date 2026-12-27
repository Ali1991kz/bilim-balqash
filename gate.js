'use strict';
// Learning data exists only for the active, verified session.
const BANK=[],TRIPS=[],CONCEPTS=[];
const isStaff=()=>onlineUser&&['teacher','admin'].includes(me.role);
function isMember(){
 return onlineUser&&me.role==='student'&&Number(me.grade)===4&&!!me.class_id&&
 db.classes.some(c=>c.id===me.class_id&&c.school===me.school_id&&c.name==='4 '+me.letter)
}
function mayLearn(){
 return sheetMode&&!!sheetSession&&db.release>=3&&(isMember()||isStaff())&&!!db.learning?.questions?.length
}
function installCourse(){
 BANK.length=TRIPS.length=CONCEPTS.length=0;
 if(mayLearn()){
  BANK.push(...db.learning.questions);TRIPS.push(...db.learning.trips);CONCEPTS.push(...db.learning.concepts)
 }else{delete db.learning;window.replaceRun=null}
 rebuildStops()
}
function entryActions(){
 return group(btn('Тіркелу',"sheetLogin('student',true)",'user-round')+btn('Жеке кодпен кіру',"sheetLogin('student',false)",'log-in','btn light'),'flex')
}
function courseWelcome(){
 if(!mayLearn()&&onlineUser)return accessPanel();
 return `<div class="landing"><div class="hero"><div class="copy"><div class="tag">${icon('graduation-cap')} 4-СЫНЫП · ББЖМ (МОДО) · ҚАЗАҚША</div>
 <h1>Сәлем, <br><span>жас зерттеуші!</span></h1>
 <p>Білімбекпен бірге МОДО-ға дайындал. Тапсырмаларды ашу үшін тіркеліп, мұғалім берген кодпен сыныбыңа қосыл.</p>
 ${entryActions()}</div></div>
 <button class="authorline" onclick="goTo('author')">${icon('graduation-cap')} <span><b>${author}</b>ның авторлық білім беру платформасы</span>${icon('chevron-right')}</button>
 ${part('Қалай бастаймын?',go('Мұғалімге','staff','school'))}
 ${group([
 ['Тіркел','Аты-жөніңді жазып, мектебің мен 4-сыныптың әрпін таңда.'],
 ['Жеке кодыңды сақта','Келесі жолы осы кодпен кіресің. Оны ешкімге берме.'],
 ['Сыныбыңа қосыл','Мұғалімнен сынып кодын алып, кабинетіңе енгіз. Оны бір рет енгізсең жеткілікті.']
 ].map(([h,t],i)=>panel(tag((i+1)+'-қадам')+sp+'<h3>'+h+'</h3><p>'+t+'</p>','s'+i)).join(''),'grid')}
 ${panel(group('<div><h3>'+author+'</h3><p>'+job+'</p></div>'+go('Автор туралы','author','arrow-right','btn'),'spread'))}</div>`
}
function accessPanel(){
 if(!onlineUser)return head('Тапсырмаларды ашу')+panel(icon('lock','square')+'<h2>Алдымен сыныбыңа қосыл</h2><p>Жаңа оқушы болсаң, тіркел де, мұғалім берген сынып кодын енгіз. Бұрын тіркелсең, жеке кодыңмен кір.</p>'+entryActions(),'s0');
 const title=head('Менің кабинетім',esc(me.name)+' · '+roleNames[me.role]);
 let body;
 if(me.role==='pending')body='<h2>Әдіскердің мақұлдауын күтіңіз</h2><p>Мақұлдаған соң «Жаңарту» батырмасын басып, мұғалім кабинетінде сынып ашыңыз.</p>';
 else if(me.role==='student'&&!me.class_id)body='<h2>Сыныбыңа қосыл</h2><p>'+esc(schoolName(me.school_id))+' · 4 «'+esc(me.letter)+'»</p><p>Тапсырмаларды ашу үшін мұғаліміңнен 11 таңбалы сынып кодын сұра. Жеке кіру кодыңды мұнда енгізбе.</p>'+
 form(input('code','Мұғалім берген сынып коды','','text','required autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="B…"'),'join','Сыныпқа қосылу')+
 btn('Мектеп пен әріпті түзету','correctSchool()','pen-line','text');
 else body='<h2>Сыныпқа кіру расталмады</h2><p>Бетті жаңарт. Егер тапсырмалар ашылмаса, мұғалімге хабарлас.</p>';
 return title+panel(body+line+group(btn('Жаңарту','reloadData()','refresh-cw','btn small')+btn('Шығу','logout()','log-out','btn small'),'flex'),'s0')+sheetIdentity()
}
function gatedPage(p,pages){
 if(!Object.hasOwn(pages,p))p='home';
 if(['schools','privacy','info','settings','author'].includes(p))return pages[p]();
 if((p==='staff'||p==='admin')&&(!onlineUser||!isStaff()))return pages[p]();
 if(!mayLearn())return p==='home'?courseWelcome():accessPanel();
 if(['kit','sheet','plan'].includes(p)&&!isStaff())return head('Әдістемелік қоржын')+panel('Бұл бөлім мұғалім мен әдіскерге арналған.'+sp+go('Жаттығулар','learn','book-open','btn primary'));
 const preview=isStaff()&&!['staff','admin','profile','kit','sheet','plan'].includes(p);
 return (preview?panel(group('<b>Алдын ала қарау · Оқушы нәтижесі ретінде сақталмайды.</b>'+go('Кабинетке оралу',me.role==='teacher'?'staff':'admin','arrow-left','btn small'),'spread'),'s1')+sp:'')+pages[p]()
}
function classInvite(c){
 return group(tag('Сынып коды · <b id="inviteCode">'+esc(c.code)+'</b>')+btn('Кодты көшіру','copyClassCode()','copy','btn small')+'<small>Осы кодты тек өз сыныбыңызға беріңіз. Оқушы тіркелген соң оны кабинетіне енгізеді.</small>','flex noprint')
}
async function copyClassCode(){
 const el=$('#inviteCode');if(!el||me.role!=='teacher')return;
 try{await navigator.clipboard.writeText(el.textContent);note('Сынып коды көшірілді.')}
 catch{window.getSelection().selectAllChildren(el);note('Белгіленген сынып кодын көшіріп алыңыз.')}
}
addEventListener('pageshow',e=>{if(e.persisted&&onlineUser)location.reload()});
