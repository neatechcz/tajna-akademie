import { lessons, clues, beginnerWords, dispatches, followUps } from './content.js'

// A question can be reconstructed from its coordinates after an interrupted session.
function randomFor(seed) {
  let n = seed >>> 0
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}

function shuffled(items, random) {
  const arr = [...items]
  for (let i=arr.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1))
    ;[arr[i],arr[j]] = [arr[j],arr[i]]
  }
  return arr
}

function choicesFor(target, pool, count, random) {
  const correct = String(target)
  const others = [...new Set(pool.map(String))].filter(item=>item!==correct)
  const subset = shuffled(others,random).slice(0,count-1)
  const choices = shuffled([correct,...subset],random)
  return {choices, correct:choices.indexOf(correct)}
}

const find = w => 'Find the ' + w.en + '.'
const where = w => 'Where is the ' + w.en + '?'
const sequence = (one,two) => 'First, the ' + one.en + '. Then, the ' + two.en + '.'

export const audioLines = lessons.flatMap(({words}) =>
  words.flatMap((w,i) => [w.en, find(w), where(w), sequence(w,words[(i+1)%words.length])])
)

// Keep the original first shuffle, including in an unfinished mission. Shuffle each
// half independently in subsequent rounds: at least four other words intervene.
export function englishDeck(lesson,seed,round){
  const first=shuffled(lessons[lesson].words,randomFor(seed+317*lesson))
  if(!round)return first
  const half=Math.floor(first.length/2)
  const random=randomFor(seed+317*lesson+87211*round)
  return [...shuffled(first.slice(0,half),random),...shuffled(first.slice(half),random)]
}

const activities={
  1:{
    1:['listen','find','read','where','listen','find','read','where'],
    2:['listen','find','read','where','listen','find','pair','where'],
    3:['listen','pair','where','read','pair','find','read','pair']
  },
  3:{
    1:['read','meaning','find','spell','read','where','meaning','spell'],
    2:['spell','where','meaning','gap','find','meaning','pair','gap'],
    3:['gap','pair','meaning','spell','pair','gap','where','spell']
  }
}

// Pick a different word from the answer. A missing letter is found by reading
// the reference word, never by copying a completed version of the exercise.
const letterWords={
  a:'ant',b:'bus',c:'cup',d:'duck',e:'ear',f:'fan',g:'goat',h:'hand',i:'ink',
  j:'jam',k:'kite',l:'lamp',m:'milk',n:'nest',o:'owl',p:'pen',q:'queen',r:'red',
  s:'sock',t:'toy',u:'up',v:'van',w:'wind',x:'xylophone',y:'yes',z:'zoo'
}
const insideWords={
  a:'bag',b:'cabin',c:'ice',d:'ladder',e:'bed',f:'loft',g:'bagel',h:'white',i:'pig',
  j:'enjoy',k:'sky',l:'fly',m:'lemon',n:'ant',o:'fox',p:'spy',q:'equal',r:'arm',
  s:'ask',t:'stop',u:'bus',v:'oven',w:'owl',x:'fox',y:'gym',z:'puzzle'
}
function letterHint(q,hard){
  const letter=q.choices[q.correct]
  const word=hard?insideWords[letter]:letterWords[letter]
  const position=['first','second','third','fourth'][word.indexOf(letter)]
  return 'Find the '+position+' letter in “'+word+'”.'
}

// Rebuild hints for old saves too. The saved choices, voice, score and timer stay intact.
export function englishHelp(q,{grade=1,level=2}={},misses=0){
  const tier=level-1+Number(grade===3)
  const extra=misses>=2
  if(q.skill==='Doplňování písmen'){
    if(extra)return {hint:'Look at the start of “'+letterWords[q.choices[q.correct]]+'”. Which letter comes first?'}
    return {hint:letterHint(q,level===3)}
  }
  const riddle=clues[q.word][extra?Math.abs(tier-1):tier]
  if(q.skill==='Psaná angličtina'){
    const help=extra?'Count '+q.word.length+' letters.':'Listen again. Check the first and last sounds.'
    return {hint:riddle+' '+help}
  }
  if(q.skill==='Pořadí v angličtině'){
    const first=q.audio.startsWith('First, the '+q.word+'.')
    return {hint:(first?'Listen for the first one. ':'Listen for the second one. ')+riddle}
  }
  return {hint:riddle}
}

function english({lesson,grade,level,index,seed,reviewWord},random){
  const {words}=lessons[lesson]
  const round=Math.floor(index/words.length)
  const order=englishDeck(lesson,seed,round)
  const w=words.find(item=>item.en===reviewWord)??order[index%words.length]
  // Move each word to a new activity when it returns, even if the group is reshuffled.
  const slot=englishDeck(lesson,seed,0).indexOf(w)
  const mode=activities[grade][level][(slot+round)%8]
  const img=words.map(other=>other.emoji)
  const base={word:w.en,audio:w.en,explain:'„'+w.en+'“ znamená '+w.cs+'.'}
  const complete=task=>({...base,...task,...englishHelp({...base,...task},{grade,level})})
  const picture=()=>choicesFor(w.emoji,img,level+2,random)
  if(mode==='pair'){
    const pos=words.indexOf(w)
    // Never use the last target as the second object of a new pair. Otherwise
    // "first A, then B" can play twice with a different required answer.
    const previous=index%words.length?order[index%words.length-1]:
      round?englishDeck(lesson,seed,round-1).at(-1):null
    const first=previous===words[(pos+1)%words.length]?false:
      previous===words[(pos+words.length-1)%words.length]?true:(round+slot+seed)%2===0
    const a=first?w:words[(pos+words.length-1)%words.length]
    const b=first?words[(pos+1)%words.length]:w
    const extra=shuffled(img.filter(e=>e!==a.emoji&&e!==b.emoji),random).slice(0,level)
    const choices=shuffled([a.emoji,b.emoji,...extra],random)
    return complete({skill:'Pořadí v angličtině',audio:sequence(a,b),
      prompt:first?'Co uslyšíš jako první?':'Co uslyšíš jako druhé?',
      explain:'Nejdřív '+a.cs+', potom '+b.cs+'. '+base.explain,choices,correct:choices.indexOf(w.emoji)})
  }
  if(mode==='spell'){
    return complete({skill:'Psaná angličtina',prompt:'Jak se to napíše anglicky?',text:w.emoji,
      ...choicesFor(w.en,words.map(t=>t.en),level+2,random)})
  }
  if(mode==='gap'){
    const pos=level===3?1+Math.floor(random()*(w.en.length-1)):0
    const answer=w.en[pos]
    const pool='abcdefghijklmnopqrstuvwxyz'.split('')
    return complete({skill:'Doplňování písmen',prompt:'Které písmeno chybí?',
      text:w.emoji+'  '+w.en.slice(0,pos)+'_'+w.en.slice(pos+1),...choicesFor(answer,pool,level+2,random)})
  }
  if(mode==='meaning'){
    return complete({skill:'Význam slovíček',prompt:'Co to znamená česky?',text:w.en,
      ...choicesFor(w.cs,words.map(t=>t.cs),level+2,random)})
  }
  if(mode==='find'||mode==='where'){
    const ask=mode==='where'
    return complete({skill:'Pokyny v angličtině',audio:ask?where(w):find(w),
      prompt:ask?'Na co se ptá hlídka?':'Co máš najít?',...picture()})
  }
  if(mode==='read')return complete({skill:'Slovo a obrázek',text:w.en,prompt:'Který obrázek patří ke slovu?',...picture()})
  return complete({skill:'Poslech slovíček',prompt:'Vyber obrázek podle poslechu.',...picture()})
}

function counted(n,one,few,many) {
  return n+' '+(n===1?one:n<=4?few:many)
}
const fish = n=>counted(n,'ryba','ryby','ryb')
const coins = n=>counted(n,'minci','mince','mincí')

function arithmetic({grade, lesson, index, level}, random) {
  const int = (min,max)=>min+Math.floor(random()*(max-min+1))
  const pick = arr=>arr[int(0,arr.length-1)]
  const young = grade===1
  const limit = (young ? [0,5,10,20] : [0,30,100,500])[level]
  const numbers = (n,step=1) => {
    const pool = [1,-1,2,-2,3,-3,step,-step].map(d=>n+d).filter(k=>k>=0)
    if (level===3 && n>15) pool.push(n-10,n+10)
    return choicesFor(n,pool,level+2,random)
  }
  const slot = (index+lesson)%10
  if (slot===3) {
    const step = pick(young ? [1,level] : [2,3,5,10].slice(0,level+1))
    const reverse = level>1 && random()<0.5
    const start = int(0,limit-3*step)
    const seq = Array.from({length:4},(_,i)=>start+i*step)
    if (reverse) seq.reverse()
    const pos = level===3 ? int(1,2) : 3
    const text = seq.map((v,i)=>i===pos?'?':v).join(',  ')
    return {skill:'Číselné řady', prompt:'Doplň chybějící číslo.',text,
      hint:'Porovnej dvě sousední čísla. O kolik se liší?',
      explain:'Pokaždé '+(reverse?'odečti ':'přičti ')+step+'. Celá řada je '+seq.join(', ')+'.',
      ...numbers(seq[pos],step)}
  }
  if (slot===7) {
    const big = random()<.5
    const candidates = Array.from({length:Math.min(limit,13)},(_,i)=>i+1)
    const offset = int(0,limit-candidates.length)
    const choices = shuffled(candidates,random).slice(0,level+2).map(n=>n+offset)
    const target = big ? Math.max(...choices) : Math.min(...choices)
    return {skill:'Porovnávání čísel',prompt:'Které číslo je '+(big?'největší?':'nejmenší?'),
      text:big?'Největší číslo':'Nejmenší číslo',
      hint:'Seřaď si čísla od nejmenšího po největší.',
      explain:'Od nejmenšího po největší je to '+[...choices].sort((a,b)=>a-b).join(', ')+'.',
      choices:choices.map(String),correct:choices.indexOf(target)}
  }
  if (!young && [0,2,5,9].includes(slot)) {
    const a = int(2,[0,4,8,10][level])
    const b = int(2,[0,5,10,10][level])
    const product = a*b
    const divide = slot===2 || (slot===9 && level>=2)
    const formula = divide ? product+' : '+a : a+' × '+b
    const answer = divide ? b : product
    const story = slot===9
    const text = !story ? formula+' = ?' :
      divide ? 'Počet beden je '+a+'. Rozděl do nich rovnoměrně '+counted(product,'rybu','ryby','ryb')+'.' :
        'Počet beden je '+a+'. V každé '+(b<=4?'jsou ':'je ')+fish(b)+'.'
    return {skill:divide?'Dělení':'Násobilka', text,
      prompt:story ? (divide?'Kolik ryb je v jedné bedně?':'Kolik ryb je v bednách celkem?') : 'Otevři číselný zámek.',
      hint:divide ? 'Zkus násobilku dělitele. Kolikrát se vejde do děleného čísla?' :
        story?'Sečti ryby ze všech beden. V každé je jich stejně.':'Zkus druhé číslo opakovaně přičítat. První číslo říká, kolikrát.',
      explain:formula+' = '+answer+'. '+(divide?'Zkouška násobením je '+a+' × '+b+' = '+product+'.':Array(a).fill(b).join(' + ')+' = '+product+'.'),
      ...numbers(answer,a)}
  }
  const sum = int(Math.ceil(limit/2),limit)
  const part = int(1,sum-1)
  const rest = sum-part
  const minus = [1,4,8].includes(slot) || (slot===9 && random()<.5)
  const x = minus ? sum : rest
  const op = minus?'−':'+'
  const answer = minus?rest:sum
  const formula = x+' '+op+' '+part+' = '+answer
  if (slot===4 || (slot===6 && level===3)) {
    return {skill:'Dopočítávání',prompt:'Které číslo chybí?',text:x+' '+op+' ? = '+answer,
      hint:'Zjisti, o kolik se známá čísla liší.',explain:formula+'. Rozdíl je '+sum+' − '+rest+' = '+part+'.',
      ...numbers(part)}
  }
  if (slot===8) {
    const [where,what] = [
      ['Na molu','mapu'],['Na trhu','jablko'],['Ve skladu','klíč'],
      ['Na lodi','kotvu'],['U majáku','svíčku'],['Na nákup sardinek','první bednu']
    ][lesson] ?? ['V přístavu','mapu']
    const bonus = !young && level===3 ? int(3,30) : 0
    const text = where+' máš '+coins(x)+'. Za '+what+' zaplatíš '+coins(part)+'.'+
      (bonus?' Pak najdeš '+coins(bonus)+'.':'')
    const hint = bonus ? 'Nejdřív zaplať nákup. Pak přidej nalezené mince.' :
      'Odečti od původního počtu mincí cenu nákupu.'
    const explain = formula+'.'+(bonus?' Potom '+answer+' + '+bonus+' = '+(answer+bonus)+'.':'')
    return {skill:'Slovní úlohy', prompt:'Kolik mincí ti zbude?', text, hint, explain, ...numbers(answer+bonus)}
  }
  const story = slot===5
  const text = !story ? x+' '+op+' '+part+' = ?' : 'Máš '+coins(x)+'. Najdeš '+coins(part)+'.'
  const prompt = story ? 'Kolik mincí máš celkem?' : 'Vypočítej kód.'
  const hint = story ? 'K mincím, které už máš, přidej ty nalezené.' :
    young ? (minus?'Začni na prvním čísle. Počítej zpátky o tolik, kolik ukazuje druhé číslo.':
      'Začni na prvním čísle. Počítej dopředu o tolik, kolik ukazuje druhé číslo.') :
    (minus?'Zkus odečítat po částech. Jednotky odečti až nakonec.':
      'Zkus sčítat po částech. Jednotky přičti až nakonec.')
  const explain = formula+'. '+(minus?'Zkouška je '+rest+' + '+part+' = '+sum+'.':'Zkouška je '+sum+' − '+part+' = '+rest+'.')
  return {skill:minus?'Odčítání':'Sčítání',text,prompt,hint,explain,...numbers(answer)}
}

export const agents = ['Ema','Ota','Tom','Eva','Ája','Pavel','Míla','Lída','Pepa','Míša']
function firstReading({lesson,level,index,seed},random) {
  const block = Math.floor(index/beginnerWords.length)
  const firstDeck = shuffled(beginnerWords,randomFor(seed+lesson*157))
  const half=Math.floor(firstDeck.length/2)
  const mix=randomFor(seed+lesson*157+block*131)
  const deck=block?[...shuffled(firstDeck.slice(0,half),mix),...shuffled(firstDeck.slice(half),mix)]:firstDeck
  const w = deck[index%deck.length]
  const count = level+2
  const type = (index+lesson)%5
  const hint = 'Zkus přečíst slovo po slabikách.'
  const example = w.first+' · '+w.last
  if (type===0 || (type===4 && level===1)) {
    return {skill:'Čtení slov',prompt:'Který obrázek patří ke slovu?',text:w.name,
      hint, example, explain:w.first+' a '+w.last+' dohromady tvoří slovo '+w.name+'.',
      ...choicesFor(w.emoji,deck.map(x=>x.emoji),count,random)}
  }
  if (type===1 || type===4) {
    const part = level===1 ? 'písmeno' : 'slabiku'
    const left = type===1
    const piece = x=>level===1 ? x.name[0] : left ? x.first : x.last
    const text = level===1 ? w.emoji+'  _'+w.name.slice(1) : w.emoji+'  '+(left?'…'+w.last:w.first+'…')
    return {skill:level===1?'První písmeno':'Skládání slabik',text,prompt:'Doplň chybějící '+part+'.',
      hint:'Řekni název obrázku pomalu. Poslouchej '+(left?'začátek.':'konec.'),
      explain:'Slovo '+w.name+' má slabiky '+w.first+' a '+w.last+'.',
      ...choicesFor(piece(w),deck.map(piece),count,random)}
  }
  if (type===2 || level===1) {
    return {skill:'Čtení slov',prompt:'Vyber slovo k obrázku.', text:w.emoji, hint, example,
      explain:'Na obrázku je '+w.name+'.', ...choicesFor(w.name, deck.map(x=>x.name),count,random)}
  }
  const names = shuffled(agents,random)
  const pair = level===3?shuffled([w,deck.find(x=>x!==w)],random):[w]
  const sentences = pair.map((x,i)=>names[i]+' maluje '+x.object+'.')
  const which = pair.indexOf(w)
  return {skill:'Krátké věty',text:sentences.slice(0,level===3?2:1).join(' ').toUpperCase(),
    prompt:'Kdo maluje '+(level===3?w:pair[0]).object+'?',hint:level===3?'Najdi větu se správným obrázkem. Jméno je na jejím začátku.':'Jméno hledej na začátku věty.',
    explain:sentences[level===3?which:0],
    ...choicesFor(names[level===3?which:0],names,3,random)}
}

const locations = ['u mola','za lodí','v iglú','na trhu','ve skladu','u majáku','v přístavu','na ostrově']
const equipment = ['mapu','baterku','šálu','čepici','tužku','vysílačku','knihu','síť','lahvičku','vlajku']

function reading({lesson,level,index},random) {
  const names = shuffled(agents,random)
  const [a,b,c,d] = names
  const [thing,other] = shuffled(equipment,random)
  const [here,there,far] = shuffled(locations,random)
  const slot = index%6
  if (slot===0) {
    const story = (Math.floor(index/18)%2 ? followUps : dispatches)[lesson]
    const task = Math.floor(index/6)%3
    const [prompt,answer,x,y,hint,explain] = story.tasks[task]
    return {skill:'Porozumění příběhu',text:story.text,prompt,hint,explain,...choicesFor(answer,[x,y],3,random)}
  }
  if (slot===1 || slot===4) {
    const hard = level===3
    const text = a+' předává '+thing+' dál. Přebírá ji '+b+'. '+
      (level>1?c+' si bere '+other+'. ':'')+(hard?b+' posílá '+thing+' dál. Nyní ji má '+d+'.':'')
    const who = slot===4?a:hard?d:b
    const prompt = slot===4?'Kdo má '+thing+' na začátku?':'Kdo má '+thing+' na konci?'
    return {skill:'Sledování děje',text:text.trim(),prompt,hint:slot===4?'V první větě najdi toho, kdo věc předává.':'Najdi, kdo tu věc dostal jako poslední.',
      explain:'Pořadí předávání je '+a+', '+b+(hard?', '+d:'')+'.',
      ...choicesFor(who,[a,b,c,d],level===3?4:3,random)}
  }
  if (slot===2) {
    const text = a+' čeká '+here+'. '+b+' hlídkuje '+there+'.'+(level===3?' Později se dvojice sejde '+far+'.':'')
    const first = random()<.5
    const who = first?a:b
    const answer = first?here:there
    return {skill:'Hledání údajů',text,prompt:'Kde je '+who+' na začátku?',
      hint:'Najdi větu se jménem z otázky. Kde se to odehrává?',explain:who+' je nejdřív '+answer+'.',
      ...choicesFor(answer,[here,there,far],3,random)}
  }
  if (slot===3) {
    const more = level===3
    const prompt = more?'Kdo dorazí jako třetí?':'Kdo dorazí jako první?'
    const text = b+' přichází na molo. '+a+' už tam čeká.'+
      (level>1?' Na úplný závěr přijde '+c+'.':'')+(more?' Předposlední v pořadí je '+d+'.':'')
    const explanation = level===1 ? a+' už čeká, když na místo dorazí '+b+'.' :
      'Pořadí je '+a+', '+b+(more?', '+d:'')+', '+c+'.'
    return {skill:'Časová posloupnost',text,prompt,hint:'Seřaď si jména od prvního do posledního.',
      explain:explanation,...choicesFor(more?d:a,level===1?[a,b,c]:[a,b,c,d],more?4:3,random)}
  }
  const text = a+' hledá '+thing+'. '+b+' ji najde '+here+'. '+c+' mezitím čeká '+there+'.'
  const askWho = level===1
  const prompt = askWho?'Kdo najde '+thing+'?':'Co znamená zájmeno „ji“?'
  const answer = askWho?b:thing
  return {skill:'Význam slov ve větě',text,prompt,
    hint:'Přečti si první dvě věty spolu.',explain:b+' najde '+thing+' '+here+'.',
    ...choicesFor(answer,askWho?[a,b,c]:equipment,level+2,random)}
}

export function question(options) {
  const {subject,lesson,index,grade,level,seed=1} = options
  const random = randomFor(seed + 83*lesson + 142857*index + 797*level + 119*grade)
  if (subject==='en') return english({...options,seed},random)
  if (subject==='math') return arithmetic(options,random)
  if (subject==='read') return grade===1 ? firstReading({...options,seed},random) : reading(options,random)
  throw new RangeError('Neznámý předmět '+subject)
}
