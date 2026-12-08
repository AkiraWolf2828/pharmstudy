'use strict';
// The main app supplies the approved department classification and the existing
// answer matcher. This module owns only the separate Final 3 dictation.
window.createPharmFinal3 = function ({classification, shell, currentScreen, navigate, renderMenu, phrase, shuffle, esc, grade}) {
 const key='pharm_control_final3_v1';
 const clean=s=>s.replace(/^(?:[IVX]+|\d+(?:\.\d+)*)\.?\s+(?=[А-Яа-яαβ])/u,'').replace(/\s+/gu,' ').trim();
 const first=classification.findIndex(([,names])=>names.some(n=>n.startsWith('Севофлуран (')));
 const last=classification.findIndex(([,names])=>names.some(n=>n.startsWith('Гинкго двулопастного листьев экстракт')));
 const chapters=[
  'СРЕДСТВА ДЛЯ АНЕСТЕЗИИ И СНОТВОРНЫЕ СРЕДСТВА',
  'АНАЛЬГЕТИЧЕСКИЕ И НЕСТЕРОИДНЫЕ ПРОТИВОВОСПАЛИТЕЛЬНЫЕ СРЕДСТВА',
  'ЛЕКАРСТВЕННЫЕ СРЕДСТВА, УГНЕТАЮЩИЕ ПСИХОМОТОРНУЮ АКТИВНОСТЬ И КОРРИГИРУЮЩИЕ НАРУШЕНИЯ ФУНКЦИЙ ЦНС',
  'СРЕДСТВА, АКТИВИРУЮЩИЕ И МОДУЛИРУЮЩИЕ ФУНКЦИИ ЦЕНТРАЛЬНОЙ НЕРВНОЙ СИСТЕМЫ',
 ];
 const secAliases=[
  'общая анестезия|общие анестетики|общие средства для анестезии|средства для наркоза|наркозные средства',
  'местная анестезия|местные анестетики',
  'снотворные',
  'опиоидные анальгетики|опиоиды|антагонисты опиоидных рецепторов',
  'неопиоидные анальгетики',
  'НПВС|нестероидные противовоспалительные препараты',
  'антипсихотики|нейролептики|антипсихотические средства',
  'анксиолитики|транквилизаторы',
  'седативные',
  'противопаркинсонические|антипаркинсонические средства',
  'противоэпилептические|антиэпилептические средства|противосудорожные средства',
  'нормотимики|стабилизаторы настроения',
  '',
  '',
  'адаптогены|общетонизирующие средства',
  'ноотропы|ноотропные средства|церебропротекторы|церебропротективные средства'
 ];
 const leafAliases={
  'Жидкие летучие галогенсодержащие общие анестетики':'летучие галогенсодержащие анестетики|жидкие летучие анестетики|галогенсодержащие анестетики|летучие галогенсодержащие|жидкие летучие галогенсодержащие',
  'Газообразные общие анестетики':'газообразные анестетики|газообразные',
  'Средства для вводной анестезии короткого действия':'короткого действия|вводные анестетики короткого действия|короткодействующие|анестетики короткого действия|вводная анестезия короткого действия',
  'Средства средней продолжительности действия':'средней продолжительности действия|средней длительности действия|анестетики средней продолжительности действия|средней продолжительности',
  'Средства длительного действия':'длительного действия|длительнодействующие|анестетики длительного действия',
  'Селективные α2-адреномиметики':'α2 адреномиметики|α2 ам|селективные α2 ам|агонисты α2 адренорецепторов|селективный альфа-2 адреномиметик',
  'Средства для поверхностной анестезии':'поверхностная анестезия|для поверхностной анестезии|терминальная анестезия',
  'Средства для инфильтрационной анестезии':'инфильтрационная анестезия|для инфильтрационной анестезии',
  'Средства для проводниковой анестезии':'проводниковая анестезия|для проводниковой анестезии',
  'Средства для длительной регионарной, спинальной и эпидуральной анестезии':'длительная регионарная анестезия|для длительной регионарной анестезии|спинальная анестезия|эпидуральная анестезия|спинальная и эпидуральная анестезия',
  'Бензодиазепиновые снотворные средства':'бензодиазепиновые снотворные|бензодиазепины',
  'Производные барбитуровой кислоты':'барбитураты',
  'Средства мелатонинового ряда':'мелатониновый ряд',
  'Блокаторы H1-гистаминовых рецепторов с седативным действием':'седативные h1 блокаторы|h1 гистаминоблокаторы|блокаторы h1 гистаминовых рецепторов',
  'Полные агонисты опиоидных рецепторов':'полные опиоидные агонисты|полные агонисты',
  'Частичные агонисты μ-опиоидных рецепторов':'частичные агонисты опиоидных рецепторов|частичные агонисты мю опиоидных рецепторов',
  'Опиоидные анальгетики со смешанным механизмом действия':'смешанный механизм действия|опиоидные анальгетики смешанного действия',
  'Антагонисты опиоидных рецепторов':'опиоидные антагонисты|антагонисты',
  'Антипсихотические средства второго поколения (атипичные)':'атипичные антипсихотики|атипичные нейролептики',
  'Бензодиазепиновые анксиолитики':'бензодиазепины|бензодиазепиновые транквилизаторы',
  'Агонисты серотониновых 5-HT1A-рецепторов':'агонисты 5 ht1a рецепторов|агонисты 5ht1a рецепторов',
  'H1-гистаминоблокаторы с анксиолитическим действием':'h1 гистаминоблокаторы|h1 блокаторы',
  'Бромиды и бромсодержащие седативные средства':'бромиды|бромсодержащие седативные средства',
  'Препараты леводопы':'леводопа с ингибитором дофа декарбоксилазы',
  'Агонисты дофаминовых рецепторов':'агонисты дофаминорецепторов|агонисты дофамина',
  'Ингибиторы МАО-В':'ингибиторы мао б|ингибитор мао б',
  'Центральные М-ХБ':'центральные м холиноблокаторы|центральные мхб',
  'Блокаторы потенциалзависимых натриевых каналов':'блокаторы натриевых каналов',
  'Блокаторы кальциевых каналов Т-типа':'блокаторы т кальциевых каналов|блокаторы кальциевых каналов типа т',
  'Лиганды α2δ-субъединицы потенциалзависимых кальциевых каналов':'лиганды α2δ субъединицы|лиганды α2 дельта субъединицы кальциевых каналов',
  'Средства, связывающиеся с белком синаптических везикул SV2A':'лиганды sv2a|средства связывающиеся с sv2a',
  'Средства для купирования эпилептического статуса':'купирование эпилептического статуса|для купирования эпилептического статуса',
  'Противоэпилептические средства с нормотимическим действием':'противоэпилептические нормотимики|антиконвульсанты с нормотимическим действием',
  'Селективные ингибиторы обратного захвата серотонина':'СИОЗС',
  'Селективные ингибиторы обратного захвата серотонина и норадреналина':'СИОЗСН',
  'Обратимые селективные ингибиторы МАО-А':'обратимые ингибиторы мао а|селективные обратимые ингибиторы мао а',
  'Производные метилксантинов':'метилксантины',
  'Адаптогены растительного происхождения':'растительные адаптогены|растительного происхождения',
  'Адаптогены животного происхождения':'животные адаптогены|животного происхождения',
  'Ноотропные средства рацетамового ряда':'рацетамы|ноотропы рацетамового ряда',
  'Средства, влияющие на мозговое кровообращение и микроциркуляцию':'средства улучшающие мозговое кровообращение и микроциркуляцию|влияющие на мозговое кровообращение и микроциркуляцию',
 };
 const secMap=new Map(), pool=new Map();
 const subParts=s=>[s,...[...s.matchAll(/\(([^()]+)\)/g)].map(m=>m[1]),s.replace(/ *\([^()]+\)/g,'')];
 if(first>=0&&last>=first)for(const [raw,drugs] of classification.slice(first,last+1)){
  const [ch,section,...rest]=raw.map(clean), chapter=chapters.indexOf(ch);
  if(chapter<0)continue;
  // The PDF wraps the separate amantadine heading; the reference import
  // attached it to the previous COMT line. Keep only the actual heading here.
  const path=rest.some(x=>x.includes('NMDA-рецепторов'))?
   ['Средства, уменьшающие глутаматергическую гиперактивность (антагонисты NMDA-рецепторов)']:rest;
  const leaf=path.at(-1),parent=path.length>1?path.at(-2):'';
  if(!secMap.has(section))secMap.set(section,secMap.size);
  const scopeAliases=(secAliases[secMap.get(section)]||'').split('|').filter(Boolean);
  if(leaf==='Антагонисты опиоидных рецепторов')scopeAliases.push('антагонисты опиоидных рецепторов');
  const scope=subParts(section).concat(scopeAliases,parent&&chapter===0&&section==='СРЕДСТВА ДЛЯ ОБЩЕЙ АНЕСТЕЗИИ'?
   [parent,...(parent.startsWith('Ингаляционные')?['ингаляционные анестетики','ингаляционные']:parent.startsWith('Неингаляционные')?['неингаляционные анестетики','неингаляционные']:['седация и премедикация','для седации и премедикации'])]:[]);
  if(leaf!=='Антагонисты опиоидных рецепторов'){
   const at=scope.indexOf('антагонисты опиоидных рецепторов');if(at>=0)scope.splice(at,1);
  }
  const groups=subParts(leaf).concat((leafAliases[leaf]||'').split('|').filter(Boolean),
   leaf.startsWith('Средства для ')?['для '+leaf.slice(13)]:[],
   parent?[parent+' '+leaf]:[]);
  if(leaf==='Оксикамы')groups.push('преимущественно селективные ингибиторы цог 2');
  const row={chapter,section,path:[section,...path],scope,groups};
  for(const name of drugs){
   const drug=name.replace(/\s*\([^()]+\)\s*$/u,'').trim();
   if(!pool.has(drug))pool.set(drug,[]);
   pool.get(drug).push(row);
  }
 }
 const ready=secMap.size===16&&pool.size>=150;
 const good=(drug,[a,b]=[])=>!!pool.get(drug)?.some(({scope,groups})=>
  (scope.some(x=>phrase(a,x))&&groups.some(x=>phrase(b,x)))||
  (scope.some(x=>phrase(b,x))&&groups.some(x=>phrase(a,x))));
 function draw(previous=[]){
  const used=new Set(previous);
  return shuffle(chapters.flatMap((_,i)=>{
   const bySection=new Map();
   for(const [drug,rows] of pool)if(!used.has(drug)){
    for(const row of rows.filter(r=>r.chapter===i)){
     if(!bySection.has(row.section))bySection.set(row.section,new Set());
     bySection.get(row.section).add(drug);
    }
   }
   const picks=[];
   while(picks.length<5){
    const count=picks.length;
    for(const group of shuffle([...bySection.values()])){
     const drug=shuffle([...group]).find(n=>!used.has(n));
     if(drug){picks.push(drug);used.add(drug);}
     if(picks.length===5)break;
    }
    if(count===picks.length)throw Error('Недостаточно препаратов по теме');
   }
   return picks;
  }));
 }
 let draft, pending=false,canSave=true;
 function read(){
  if(draft!==undefined)return draft;
  try{
   const a=JSON.parse(localStorage.getItem(key)||'null');
   if(a?.v===1&&['А','Б'].includes(a.variant)&&typeof a.done==='boolean'&&
    Array.isArray(a.items)&&a.items.length===20&&new Set(a.items).size===20&&a.items.every(n=>pool.has(n))&&
    Array.isArray(a.answers)&&a.answers.length===20&&a.answers.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(s=>typeof s==='string'&&s.length<=160)))return draft=a;
  }catch{canSave=false;}
  return draft=null;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(draft));canSave=true;}catch{canSave=false;}}
 const btn=(act,label,sub=false)=>'<button type="button" class="control-action-btn'+(sub?' control-secondary-btn':'')+'" data-final3="'+act+'">'+label+'</button>';
 function card(){
  if(!ready)return '';
  const a=read();
  return '<button class="control-final-card" type="button" data-final3="open"><span class="control-final-card-icon" aria-hidden="true">③</span><span class="control-final-card-copy"><strong>Итог 3</strong><small>Диктант: от севофлурана до гинкго билоба'+(a&&!a.done?' · черновик сохранён':'')+'</small></span><span class="control-final-card-arrow" aria-hidden="true">→</span></button>';
 }
 function submitRow(a){
  const filled=a.answers.filter(pair=>pair.every(v=>v.trim())).length;
  return pending?'<p class="ex-note" role="status">Заполнены оба поля у '+filled+' из 20. После сдачи ответы менять нельзя. Пустые и неполные ответы не засчитываются.</p><div class="control-classification-actions">'+btn('confirm','Да, сдать диктант')+btn('edit','Продолжить редактирование',true)+'</div>':
   '<div class="control-classification-actions">'+btn('submit','Сдать диктант и получить оценку')+btn('back','Выйти с сохранением черновика',true)+'</div>';
 }
 function results(a){
  const checks=a.items.map((n,i)=>good(n,a.answers[i])),score=checks.filter(Boolean).length;
  return '<h3 tabindex="-1" id="final3-result">Оценка: '+grade(score)+'</h3><p>Диктант: <b>'+score+' / 20</b></p><p>20 → 5; 15–19 → 4; 12–14 → 3; 0–11 → 2.</p><details class="ex-result" open><summary>Разбор ответов</summary><ol class="ex-review">'+a.items.map((n,i)=>
   '<li><b>'+esc(n)+'</b> '+(checks[i]?'<span class="ex-ok">Зачтено</span>':'<span class="ex-miss">Не зачтено</span>')+
   '<br>Твой ответ: '+esc(a.answers[i].filter(Boolean).join(' → ')||'—')+
   '<br>Эталон: '+pool.get(n).map(r=>esc(r.path.join(' → '))).join('<br>или: ')+'</li>').join('')+
   '</ol></details><div class="control-classification-actions">'+btn('again','Начать новую попытку')+'</div>';
 }
 function render(focus='',scroll=false){
  const a=read();
  const top='<button type="button" class="control-back-btn" data-final3="back">← Все итоговые занятия</button>';
  const hero='<section class="control-hero ex-hero"><div class="control-kicker">ПРОБНАЯ КОНТРОЛЬНАЯ</div><h2 tabindex="-1" id="final3-heading">Итог 3</h2><p>Кафедральная классификация: от севофлурана до экстракта листьев гинкго двулопастного включительно.</p></section>';
  const form=!a?'<h3>Диктант на 20 препаратов</h3><p>Пять препаратов из каждого блока: анестезия и снотворные; анальгетики и НПВС; средства, угнетающие психомоторную активность и корректирующие функции ЦНС; средства, активирующие и модулирующие функции ЦНС.</p><p>Пока доступен только диктант. Черновик сохраняется на этом устройстве.</p><div class="control-classification-actions">'+btn('a','Начать вариант А')+btn('b','Начать вариант Б',true)+'</div>':
   a.done?results(a):'<div class="control-kicker">ВАРИАНТ '+a.variant+'</div><h3 tabindex="-1" id="final3-form">Классификация препаратов</h3><p>Впиши раздел и точную группу или подгруппу, как в «Итоге 2». Можно поменять местами два поля. Если у препарата несколько мест в списке, зачтётся любой верный путь из этого диапазона.</p><div class="control-answer-list">'+
   a.items.map((n,i)=>'<article class="control-answer-row"><div class="control-answer-drug">'+(i+1)+'. '+esc(n)+'</div>'+['Раздел','Группа / подгруппа'].map((label,j)=>'<label class="ex-field"><span>'+label+'</span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="160" data-final3-input="'+i+':'+j+'" value="'+esc(a.answers[i][j])+'"></label>').join('')+'</article>').join('')+'</div><div id="final3-submit">'+submitRow(a)+'</div>';
  shell.innerHTML='<div class="control-page ex-page">'+top+hero+'<section class="control-classification ex-body">'+form+'<p class="ex-error" id="final3-save" role="status">'+(canSave?'':'Браузер не сохраняет черновик на этом устройстве.')+'</p></section></div>';
  if(focus){const el=shell.querySelector(focus);el?.focus({preventScroll:true});if(scroll)el?.scrollIntoView({block:'start'});}
 }
 function open(){
  if(!ready)return;
  if(currentScreen()!=='control')navigate();
  pending=false;render('#final3-heading',true);
 }
 function start(v){
  const previous=read()?.items||[];
  draft={v:1,variant:v,items:draw(previous),answers:Array.from({length:20},()=>['','']),done:false};
  pending=false;save();render('#final3-form',true);
 }
 shell.addEventListener('input',e=>{
  if(currentScreen()!=='control'||!e.target.dataset.final3Input||!read()||draft.done)return;
  const [i,j]=e.target.dataset.final3Input.split(':').map(Number);
  draft.answers[i][j]=e.target.value.slice(0,160);
  if(pending){pending=false;shell.querySelector('#final3-submit').innerHTML=submitRow(draft);}
  save();shell.querySelector('#final3-save').textContent=canSave?'':'Браузер не сохраняет черновик на этом устройстве.';
 });
 shell.addEventListener('click',e=>{
  const action=e.target.closest('[data-final3]')?.dataset.final3;
  if(!action||!ready||currentScreen()!=='control')return;
  const a=read();
  if(action==='open')open();
  else if(action==='back'){pending=false;renderMenu();shell.querySelector('[data-final3="open"]')?.focus();}
  else if(!a&&['a','b'].includes(action))start(action==='a'?'А':'Б');
  else if(a?.done&&action==='again')start(a.variant==='А'?'Б':'А');
  else if(a&&!a.done){
   if(action==='confirm'&&pending){a.done=true;pending=false;save();render('#final3-result',true);return;}
   if(action!=='submit'&&action!=='edit')return;
   pending=action==='submit';shell.querySelector('#final3-submit').innerHTML=submitRow(a);
   shell.querySelector('[data-final3="'+(pending?'confirm':'submit')+'"]').focus({preventScroll:true});
  }
 });
 return Object.freeze({card,open});
};
