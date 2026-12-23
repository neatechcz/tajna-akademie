import voices from './voice.json'
import czech from './voice-cs.json'

import {assignment} from './spoken-task'
import {narration} from './narration'

let current, context, sequence=0
export function silence(){
  sequence++
  if(current){current.onended=null;current.onerror=null;current.pause();current=null}
  window.speechSynthesis?.cancel()
}
export function speak(text,lang='cs-CZ',thenEnglish){
  playQueue(text?narration(text,lang,thenEnglish):[])
}
export function speakAssignment(q,subject){
  const queue=assignment(q,subject).map(text=>({text,lang:'cs-CZ'}))
  if(subject==='en'&&q.audio)queue.push({text:q.audio,lang:'en-US'})
  playQueue(queue)
}
function playQueue(queue){
  silence()
  const id=sequence
  function next(){
    if(id!==sequence||!queue.length)return
    const part=queue.shift()
    const files=part.lang==='en-US'?voices:czech
    const file=Object.hasOwn(files,part.text)?files[part.text]:null
    let failed=false
    function systemVoice(){
      if(id!==sequence||failed)return
      failed=true
      if(!window.speechSynthesis)return next()
      const utterance=new SpeechSynthesisUtterance(part.text)
      utterance.lang=part.lang
      utterance.rate=.88
      const local=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.replace('_','-')===part.lang)
      if(local)utterance.voice=local
      utterance.onend=utterance.onerror=next
      window.speechSynthesis.speak(utterance)
    }
    if(!file)return systemVoice()
    // Reuse the element unlocked by the tap throughout a bilingual explanation.
    if(!current)current=new Audio(file)
    else current.src=file
    current.onended=next
    current.onerror=systemVoice
    current.play().catch(e=>{if(e.name!=='AbortError')systemVoice()})
  }
  next()
}
export function chime(kind='ok'){
  if(!window.AudioContext)return
  context??=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
  const tone=kind==='win'?[392,523,659,784,1047]:kind==='try'?[330,294]:[523,659]
  tone.forEach((hz,i)=>{
    const source=context.createOscillator(),gain=context.createGain(),t=context.currentTime+i*.11
    source.frequency.value=hz
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.exponentialRampToValueAtTime(.06,t+.012)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.24)
    source.connect(gain);gain.connect(context.destination)
    source.start(t);source.stop(t+.26)
  })
}
