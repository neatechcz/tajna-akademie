// Configuration and recovery are separate from the read-only parent report.
export async function settings(page){
  await page.getByRole('button',{name:'Změnit agenta'}).click()
  await page.getByRole('dialog').getByRole('button',{name:'Nastavení a záloha'}).click()
  await page.locator('.settings').waitFor()
}
