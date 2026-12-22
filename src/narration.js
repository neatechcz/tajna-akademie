// Explanations combine the original English pronunciation with Czech feedback.
// Preserve whole clues (some have several sentences) instead of splitting at every period.
export function narration(text,lang='cs-CZ',thenEnglish) {
  const parts=[]
  const add=(line,locale='cs-CZ')=>{if(line)parts.push({text:line,lang:locale})}
  if(lang.startsWith('en')) add(text,'en-US')
  else {
    const prefix=text.match(/^(Zkus to znovu\.|Správnou možnost jsem ti označil\.) /)
    if(prefix){add(prefix[1]);text=text.slice(prefix[0].length)}
    const explanation=text.match(/^(.*?)„([^“]+)“ (znamená .+)$/)
    const instruction=text.match(/^(First|Then|Where is|Find) (znamená [^.]+\.) (.+)$/)
    if(explanation){
      add(explanation[1].trim())
      add(explanation[2],'en-US')
      add(explanation[3])
    } else if(instruction){
      add(instruction[1],'en-US')
      add(instruction[2])
      add(instruction[3])
    } else add(text)
  }
  add(thenEnglish,'en-US')
  return parts
}
