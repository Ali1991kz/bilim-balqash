'use strict';
const DISTRICT_SCHOOLS=[
 {
  "id": "bb-01",
  "name": "Ақкөл мектебі",
  "kz": "«Ақкөл жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Аккольская общеобразовательная средняя школа с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-02",
  "name": "Ж. Бәрібаев атындағы мектеп",
  "kz": "«Ж.Бәрібаев атындағы жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа имени Ж.Барибаева с дошкольным мини-центром»",
  "alias": "Ж. Бөрібаев"
 },
 {
  "id": "bb-03",
  "name": "Ы. Алтынсарин атындағы мектеп",
  "kz": "«Ы.Алтынсарин атындағы жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа имени Ы.Алтынсарина с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-04",
  "name": "Ә. Ахметов атындағы мектеп",
  "kz": "«Ә.Ахметов атындағы жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа имени А.Ахметова с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-05",
  "name": "№2 Жамбыл атындағы мектеп",
  "kz": "«№2 Жамбыл атындағы жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа №2 имени Жамбыла с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-06",
  "name": "Топар орта мектебі",
  "kz": "«Топар орта мектебі мектепке дейінгі шағын орталығымен» МКМ",
  "ru": "КГУ «Топарская средняя школа с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-07",
  "name": "Ақдала мектебі",
  "kz": "«Ақдала жалпы жалпы орта білім беретін мектебі Бояулы шағын жинақты бастауыш мектебімен» КММ",
  "ru": "КГУ «Акдалинская общеобразовательная средняя школа с Бояулинской малокомплектной начальной …»",
  "alias": ""
 },
 {
  "id": "bb-08",
  "name": "Н. Бозжанов атындағы мектеп",
  "kz": "«Н.Бозжанов атындағы жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа имени Н.Бозжанова с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-09",
  "name": "Үшжарма мектебі жанындағы интернат",
  "kz": "«Үшжарма негізгі орта мектеп жанындағы интернат» МКМ",
  "ru": "ГКУ «Интернат при основной средней школе Ушжарма»",
  "alias": ""
 },
 {
  "id": "bb-10",
  "name": "Бақанас мектеп-интернаты",
  "kz": "«Бақанас мектеп-интернаты» МКМ",
  "ru": "ГКУ «Школа-интернат Баканас»",
  "alias": ""
 },
 {
  "id": "bb-11",
  "name": "Бояулы шағын жинақты бастауыш мектебі",
  "kz": "«Бояулы шағын жинақты бастауыш мектебі» КММ",
  "ru": "КГУ «Бояулинская малокомплектная начальная школа»",
  "alias": ""
 },
 {
  "id": "bb-12",
  "name": "Мұсабек Сеңгірбаев атындағы мектеп",
  "kz": "«Мұсабек Сеңгірбаев атындағы жалпы орта білім беретін мектебі» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа имени Мусабека Сенгирбаева»",
  "alias": ""
 },
 {
  "id": "bb-13",
  "name": "Береке мектебі",
  "kz": "«Береке жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Берекинская общеобразовательная средняя школа с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-14",
  "name": "Жиделі мектебі",
  "kz": "«Жиделі жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа Жидели с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-15",
  "name": "Д. Қонаев атындағы мектеп",
  "kz": "«Д.Қонаев атындағы жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа имени Д.Конаева с дошкольным мини-центром»",
  "alias": "Кунаев"
 },
 {
  "id": "bb-16",
  "name": "Қарағаш мектебі",
  "kz": "«Қарағаш жалпы орта білім беретін мектебі» КММ",
  "ru": "КГУ «Карагашская общеобразовательная средняя школа»",
  "alias": ""
 },
 {
  "id": "bb-17",
  "name": "Көкжиде мектебі",
  "kz": "«Көкжиде жалпы орта білім беретін мектебі» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа Кокжиде»",
  "alias": ""
 },
 {
  "id": "bb-18",
  "name": "Үлгілі мектебі",
  "kz": "«Үлгілі жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа Ульгили с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-19",
  "name": "Аралтөбе мектебі",
  "kz": "«Аралтөбе жалпы орта білім беретін мектебі мектепке дейінгі шағын орталығымен» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа Аралтобе с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-20",
  "name": "Б. Бейсекбаев атындағы мектеп-гимназия",
  "kz": "«Б.Бейсекбаев атындағы мектеп-гимназиясы мектепке дейінгі шағын орталығымен» МКМ",
  "ru": "КГУ «Школа-гимназия имени Б.Бейсекбаева с дошкольным мини-центром»",
  "alias": ""
 },
 {
  "id": "bb-21",
  "name": "№1 Жамбыл атындағы мектеп",
  "kz": "«№1 Жамбыл атындағы жалпы орта білім беретін мектебі» коммуналдық мемлекеттік мекемесі",
  "ru": "КГУ «Общеобразовательная средняя школа №1 имени Жамбыла»",
  "alias": ""
 },
 {
  "id": "bb-22",
  "name": "Бірлік мектебі",
  "kz": "«Бірлік жалпы орта білім беретін мектебі» КММ",
  "ru": "КГУ «Общеобразовательная средняя школа Бирлик»",
  "alias": ""
 }
];

// The same directory is used in both editions and in the SQL seed.
const schoolKey=s=>String(s||'').toLowerCase().normalize('NFKC').replace(/[^а-яёәөіүұқңғһa-z0-9]/gu,'');
function schoolInfo(s){
 let match=DISTRICT_SCHOOLS.find(d=>d.id===(s.directory_code||s.id))||
 DISTRICT_SCHOOLS.find(d=>[d.name,d.kz,d.ru].some(v=>schoolKey(v)===schoolKey(s.name)));
 return {...match,...s,kz:s.name_kz||match?.kz||s.name,ru:s.name_ru||match?.ru||'',alias:match?.alias||''}
}
function includeDistrictSchools(existing){
 let merged=[],used=new Set();
 for(let d of DISTRICT_SCHOOLS){
  let found=existing.find(s=>!used.has(s.id)&&(s.id===d.id||[d.name,d.kz,d.ru].some(v=>schoolKey(v)===schoolKey(s.name))));
  if(found)used.add(found.id);
  merged.push({id:found?.id||d.id,name:d.name,directory_code:d.id})
 }
 return merged.concat(existing.filter(s=>!used.has(s.id)))
}
function schoolName(id){
 let s=db.schools.find(x=>x.id===id);return s?.name||''
}
function availableSchools(){
 if(remote&&!sheetMode&&(!onlineUser||!['teacher','admin'].includes(me.role)))return DISTRICT_SCHOOLS.map(schoolInfo);
 return db.schools.map(schoolInfo)
}
function schoolMatches(s,query){
 let line=[s.name,s.kz,s.ru,s.alias].map(schoolKey).join(' ');
 return String(query).replaceAll('№',' ').trim().split(/\s+/).every(word=>line.includes(schoolKey(word)))
}
function schoolChoice(labels,value='',all=false){
 let head=all?'Аудан бойынша':'Мектепті таңдаңыз';
 return `<option value="">${head}</option>`+labels.map(s=>`<option value="${esc(s.id)}" ${value===s.id?'selected':''}>${esc(s.name)}</option>`).join('')
}
function schoolChooser(value='',all=false,visible=true){
 let data=availableSchools(),picked=data.find(v=>v.id===value);
 return `<div class="schoolPicker" ${visible?'':'hidden'} data-filter="${all?'1':'0'}">
 <label>Мектепті іздеу<input type="search" placeholder="Ақкөл немесе Аккольская" autocomplete="off" oninput="filterChoices(this)" ${visible?'':'disabled'}></label>
 <label>Мектеп · табылды <span class="schoolCount">${data.length}</span><select name="school" onchange="schoolChange(this)" ${all?'':'required'} ${visible?'':'disabled'}>${schoolChoice(data,value,all)}</select></label>
 <small class="chosenSchool" aria-live="polite">${picked?schoolBoth(picked):'Қазақша немесе орысша атауы бойынша іздеңіз.'}</small>
 </div>`
}
function schoolBoth(s){return esc(s.kz)+(s.ru?'<br><span lang="ru">'+esc(s.ru)+'</span>':'')}
function schoolRole(el){
 let box=el.form.querySelector('.schoolPicker'),hide=!['teacher','pending'].includes(el.value);
 box.hidden=hide;box.querySelectorAll('input,select').forEach(n=>n.disabled=hide)
}
function filterChoices(input){
 let box=input.closest('.schoolPicker'),all=box.dataset.filter==='1',select=box.querySelector('select');
 let options=availableSchools().filter(s=>schoolMatches(s,input.value));
 let keep=options.some(s=>s.id===select.value)?select.value:'';
 select.innerHTML=schoolChoice(options,keep,all);box.querySelector('.schoolCount').textContent=options.length;
 let note=box.querySelector('.chosenSchool');
 let selected=options.find(s=>s.id===keep);
 note.innerHTML=!options.length?'Мектеп табылмады. Атаудың бір бөлігін енгізіңіз.':selected?schoolBoth(selected):'Табылған мекемені тізімнен таңдаңыз.';
 if(!all&&input.value.trim()&&options.length===1){select.value=options[0].id;note.innerHTML=schoolBoth(options[0])}
 if(all&&filterSchool&&!keep)note.textContent='Есепті өзгерту үшін мектепті таңдаңыз немесе аудандық тізімге оралыңыз.'
}
function schoolChange(el){
 let box=el.closest('.schoolPicker'),school=availableSchools().find(s=>s.id===el.value);
 if(box.dataset.filter==='1'){filterSchool=el.value;render();return}
 box.querySelector('.chosenSchool').innerHTML=school?schoolBoth(school):'Мектепті таңдаңыз.'
}
function directoryCards(query=''){
 let schools=availableSchools(),list=schools.filter(s=>schoolMatches(s,query));
 return group(tag('Табылды · '+list.length+' / '+schools.length)+(query?btn('Іздеуді тазарту','clearSchoolSearch()','x','text'):''),'spread')+sp+
 (list.length?group(list.map(s=>`<article class="panel schoolEntry"><div class="row nowrap"><span class="pill">${String(schools.indexOf(s)+1).padStart(2,'0')}</span><h3>${esc(s.name)}</h3></div>${sp}<p>${schoolBoth(s)}</p>
 ${me.role==='admin'?btn('Есепті көру '+icon('arrow-right'),"selectSchoolReport("+schools.indexOf(s)+")",'','text'):me.role==='teacher'&&(!sheetMode||me.school_id===s.id)?btn('Сынып ашу','newClass('+schools.indexOf(s)+')','plus','text'):''}</article>`).join(''),'two'):panel('Сәйкес мекеме табылмады. Басқа сөзбен іздеп көріңіз.'))
}
function selectSchoolReport(i){filterSchool=availableSchools()[i].id;goTo('admin')}
function clearSchoolSearch(){$('#schoolLookup').value='';$('#schoolList').innerHTML=directoryCards();$('#schoolLookup').focus()}
function directory(){
 return head('Аудан мектептері','Балқаш ауданы · Мектепті атауы немесе нөмірі бойынша табыңыз.')+
 panel(`<label>Мектеп атауы<input id="schoolLookup" type="search" placeholder="Қазақша немесе орысша іздеңіз" oninput="document.getElementById('schoolList').innerHTML=directoryCards(this.value)"></label>`)+sp+
 `<div id="schoolList">${directoryCards()}</div>`
}
