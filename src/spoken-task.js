// Use complete recorded sentences for first-grade stories. Larger numbers
// are built from the same Czech voice, including when the tablet is offline.
const numbers='nula jeden dva tři čtyři pět šest sedm osm devět deset jedenáct dvanáct třináct čtrnáct patnáct šestnáct sedmnáct osmnáct devatenáct dvacet'.split(' ')
const tens=['','','dvacet','třicet','čtyřicet','padesát','šedesát','sedmdesát','osmdesát','devadesát']
const hundreds=['','sto','dvě stě','tři sta','čtyři sta','pět set']
const operators={'+':'plus','−':'mínus','-':'mínus','×':'krát',':':'děleno','=':'se rovná','?':'neznámé číslo'}

function number(token){
  const n=Number(token)
  if(!Number.isInteger(n)||n<0||n>500)return [token]
  if(n<=20)return [numbers[n]]
  if(n>=100)return [hundreds[Math.floor(n/100)],...(n%100?number(n%100):[])]
  return [tens[Math.floor(n/10)],...(n%10?[numbers[n%10]]:[])]
}
function coins(n){
  if(n===1)return 'jednu minci'
  if(n===2)return 'dvě mince'
  return numbers[n]+(n<=4?' mince':' mincí')
}
const firstStarts=['Máš','Najdeš','Na molu máš','Na trhu máš','Ve skladu máš','Na lodi máš','U majáku máš','Na nákup sardinek máš',
  ...['mapu','jablko','klíč','kotvu','svíčku','první bednu'].map(item=>'Za '+item+' zaplatíš')]

function sentence(text){
  const match=text.match(/^(.+?) (\d+)(.*)$/)
  if(!match)return [text]
  const [,start,count,unit]=match,n=Number(count)
  if(unit.startsWith(' minc')&&n<=20)return [start+' '+coins(n)+'.']
  if(start==='Počet beden je')return [start+' '+(n===2?'dvě':numbers[n])+'.']
  if(start.startsWith('V každé'))return [start+' '+(n===2?'dvě':numbers[n])+unit]
  return [start,...number(n),unit.trim()]
}
export function mathRecordings(){
  const lines=[...numbers,...tens.slice(3),...hundreds.slice(1),...Object.values(operators),
    ...firstStarts,'Pak najdeš','mincí.','Rozděl do nich rovnoměrně','ryby.','ryb.']
  for(let n=1;n<=20;n++){
    for(const start of firstStarts)lines.push(start+' '+coins(n)+'.')
    if(n>=3)lines.push('Pak najdeš '+coins(n)+'.')
    if(n>=2&&n<=10)lines.push(...sentence('Počet beden je '+n+'.'))
    if(n>=2&&n<=5)lines.push(...sentence(n===5?'V každé je 5 ryb.':'V každé jsou '+n+' ryby.'))
  }
  return lines
}

export function assignment(q,subject){
  if(subject==='en')return [q.prompt]
  const text=q.text?.trim()
  if(subject==='read'){
    if(!text||/[…_]|\p{Extended_Pictographic}/u.test(text))return [q.prompt]
    if(q.skill==='Krátké věty'){
      const lines=text.toLowerCase().split('. ').flatMap(line=>{
        const [name,verb,object]=line.replace('.', '').split(' ')
        return [name,verb+' '+object+'.']
      })
      return [...lines,q.prompt]
    }
    return [text===text.toUpperCase()?text.toLowerCase():text,q.prompt]
  }
  if(q.skill==='Porovnávání čísel')return [q.prompt,...q.choices.flatMap(number)]
  if(!text)return [q.prompt]
  if(/^\d+\s*[+−×:-]/.test(text)){
    const tokens=text.replace(/\s*=\s*\?$/,'').match(/\d+|[+−×:=?-]/g)
    return [q.prompt,...tokens.flatMap(t=>operators[t]??number(t))]
  }
  if(text.includes(',')&&text.includes('?'))return [q.prompt,...text.split(/,\s*/).flatMap(t=>operators[t]??number(t))]
  const sentences=text.match(/[^.]+\.?/g)??[text]
  return [...sentences.flatMap(s=>sentence(s.trim())),q.prompt]
}
