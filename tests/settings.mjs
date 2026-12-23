// Configuration and recovery are separate from the read-only parent report.
export async function settings(page){
  const activate=await page.evaluate(()=>navigator.maxTouchPoints>0||"ontouchstart" in window)?"tap":"click"
  await page.getByRole('button',{name:'Změnit agenta'})[activate]()
  await page.getByRole('dialog').getByRole('button',{name:'Nastavení a záloha'})[activate]()
  await page.locator('.settings').waitFor()
}
