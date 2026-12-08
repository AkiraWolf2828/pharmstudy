/* Display-only: preserve original study wording, classify only when clear. */
const FALL_LAYOUT_LABELS=[
 ['mechanism','Механизм действия'],
 ['use','Применение'],
 ['limits','Противопоказания'],
 ['reactions','Побочные эффекты'],
];
const FALL_LAYOUT_RULES={
 mechanism: /^(?:механизм\b|механизм |мишен|участок действия|класс (?:I|V)\b|основн(?:ой эффект|ые эффекты)|от насоса|два звена|две мишени|два механизма|сосудистый компонент|осмотический механизм|сенситизация|ингибирование|сосуды и сердце|что общего у нитратов|почему уменьшается ишемия|учебный механизм)/iu,
 use: /^(?:применение|показани|учебная роль|для чего)/iu,
 limits: /^(?:противопоказани|ограничени(?:я|е) (?:по|к применению)|риск сочетаний|отдельное ограничение в кафедральном фос)/iu,
 reactions: /^(?:нежелательные (?:эффекты|реакции)|побочные (?:эффекты|реакции)|риск(?:и| группы)?$|риски группы|главный риск|ключевой риск|почему возникают побочные эффекты|откуда побочные эффекты|признаки интоксикации)/iu,
};
function fallCardSentences(value){
 // Keep decimals, initials and common Russian abbreviations together.
 return value.trim().split(/(?<=[.!?])\s+(?=[А-ЯЁA-Zβµα₁₂\d])/u).reduce((out,part)=>{
   if(out.length&&/(?:^|[\s(])(?:[A-ZА-ЯЁ]|стр|гл|им|напр|рис|см|млрд|проф|ок|др|руб|мин|пр|ст|мл|мг|мкг|г|п|ч|т|д|е)\.$/iu.test(out.at(-1)))out[out.length-1]+=' '+part;
   else out.push(part);
   return out;
 },[]).filter(Boolean);
}
function fallCardBucket(s,label){
 const t=s.toLocaleLowerCase('ru').replace(/ё/g,'е');
 const l=label.toLocaleLowerCase('ru');
 // A source limitation is not a contraindication or a claim about a medicine.
 if(/^(?:предел материала|граница материала|граница вывода|как читать|что подтверждено классификацией)/u.test(l)||
 /(?:в проверенных (?:источниках|материалах)|не (?:раскрыты|раскрыто|подтверждены|подтверждено|найдено)|не перенесены|не переносится автоматически|не следует переносить|не переносите|не доказывает|из названия группы нельзя|не означает одинаков|не означает, что любая форма|не расширены за пределы темы|подробный современный перечень|отдельные показания и особенности|нельзя (?:выводить|делать вывод)|не автоматически|схемы.*не (?:вывод|приведен)|взаимозаменяем|из этого не следует)/u.test(t)) return 'extra';
 const limits=/(?:противопоказ|требу(?:ет|ется|ют) осторожност|осторожност[ьи] (?:при|необходима)|ограничени[яе] (?:включают|по |к применению|зависят)|не (?:предназначен|применя(?:ют|ется)|использу(?:ют|ется)) для|запрещенн.{0,8} сочетани|избега(?:ть|ют) сочетани|риск сочетани)/u.test(t);
 const reactions=/(?:нежелательн.{0,8} (?:эффект|реакци|явлен)|побочн.{0,6} (?:эффект|реакци|явлен)|(?:^|[;:—]\s*| )возмож(?:ны|на|но|ен)\s+(?!(?:примен|использ|назнач))|риск(?:а|и|ов)? (?:бронхоспазм|гип|гепато|поражен|развити|кровотеч|удлин|аритми|синдром|зависимост)|может вызва(?:ть|т)|токсичност[ьи]|интоксикаци|возможн(?:ых|ые) реакци|(?:не исключает|риск) гипотензи)/u.test(t);
 const use=/(?:(?<![а-я])показани[еяй]|(?:применя|использу)(?:ется|ются|ют) (?:при|для|в составе|как)|назнача(?:ют|ется) (?:при|для)|предназначен[аы]? для|препарат выбора при|поддерживающ.{0,7} лечени|(?:в классификации|в лекции|в методичке) (?:указан[аы]?|описан[аы]?) при|для (?:купировани[яе]|профилактики приступ[а-я]*|лечения)) /u.test(t+' ')||/(?:\sпри (?:укачивании|брадикардии).*разбира|учебный пример.{0,80}(?:рвота|тахикардия))/u.test(t);
 const categories=[limits&&'limits',reactions&&'reactions',use&&'use'].filter(Boolean);
 const negatedUse=/(?:не (?:примен|предназнач|замен|устраня|явля)|не путать)/u.test(t);
 if(/^не заменяет/u.test(t))return 'extra';
 if(limits&&(!reactions&&(negatedUse||!use)||/^противопоказания/u.test(t)))return 'limits';
 if(categories.length===1)return categories[0];
 if(categories.length>1)return 'extra'; // keep mixed safety context intact
 for(const [key,re] of Object.entries(FALL_LAYOUT_RULES))if(re.test(l)&&l!=='механизм и учебный контекст')return key;
 if(/(?:блок(?:ад|иру)|стимулиру|активиру|ингибиру|тормоз|подавля|усилива|снижа|угнета|расширя|нейтрализ|уменьша|разруш|связыва|расщепля|реабсорб|деполяриз|реполяриз|кислотной секреции: препятствует|повышение синтеза|увеличение секреции|рефрактерн|проводимост|действу(?:ет|ют)|расслабля)/u.test(t) &&
 !/(?:не (?:блок|стимул|устраня|означа).{0,70}|эффективность применения|лечение|схем|пример)/u.test(t))return 'mechanism';
 return 'extra';
}
function fallCardLayoutData(card){
 const groups={mechanism:[],use:[],limits:[],reactions:[],extra:[]};
 const seen=new Set();
 const read=(raw,label='',legacy=false)=>{
   const parts=fallCardSentences(raw||'');
   for(const s of parts){
     const key=s.replace(/\s+/gu,' ').trim();
     if(!key||seen.has(key))continue;
     seen.add(key);
     const bucket=fallCardBucket(s,label);
     const rows=groups[bucket], prev=rows.at(-1);
     if(prev&&prev.label===label&&prev.legacy===legacy&&prev.last===seen.size-1){prev.text+=' '+s;prev.last=seen.size;}
     else rows.push({label,text:s,legacy,last:seen.size});
   }
 };
 read(card.details,'',true);
 for(const [label,body] of card.studyNotes||[])read(body,label);
 return groups;
}
function renderFallCardLayout(card){
 const chapter=(typeof FALL_ORAL_CHOL==='undefined'?[]:FALL_ORAL_CHOL).find(([heading])=>heading===card.classificationPath[0]);
 const curatedBlock=(typeof FALL_ORAL_BLOCK==='undefined'?[]:FALL_ORAL_BLOCK).find(([path,name])=>name===card.drugs[0]&&path.length===card.classificationPath.length&&path.every((part,i)=>part===card.classificationPath[i]));
 const curatedAdr=(typeof FALL_ORAL_ADR==='undefined'?[]:FALL_ORAL_ADR).find(([path,name])=>name===card.drugs[0]&&path.length===card.classificationPath.length&&path.every((part,i)=>part===card.classificationPath[i]));
 const curatedAdrenoblock=(typeof FALL_ORAL_ADRENOBLOCK==='undefined'?[]:FALL_ORAL_ADRENOBLOCK).find(([path,name])=>name===card.drugs[0]&&path.length===card.classificationPath.length&&path.every((part,i)=>part===card.classificationPath[i]));
 const curatedAnesthesia=(typeof FALL_ORAL_ANESTHESIA==='undefined'?[]:FALL_ORAL_ANESTHESIA).find(([path,name])=>name===card.drugs[0]&&path.length===card.classificationPath.length&&path.every((part,i)=>part===card.classificationPath[i]));
 const curatedAnalgesic=(typeof FALL_ORAL_ANALGESIC==='undefined'?[]:FALL_ORAL_ANALGESIC).find(([path,name])=>name===card.drugs[0]&&path.length===card.classificationPath.length&&path.every((part,i)=>part===card.classificationPath[i]));
 const curatedAntipsychotic=(typeof FALL_ORAL_ANTIPSYCHOTIC==='undefined'?[]:FALL_ORAL_ANTIPSYCHOTIC).find(([path,name])=>name===card.drugs[0]&&path.length===card.classificationPath.length&&path.every((part,i)=>part===card.classificationPath[i]));
 const curatedCns=(typeof FALL_ORAL_CNS==='undefined'?[]:FALL_ORAL_CNS).find(([path,name])=>name===card.drugs[0]&&path.length===card.classificationPath.length&&path.every((part,i)=>part===card.classificationPath[i]));
 const curatedCnsActive=(typeof FALL_ORAL_CNS_ACTIVE==='undefined'?[]:FALL_ORAL_CNS_ACTIVE).find(([path,name])=>name===card.drugs[0]&&path.length===card.classificationPath.length&&path.every((part,i)=>part===card.classificationPath[i]));
 const curated=curatedCnsActive?.[2]??curatedCns?.[2]??curatedAntipsychotic?.[2]??curatedAnalgesic?.[2]??curatedAnesthesia?.[2]??curatedAdrenoblock?.[2]??curatedAdr?.[2]??curatedBlock?.[2]??chapter?.[1][card.drugs[0].split(' (')[0].trim()];
 const groups=curated?{...Object.fromEntries(FALL_LAYOUT_LABELS.map(([key],i)=>[key,curated[i].map(text=>({text}))])),extra:[]}:fallCardLayoutData(card);
 const missing={
   mechanism:'Отдельный механизм в материалах карточки не описан.',
   use:'Отдельные сведения о применении в карточке не приведены.',
   limits:'В карточке нет отдельного перечня. Это не означает, что противопоказаний нет.',
   reactions:'В карточке нет отдельного перечня. Это не означает, что нежелательных реакций нет.',
 };
 const row=({label,text})=>`<p>${label?`<strong>${escapeHtml(label)}</strong> `:''}${escapeHtml(text)}</p>`;
 const note=!curated&&card.details&&card.section?`<p class="drug-study-scope">В обзоре группы могут быть описаны несколько препаратов. Уточнения для отдельных средств относятся только к названным препаратам.</p>`:'';
 return note+FALL_LAYOUT_LABELS.map(([key,title])=>`<section class="drug-study-block" data-study-part="${key}">
   <h3>${title}</h3>
   ${groups[key].length?groups[key].map(row).join(''):`<p class="drug-study-missing">${missing[key]}</p>`}
 </section>`).join('')+(groups.extra.length?`<details class="drug-study-block drug-study-extra" open><summary>Учебные уточнения</summary>${groups.extra.map(row).join('')}</details>`:'');
}
