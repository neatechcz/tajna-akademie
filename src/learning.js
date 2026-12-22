import {subjects} from './progress.js'

export const independent=a=>!a.unfinished&&!a.hint&&!a.wrong.length
export const percent=(right,total)=>total?Math.round(right*100/total)+' %':'–'
export function sinceDay(days,now=Date.now()){
  const d=new Date(now)
  d.setDate(d.getDate()-days+1)
  return d.setHours(0,0,0,0)
}

const advice={
  'Násobilka':'Rozložte příklad na stejné skupiny. Nejdřív sečtěte skupiny, potom řekněte součin.',
  'Dělení':'Rozdělte předměty do stejně velkých skupin. Výsledek společně ověřte násobením.',
  'Číselné řady':'Zakryjte poslední číslo. Nechte dítě říct, o kolik se mění dvě sousední čísla.',
  'Dopočítávání':'Nechte dítě ukázat na číselné ose vzdálenost mezi známými čísly.',
  'Sčítání':'Začněte větším číslem a druhé přičítejte po částech. Zkuste nejdřív doplnit desítku.',
  'Odčítání':'Zkuste odečítat na číselné ose po menších krocích. Výsledek ověřte sčítáním.',
  'Slovní úlohy':'Nakreslete si mince před nákupem. Škrtněte utracené a až pak přidejte nalezené.',
  'Porovnávání čísel':'Seřaďte čísla na kartičkách. Pak střídejte hledání nejmenšího a největšího.',
  'První písmeno':'Řekněte název obrázku pomalu a zkuste poznat první hlásku.',
  'Čtení slov':'Přečtěte slovo po slabikách, spojte je a najděte správný obrázek.',
  'Skládání slabik':'Vytleskejte slabiky. Střídavě zakrývejte první a poslední část slova.',
  'Krátké věty':'Najděte ve větě nejdřív jméno a potom to, co postava dělá.',
  'Sledování děje':'Přehrajte si příběh s předmětem v ruce. Kdo ho držel na začátku a kdo na konci?',
  'Časová posloupnost':'Napište jména na papírky a seřaďte je podle toho, kdo přišel dřív.',
  'Hledání údajů':'Vyhledejte v textu jméno z otázky. Přečtěte spolu větu, ve které je odpověď.',
  'Význam slov ve větě':'Nahraďte zájmeno konkrétní věcí a znovu přečtěte obě věty.',
  'Porozumění příběhu':'Po každé větě nechte dítě převyprávět, co se stalo. Odpověď pak ukažte v textu.',
  'Doplňování písmen':'Ukažte slovo, zakryjte jedno písmeno a zkuste ho doplnit bez obrázku.',
  'Psaná angličtina':'Pojmenujte obrázek a pak zkuste slovo poskládat z písmen.',
  'Pořadí v angličtině':'Položte vedle sebe dva obrázky. Po poslechu je nechte seřadit podle slov first a then.',
  'Slovo a obrázek':'Ukažte napsané slovo a nechte dítě vybrat obrázek. Potom role obraťte.',
  'Význam slovíček':'Střídejte český a anglický název a nechte dítě ukázat správný obrázek.',
  'Pokyny v angličtině':'Dejte vedle sebe tři obrázky a zkuste krátké pokyny začínající slovem Find.',
  'Poslech slovíček':'Pusťte dvě podobná slovíčka a nechte dítě ukázat na obrázek. Potom pořadí obraťte.'
}
export const tipFor=skill=>Object.hasOwn(advice,skill)?advice[skill]:'Zkuste další příklad společně a pak jeden samostatně.'

function wordsFor(entries,skill){
  const words=new Map()
  for(const a of entries){
    if(!a.word)continue
    if(!words.has(a.word))words.set(a.word,[])
    words.get(a.word).push(a)
  }
  const targets=[]
  for(const [word,all] of words){
    const hits=all.filter(a=>a.skill===skill&&!independent(a))
    if(!hits.length||all.slice(0,2).every(independent))continue
    targets.push({word,weight:hits.length+hits.filter(a=>a.wrong.length).length})
  }
  return targets.sort((a,b)=>b.weight-a.weight).map(t=>t.word)
}

// Rank repeated errors ahead of isolated attempts. Two or three recent
// independent answers reduce or retire earlier difficulties in the same skill.
export function learningReport(k,now=Date.now()){
  const cutoff=sinceDay(30,now)
  const entries=(k.answers||[]).filter(a=>a.at>=cutoff&&!a.unfinished)
  const bySkill=new Map()
  for(const a of entries){
    if(!bySkill.has(a.skill))bySkill.set(a.skill,[])
    const list=bySkill.get(a.skill)
    if(list.length<12)list.push(a)
  }
  const rows=[]
  for(const [skill,list] of bySkill){
    const {subject}=list[0],total=list.length
    const right=list.filter(independent).length
    const errors=list.filter(a=>a.wrong.length).length
    const hints=list.filter(a=>a.hint).length
    const helped=total-right
    const streak=list.findIndex(a=>!independent(a))
    const recent=streak>=0&&streak<3
    const repeated=recent&&streak<2&&helped>=2&&helped/total>=.25
    const words=subject==='en'?wordsFor(entries,skill):[]
    const trend=total>=6?list.slice(0,3).filter(independent).length-list.slice(3,6).filter(independent).length:null
    const example=list.find(a=>a.wrong.length)||list.find(a=>a.hint)
    const score=recent?((repeated?100:0)+10*(helped+errors)/(total+2)+errors*2+helped)/(1+streak*.4):0
    rows.push({subject,skill,total,right,errors,hints,words,trend,example,score,repeated,streak})
  }
  // The original save contains lifetime aggregates. Never infer a wrong choice
  // or a hint from a past "with help" count.
  for(const [skill,v] of Object.entries(k.skills)){
    if(bySkill.has(skill)||!subjects.includes(v.subject)||!v.total)continue
    const helped=v.total-v.right
    const words=v.subject==='en'?Object.keys(k.words).filter(w=>k.words[w].right<k.words[w].total&&k.words[w].streak<2):[]
    rows.push({skill,...v,legacy:true,words,score:helped>=2&&v.right/v.total<.75?helped/v.total:0})
  }
  const targets=rows.filter(r=>r.score>0).sort((a,b)=>b.score-a.score)
  const strengths=rows.filter(r=>r.total>=3&&!r.score&&
    (r.right/r.total>=.8||r.streak>=3)).sort((a,b)=>Number(!!a.legacy)-Number(!!b.legacy)||b.right-a.right)
  return {targets,strength:strengths[0],entries,rows}
}
