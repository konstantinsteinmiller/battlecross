// Press the visible "Generieren" button, wait until no progress readout ("NN%") is left for three polls, report the credits
// spent. Check the model and its settings (Geometrie und Textur) in the UI first: the price is on the button.
//   SHOT=gen-hero-m node tools/tripo/drive.mjs tools/tripo/steps/generate.mjs
export default async ({ page, shot, text }) => {
  const credits = async () => (await text('credits')).match(/\n(\d{2,6})\n\nUpgrade/)?.[1] ?? '?'
  const pct = () => page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /^\s*\d{1,3}\s?%\s*$/.test(e.textContent || '') && e.getBoundingClientRect().width > 0).map(e => e.textContent.trim()))
  const before = await credits()
  const btns = page.getByRole('button', { name: /^Generieren/ })
  let pressed = false
  for (let i = (await btns.count()) - 1; i >= 0; i--) {
    const b = btns.nth(i)
    if (await b.isVisible()) { console.log('button:', (await b.innerText()).replace(/\s+/g, ' ')); await b.click(); pressed = true; break }
  }
  if (!pressed) throw new Error('no Generieren button')
  const t0 = Date.now()
  let quiet = 0
  let seen = false
  while (Date.now() - t0 < 540000) {
    await page.waitForTimeout(5000)
    const p = await pct()
    if (p.length) { seen = true; quiet = 0; console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${p.join(' ')}`) } else if ((seen || Date.now() - t0 > 60000) && ++quiet >= 3) break
  }
  await page.waitForTimeout(2000)
  console.log(`credits ${before} → ${await credits()} in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  await shot(process.env.SHOT ?? 'generated')
}
