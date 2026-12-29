/**
 * ─── Driving gemini.google.com ──────────────────────────────────────────────
 *
 * A free Google account's only programmatic route to Nano Banana. The Gemini
 * API lists every image model with "Free Tier: Not available" for output, so
 * without billing the web app is the whole road. This drives it the way the
 * operator did by hand — a new chat, the reference attached, the prompt
 * pasted, send, wait, download — one generation at a time, and the desk's
 * queue spaces them out and caps them per day.
 *
 * THE WINDOW. Real Chrome on a profile of its own (`~/.art-desk/gemini-chrome`
 * by default, shared by every project), launched normally and left running.
 * The desk attaches over the DevTools port only while it paints; the port is
 * read from the `DevToolsActivePort` file Chrome writes into that profile,
 * which is also how the desk knows a window is ITS window and not some other
 * Chrome answering on a guessed port. The window code is chromeWindow.mjs.
 *
 * SIGNING IN happens in the same profile launched PLAIN — no DevTools port,
 * no switch but the profile — because Google refuses a sign-in in any Chrome
 * with a debugging port open ("This browser or app may not be secure"), even
 * with nothing attached to it. Sign in there, close that window, and the
 * session stays in the profile for every launch after.
 *
 * THE SELECTORS are structural — Gemini's Angular element names and classes
 * (`rich-textarea`, `uploader-file-preview`, `model-response`,
 * `message-actions`…) — and never button text or aria-labels. The UI is
 * localised to the account: "Send message" is "Nachricht senden" in one and
 * something else in the next. Found on the live app (Sept 2026); when Google
 * reshapes the page, SEL below is the one place to update.
 *
 * WHAT WAS MEASURED, logged out, before any of this was written:
 *   · a synthetic `paste` carrying a File attaches it (Gemini shows its
 *     one-time "you must have the rights to what you upload" notice first);
 *   · a synthetic paste of TEXT does not reach the Quill editor, but
 *     `keyboard.insertText` lands a 10k-character, multi-line prompt intact
 *     in a few milliseconds, one <p> per line;
 *   · a finished turn grows a `message-actions` bar (copy, regenerate).
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { DeskWindow, fail, sleep } from './chromeWindow.mjs'
import { imageSize } from './jobs.mjs'

const SEL = {
  editor: 'rich-textarea .ql-editor, rich-textarea [contenteditable="true"]',
  dropZone: 'input-area-v2, input-container',
  // One chip per attachment; it nests a gem-media-attachment, so count chips.
  attachment: 'uploader-file-preview',
  attachmentImg: 'uploader-file-preview img',
  // Turning while the file uploads. Gemini holds the send button until it
  // stops — and for a signed-out session it never does.
  attachmentBusy: 'uploader-file-preview mat-spinner, uploader-file-preview [role="progressbar"], .gem-attachment-loading-container',
  // A FAILED upload: a red error icon where the thumbnail was, and no spinner,
  // so the busy check above passes — and the send button then never enables.
  attachmentError: '.gem-attachment-loading-error',
  attachmentClose: '.gem-attachment-close-button button',
  send: '.send-button button, button.send-button',
  userTurn: 'user-query',
  dialog: 'mat-dialog-container',
  dialogPrimary: 'button.mdc-button--unelevated, button.mat-mdc-unelevated-button, button.mat-primary',
  // Google's cookie consent, shown on a profile's first visit. Never answered
  // by the desk: it is the account holder's choice, made once, by hand.
  consent: 'cookie-banner',
  response: 'model-response',
  responseDone: 'message-actions',
  image: 'generated-image img, single-image img, .generated-image img',
  download: 'download-generated-image-button button, button[data-test-id*="download"], button[aria-label*="ownload" i], button[aria-label*="erunterladen" i]',
  // The model picker's label ("Flash", "Pro", …). When the account's allowance
  // is spent the app falls back to "Flash-Lite", which takes no uploads.
  model: '.logo-pill-label-container .picker-secondary-text',
  modelSwitch: 'bard-mode-switcher button, [data-test-id="bard-mode-menu-button"]',
  modelItem: '[role="menuitem"], [role="menuitemradio"], .mat-mdc-menu-item',
  signIn: 'a[href*="accounts.google.com/ServiceLogin"], a[href*="accounts.google.com/v3/signin"], a[href*="accounts.google.com/signin"]',
  account: 'a[href*="accounts.google.com/SignOutOptions"], a[aria-label*="Google Account" i], a[aria-label*="Google-Konto" i]'
}

// What a refusal to generate looks like, in the two languages seen so far.
const QUOTA = /\b(limit|limits|quota|kontingent)\b|too many|zu viele|try again (later|tomorrow)|später (erneut|noch einmal)|morgen (wieder|erneut)|come back tomorrow/i
const SIGNED_OUT = /signed out|sign in to|melde dich an|abgemeldet/i

const NUDGE = 'Generate the image now: one image, exactly as described above, using the attached reference as the layout.'

export class Gemini extends DeskWindow {
  constructor(opts) {
    super({
      ...opts,
      name: 'Gemini',
      configKey: 'gemini',
      signInUrl: `https://accounts.google.com/ServiceLogin?continue=${encodeURIComponent(opts.url)}`
    })
  }

  async signedIn(page) {
    return page.evaluate((s) => {
      if (document.querySelector(s.account)) return true
      if (document.querySelector(s.signIn)) return false
      return null
    }, SEL).catch(() => null)
  }

  /**
   * One generation: new chat, reference, prompt, send, wait, download.
   * Resolves with the image bytes; rejects with `err.code` one of
   * BROWSER · SIGNED_OUT · CONSENT · QUOTA · NO_IMAGE · TIMEOUT, and `err.counted` when
   * the attempt used up a generation.
   */
  async paint({ refFile, styleFiles = [], prompt, timeoutMs = 420_000, onPhase = () => {} }) {
    try {
      const page = await this.page()
      onPhase('opening a new chat')
      await page.goto(this.url, { waitUntil: 'domcontentloaded' })
      const editor = page.locator(SEL.editor).first()
      await editor.waitFor({ state: 'visible', timeout: 45_000 })
        .catch(() => { throw fail('BROWSER', 'Gemini never showed its prompt box — is the page loading, or asking for something?') })
      await sleep(1200)
      if (await page.locator(SEL.consent).count()) {
        throw fail('CONSENT', 'Gemini is asking about cookies — answer it once (press "Sign in", or "Gemini window" if you are already signed in), then start again')
      }
      if ((await this.signedIn(page)) === false) {
        throw fail('SIGNED_OUT', 'the Gemini window is signed out — press "Sign in", sign in to Google in the window that opens, close it, then start again')
      }
      // Spent allowance, seen from the outside: the picker drops to a Lite
      // model that accepts neither a paste nor a drop, so without this the
      // stop reads "could not attach the reference" — a browser fault — and
      // a resumer waiting on the limit gives up instead of waiting.
      let model = (await page.locator(SEL.model).first().textContent({ timeout: 3000 }).catch(() => '')).trim()
      // A freshly signed-in account can simply HAVE Flash-Lite selected, with
      // Flash still on offer (hyperg8, Sept 2026). Pick Flash before calling
      // the allowance spent; only a switch that does not take is the limit.
      if (/lite/i.test(model)) model = await this.pickFlash(page, model)
      if (/lite/i.test(model)) {
        throw fail('QUOTA', `Gemini has fallen back to ${model}: the account's image limit is spent, and generation resumes when the limit resets`)
      }

      // The picker reads "Auto" since Dec 2026 (Auto / Everyday help / Deeper
      // analysis / Code & complex work), and an Auto chat answered every image
      // request with a bare "something went wrong". Ask for the Create image
      // tool outright (Upload & tools → More tools → Create image); best effort.
      await this.pickImageTool(page)

      // Finish references first, the layout reference LAST: the model takes
      // its shape and grid from the last image it was given.
      const files = [...styleFiles, refFile].filter(Boolean)
      onPhase(files.length > 1 ? `attaching ${files.length} images` : 'attaching the reference')
      for (const f of files) await this.attach(page, f)

      onPhase('pasting the prompt')
      await this.type(page, prompt)

      let before = await page.locator(SEL.response).count()
      onPhase('sending')
      await this.send(page)

      let res
      try {
        res = await this.waitForImage(page, before, timeoutMs, onPhase)
      } catch (e) {
        if (e.code !== 'NO_IMAGE' || e.nudged) throw e
        // It answered in words — usually a description of what it WOULD
        // paint. Asking once more in the same chat, with the reference still
        // in context, is cheaper than a new chat.
        this.log(`Gemini replied in words: "${e.text.slice(0, 160)}" — asking for the image`, 'err')
        onPhase('asking again for the image')
        before = await page.locator(SEL.response).count()
        await this.type(page, NUDGE)
        await this.send(page)
        res = await this.waitForImage(page, before, timeoutMs, onPhase).catch((e2) => { e2.nudged = true; throw e2 })
      }

      onPhase('downloading the image')
      const bytes = await this.download(page, res)
      const size = imageSize(bytes)
      this.log(`got ${size?.w}x${size?.h} ${size?.type}, ${(bytes.length / 1024).toFixed(0)} kB`)
      return { bytes, chatUrl: page.url() }
    } catch (e) {
      if (!e.code) e.code = 'BROWSER'
      throw e
    } finally {
      await this.detach()
    }
  }

  async pickImageTool(page) {
    const menuItem = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], .mat-mdc-menu-item'
    try {
      await page.locator('button[aria-label="Upload & tools"]').first().click({ timeout: 3000 })
      await sleep(500)
      const direct = page.locator(menuItem).filter({ hasText: /^\s*Create image\s*$/ }).first()
      if (!(await direct.isVisible().catch(() => false))) {
        await page.locator(menuItem).filter({ hasText: 'More tools' }).first().click({ timeout: 3000 })
        await sleep(600)
      }
      await page.locator(menuItem).filter({ hasText: /^\s*Create image\s*$/ }).first().click({ timeout: 3000 })
      await sleep(600)
      // The tools menu can stay open after the pick (Dec 2026): its transparent backdrop then takes every click meant for the prompt
      // box. Escape closes the menu and keeps the tool.
      const backdrop = page.locator('.cdk-overlay-backdrop-showing')
      for (let i = 0; i < 3 && (await backdrop.count()) > 0; i++) { await page.keyboard.press('Escape').catch(() => {}); await sleep(300) }
      this.log('picked the Create image tool')
      return true
    } catch (e) {
      await page.keyboard.press('Escape').catch(() => {})
      await page.keyboard.press('Escape').catch(() => {})
      this.log(`no Create image tool to pick: ${String(e.message).split('\n')[0]}`, 'err')
      return false
    }
  }

  async pickFlash(page, current) {
    try {
      await page.locator(SEL.modelSwitch).first().click({ timeout: 3000 })
      const item = page.locator(SEL.modelItem).filter({ hasText: /flash/i }).filter({ hasNotText: /lite/i }).first()
      await item.waitFor({ state: 'visible', timeout: 3000 })
      if (await item.getAttribute('aria-disabled') === 'true') throw new Error('Flash is disabled')
      await item.click()
      await sleep(800)
      const now = (await page.locator(SEL.model).first().textContent({ timeout: 3000 }).catch(() => '')).trim()
      this.log(`model picker was on ${current} — switched to ${now}`)
      return now
    } catch (e) {
      await page.keyboard.press('Escape').catch(() => {})
      this.log(`could not switch off ${current}: ${String(e.message).split('\n')[0]}`, 'err')
      return current
    }
  }

  /**
   * Attach, and re-attach when Gemini's upload fails. A failed upload leaves a
   * chip with an error icon that nothing else notices: the send button stays
   * disabled and the queue stops on a click timeout 30 s later, one
   * generation short, over what was a one-off hiccup (seen on sandbox-tower's
   * third job — the same file uploaded fine on the retry).
   */
  async attach(page, refFile, tries = 3) {
    const failed = page.locator(SEL.attachment, { has: page.locator(SEL.attachmentError) })
    for (let t = 1; t <= tries; t++) {
      // The owner may minimise the window mid-queue; a minimised one takes no upload.
      await this.unminimise(page)
      await this.attachOnce(page, refFile)
      await sleep(600)
      if (!(await failed.count())) return
      this.log(`Gemini failed to upload the reference (try ${t} of ${tries}) — removing it and attaching again`, 'err')
      while (await failed.count()) {
        const n = await page.locator(SEL.attachment).count()
        await failed.first().locator(SEL.attachmentClose).click()
        await page.waitForFunction(([s, n]) => document.querySelectorAll(s).length < n, [SEL.attachment, n], { timeout: 5000 })
      }
      await sleep(1500 * t)
    }
    throw fail('BROWSER', `Gemini failed to upload the reference ${tries} times in a row — its attachment chip shows an error. Try again in a few minutes.`)
  }

  async attachOnce(page, refFile) {
    const b64 = readFileSync(refFile).toString('base64')
    const name = basename(refFile)
    // Finish references are shipped WebPs; a wrong MIME is an upload Gemini rejects.
    const mime = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' }[extname(refFile).toLowerCase()] ?? 'image/png'
    const already = () => page.locator(SEL.attachment).count()
    // Count, not presence: with several images the first chip is already there,
    // so "a chip exists" would call every later attach landed before it was.
    const before = await already()
    for (const how of ['paste', 'drop']) {
      await page.evaluate(({ b64, name, mime, how, s }) => {
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
        const dt = new DataTransfer()
        dt.items.add(new File([bytes], name, { type: mime }))
        const ed = document.querySelector(s.editor)
        ed.focus()
        if (how === 'paste') {
          ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }))
        } else {
          const zone = document.querySelector(s.dropZone) ?? ed
          for (const type of ['dragenter', 'dragover', 'drop']) {
            zone.dispatchEvent(new DragEvent(type, { dataTransfer: dt, bubbles: true, cancelable: true }))
          }
        }
      }, { b64, name, mime, how, s: SEL })
      await this.acceptNotice(page)
      const landed = await page.waitForFunction(([s, n]) => document.querySelectorAll(s).length > n, [SEL.attachment, before], { timeout: 10_000 })
        .then(() => true, () => false)
      if (!landed) continue
      await page.waitForFunction((s) => [...document.querySelectorAll(s.attachmentImg)].some((i) => i.complete && i.naturalWidth > 0), SEL, { timeout: 30_000 })
        .catch(() => this.log('the attachment shows no thumbnail — carrying on', 'err'))
      const uploaded = await page.waitForFunction((s) => ![...document.querySelectorAll(s.attachmentBusy)]
        .some((e) => (e.checkVisibility ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : e.offsetParent !== null)), SEL, { timeout: 90_000 })
        .then(() => true, () => false)
      if (!uploaded) {
        throw fail('BROWSER', 'the reference never finished uploading — the spinner on the attachment kept turning for 90 s. Is the Gemini window signed in?')
      }
      if ((await already()) > before + 1) this.log(`${await already() - before} copies of ${name} landed — attached more than once, which is harmless`, 'err')
      return
    }
    throw fail('BROWSER', 'could not attach the reference — Gemini accepted neither a paste nor a drop')
  }

  /**
   * Gemini's one-time "you must have the rights to what you upload" notice
   * appears as a dialog right after the first attachment: two buttons,
   * cancel and agree. That one is accepted by its primary button, and what
   * it said goes into the log. Any OTHER dialog — consent, an upsell, a
   * survey — stops the run with its text: agreeing to things nobody read is
   * not the desk's call.
   */
  async acceptNotice(page) {
    const dlg = page.locator(SEL.dialog).last()
    const shown = await dlg.waitFor({ state: 'visible', timeout: 2500 }).then(() => true, () => false)
    if (!shown) return
    const text = (await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
    const buttons = await dlg.locator('button').count()
    if (await dlg.locator(SEL.consent).count()) {
      throw fail('CONSENT', 'Gemini is asking about cookies — answer it once in the Gemini window, then start again')
    }
    // The image markup editor ("Save · Sketch · Text" / "Speichern · Skizze ·
    // Text") can open on an attachment. It asks nothing, so Escape closes it
    // without saving any markup.
    if (/^(speichern|save)\b.*\b(skizze|sketch)\b/i.test(text)) {
      this.log(`Gemini opened its image editor ("${text.slice(0, 60)}") — closing it`, 'err')
      await page.keyboard.press('Escape')
      if (!(await dlg.waitFor({ state: 'hidden', timeout: 4000 }).then(() => true, () => false))) {
        throw fail('CONSENT', 'Gemini\'s image editor opened on an attachment and would not close — close it in the Gemini window, then start again')
      }
      return
    }
    if (buttons !== 2) {
      throw fail('CONSENT', `Gemini opened a dialog the desk does not answer: "${text.slice(0, 200)}" — deal with it in the Gemini window, then start again`)
    }
    const primary = dlg.locator(SEL.dialogPrimary).last()
    const button = (await primary.count()) ? primary : dlg.locator('button').last()
    this.log(`Gemini showed its upload notice: "${text.slice(0, 200)}" — accepting it`)
    await button.click()
    await dlg.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {})
  }

  async type(page, text) {
    const editor = page.locator(SEL.editor).first()
    await editor.click()
    await page.keyboard.insertText(text)
    const squash = (s) => s.replace(/\s+/g, '')
    const got = squash(await editor.innerText())
    if (got.length < squash(text).length * 0.98) {
      throw fail('BROWSER', `the prompt did not land in the box (${got.length} of ${squash(text).length} characters)`)
    }
  }

  async send(page) {
    await page.waitForFunction((s) => {
      const b = document.querySelector(s.send)
      return b && !b.disabled && b.getAttribute('aria-disabled') !== 'true'
    }, SEL, { timeout: 60_000 }).catch(() => {})
    const btn = page.locator(SEL.send).first()
    if (await btn.count()) await btn.click()
    else await page.keyboard.press('Enter')
    const started = () => page.waitForFunction((s) => (document.querySelector(s.editor)?.innerText.trim().length ?? 0) < 3, SEL, { timeout: 15_000 })
      .then(() => true, () => false)
    if (await started()) return
    await page.keyboard.press('Enter')
    if (!(await started())) throw fail('BROWSER', 'Gemini did not take the message — the prompt is still in the box')
  }

  async waitForImage(page, before, timeoutMs, onPhase) {
    const t0 = Date.now()
    let doneAt = null
    let imageAt = null
    while (Date.now() - t0 < timeoutMs) {
      const s = await page.evaluate(({ s, before }) => {
        const all = document.querySelectorAll(s.response)
        if (all.length <= before) return { started: false }
        const r = all[all.length - 1]
        let imgs = [...r.querySelectorAll(s.image)]
        if (!imgs.length) imgs = [...r.querySelectorAll('img')].filter((i) => /googleusercontent|^blob:/.test(i.src))
        const ready = imgs.filter((i) => i.complete && i.naturalWidth >= 256)
        return {
          started: true,
          done: !!r.querySelector(s.responseDone),
          text: r.innerText.trim(),
          images: ready.map((i) => ({ src: i.src, w: i.naturalWidth, h: i.naturalHeight })),
          loading: imgs.length - ready.length
        }
      }, { s: SEL, before }).catch(() => ({ started: false }))

      // An image this window already handed over is an OLD turn still on the page (2026-12-16: the scythe saved as a
      // byte-for-byte copy of the wand painted before it, with no "painting" phase at all). Never take it twice.
      this.seenSrcs ??= new Set()
      if (s.images) s.images = s.images.filter((i) => !this.seenSrcs.has(i.src))
      if (s.images?.length) {
        imageAt ??= Date.now()
        // Done, or a loaded image and the turn quiet for a while.
        if (s.done || Date.now() - imageAt > 30_000) { this.seenSrcs.add(s.images[0].src); return { image: s.images[0], text: s.text } }
      } else if (s.done && !s.loading) {
        doneAt ??= Date.now()
        // The image can render a beat after the actions bar.
        if (Date.now() - doneAt > 8000) {
          // "tool call limit for this turn" is one answer that went wrong, not the account's limit (2026-12-29): asked again.
          if (QUOTA.test(s.text) && !/limit for this turn/i.test(s.text)) throw fail('QUOTA', `Gemini says: ${s.text.slice(0, 300)}`)
          if (SIGNED_OUT.test(s.text)) throw fail('SIGNED_OUT', `Gemini says: ${s.text.slice(0, 300)}`)
          throw fail('NO_IMAGE', `Gemini answered without an image: ${s.text.slice(0, 300)}`, { counted: true, text: s.text })
        }
      }
      onPhase(s.started ? `Gemini is painting — ${Math.round((Date.now() - t0) / 1000)} s` : 'waiting for Gemini to start', true)
      await this.unminimise(page)
      await sleep(2000)
    }
    throw fail('TIMEOUT', `no image after ${Math.round(timeoutMs / 1000)} s`, { counted: true })
  }

  /** The full-size original via Gemini's own download button; the on-screen image if that fails. */
  async download(page, res) {
    const turn = page.locator(SEL.response).last()
    try {
      const img = turn.locator(SEL.image).first()
      await ((await img.count()) ? img : turn.locator('img').last()).hover()
      let btn = turn.locator(SEL.download).first()
      if (!(await btn.waitFor({ state: 'visible', timeout: 6000 }).then(() => true, () => false))) {
        // Since 2026-12 the button is an entry of the picture's own "More options" menu.
        await turn.locator('button:has(mat-icon[fonticon="more_horiz"])').first().click({ timeout: 5000 })
        btn = page.locator('.cdk-overlay-container :is(button, [role="menuitem"]):has(mat-icon[fonticon="download"]), .cdk-overlay-container [role="menuitem"]:has-text("ownload"), .cdk-overlay-container [role="menuitem"]:has-text("erunterladen")').first()
        if (!(await btn.waitFor({ state: 'visible', timeout: 5000 }).then(() => true, () => false))) {
          const seen = await page.evaluate(() => document.querySelector('.cdk-overlay-container')?.innerHTML.replace(/\s+/g, ' ').slice(0, 1500))
          await page.keyboard.press('Escape')
          throw new Error(`no download entry in the menu: ${seen}`)
        }
      }
      // A working button answers in 2–3 s; one that has not in 45 never will.
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 45_000 }), btn.click()])
      const dir = mkdtempSync(join(tmpdir(), 'art-desk-'))
      try {
        const f = join(dir, dl.suggestedFilename() || 'gemini.png')
        await dl.saveAs(f)
        const bytes = readFileSync(f)
        if (imageSize(bytes)) return bytes
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    } catch (e) {
      this.log(`the download button did not work (${String(e.message).split('\n')[0]}) — taking the image off the page`, 'err')
    }
    // The src recorded when the image first appeared is a blob: Gemini swaps
    // for the loaded image and revokes — so read the one on screen NOW first.
    const img = turn.locator(SEL.image).first()
    const srcNow = await img.getAttribute('src').catch(() => null)
    for (const src of [...new Set([srcNow, res.image.src].filter(Boolean))]) {
      const viaContext = src.startsWith('blob:') ? null
        : await this.context.request.get(src).then((r) => (r.ok() ? r.body() : null), () => null)
      if (viaContext && imageSize(viaContext)) return viaContext
      const b64 = await page.evaluate(async (src) => {
        const r = await fetch(src, { credentials: 'include' })
        const b = new Uint8Array(await r.arrayBuffer())
        let s = ''
        for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
        return btoa(s)
      }, src).catch(() => null)
      const viaPage = b64 ? Buffer.from(b64, 'base64') : null
      if (viaPage && imageSize(viaPage)) return viaPage
    }
    // Last resort: the decoded pixels themselves. A blob: image is same-origin,
    // so the canvas is not tainted. It may be the on-screen size rather than
    // the original — the slicer normalises size, and a sheet beats a stopped queue.
    const png = await img.evaluate((el) => {
      if (!el.complete || !el.naturalWidth) return null
      const c = document.createElement('canvas')
      c.width = el.naturalWidth
      c.height = el.naturalHeight
      c.getContext('2d').drawImage(el, 0, 0)
      return c.toDataURL('image/png').split(',')[1]
    }).catch(() => null)
    const viaCanvas = png ? Buffer.from(png, 'base64') : null
    if (viaCanvas && imageSize(viaCanvas)) {
      this.log(`took the on-screen image instead (${imageSize(viaCanvas).w}x${imageSize(viaCanvas).h})`, 'err')
      return viaCanvas
    }
    throw fail('BROWSER', 'the image is on screen but could not be downloaded', { counted: true })
  }
}
