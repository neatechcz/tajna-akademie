import voices from './voice.json'
import czech from './voice-cs.json'

let current, context
export function silence(){
  if(current){current.onended=null;current.pause();current=null}
  window.speechSynthesis?.cancel()
}
export function speak(text,lang='cs-CZ',thenEnglish){
  silence()
  if(!text)return
  function systemVoice(){
    if(!window.speechSynthesis)return
    const utterance=new SpeechSynthesisUtterance(text)
    utterance.lang=lang
    utterance.rate=.88
    const local=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.replace('_','-')===lang)
    if(local)utterance.voice=local
    window.speechSynthesis.speak(utterance)
  }
  const file=lang.startsWith('en')?voices[text]:czech[text]
  if(file){
    current=new Audio(file)
    if(thenEnglish)current.onended=()=>speak(thenEnglish,'en-GB')
    current.play().catch(e=>{if(e.name!=='AbortError')systemVoice()})
  }else if(thenEnglish)speak(thenEnglish,'en-GB')
  else systemVoice()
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
