// Auditoria responsiva contra o documento "AGENTE SENIOR — RESPONSIVE UI".
// Breakpoints oficiais: Desktop 1920, Tablet 768, Mobile 390.
//
//   node src/scripts/audit-responsive.mjs       (usa http://localhost:8443)
//   BASE_URL=http://localhost:4173 node ...
//
// Sai com: prints por secao e breakpoint em docs/qa/, mais docs/qa/audit.json.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const BASE = process.env.BASE_URL || 'http://localhost:8443/'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(HERE, '..', '..', 'docs', 'qa')

const VIEWPORTS = [
  { key: 'desktop-1920', w: 1920, h: 1080 },
  { key: 'tablet-768', w: 768, h: 1024 },
  { key: 'mobile-390', w: 390, h: 844 },
]

// Esperado pelo documento, secao 3 (containers oficiais).
const EXPECTED = {
  'desktop-1920': { container: 1280, margin: 320, cols: 12 },
  'tablet-768': { container: 672, margin: 48, cols: 8 },
  'mobile-390': { container: 358, margin: 16, cols: 4 },
}

const SECTION_NAMES = [
  '00-hero', '01-conceito', '02-servicos', '03-trabalho',
  '04-sites', '05-manifesto', '06-contato',
]

// ── medições dentro da pagina ────────────────────────────────────────────────
function measure() {
  const vw = window.innerWidth
  const root = document.documentElement

  // ── cor: composição de alfa + amostragem de gradiente ──────────────────────
  const parse = (c) => {
    c = String(c || '').trim()
    if (c.startsWith('#')) {
      let h = c.slice(1)
      if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('')
      return {
        r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
      }
    }
    const n = (c.match(/[\d.]+/g) || []).map(Number)
    if (n.length < 3) return null
    return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 }
  }
  const over = (fg, bg) => ({
    r: fg.a * fg.r + (1 - fg.a) * bg.r,
    g: fg.a * fg.g + (1 - fg.a) * bg.g,
    b: fg.a * fg.b + (1 - fg.a) * bg.b,
    a: 1,
  })
  const lum = (c) => {
    const lin = [c.r, c.g, c.b].map((v) => {
      const x = v / 255
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
    })
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
  }
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)]
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
  }

  // divide os argumentos de um gradiente respeitando parentes aninhados (rgba)
  const splitArgs = (s) => {
    const out = []
    let d = 0, cur = ''
    for (const ch of s) {
      if (ch === '(') d++
      if (ch === ')') d--
      if (ch === ',' && d === 0) { out.push(cur); cur = '' } else cur += ch
    }
    if (cur.trim()) out.push(cur)
    return out
  }
  // cor do gradiente no ponto onde o elemento estaria
  const gradAt = (image, target, owner) => {
    const open = image.indexOf('linear-gradient(')
    if (open < 0) return null
    let d = 0, end = -1
    for (let i = open + 'linear-gradient('.length; i < image.length; i++) {
      if (image[i] === '(') d++
      else if (image[i] === ')') { if (d === 0) { end = i; break } d-- }
    }
    if (end < 0) return null
    const args = splitArgs(image.slice(open + 'linear-gradient('.length, end))
    const vertical = !/to\s+right|right\s*deg?|90deg/i.test(args[0])
    const axis = vertical ? 'y' : 'x'
    const stops = []
    let auto = []
    for (const a of args) {
      const t = a.trim()
      if (/^to\s/i.test(t) || /^[\d.]+deg/i.test(t) || /^(closest|farthest|side|corner)/i.test(t)) continue
      const pm = t.match(/(-?\d*\.?\d+)%\s*$/)
      const pos = pm ? parseFloat(pm[1]) : null
      const col = parse(pm ? t.replace(/-?\d*\.?\d+%$/, '') : t)
      if (col) { if (pos != null) stops.push({ p: pos, c: col }); else auto.push({ c: col }) }
    }
    if (!stops.length && auto.length) stops.push(...auto.map((s, i) => ({ p: auto.length === 1 ? 0 : (i / (auto.length - 1)) * 100, c: s.c })))
    if (!stops.length) return null
    stops.sort((a, b) => a.p - b.p)
    const or = owner.getBoundingClientRect(), tr = target.getBoundingClientRect()
    const center = axis === 'y' ? tr.top + tr.height / 2 : tr.left + tr.width / 2
    const t = Math.max(0, Math.min(100, ((center - (axis === 'y' ? or.top : or.left)) / (axis === 'y' ? or.height : or.width)) * 100))
    let lo = stops[0], hi = stops[stops.length - 1]
    for (let i = 0; i < stops.length - 1; i++) {
      if (t >= stops[i].p && t <= stops[i + 1].p) { lo = stops[i]; hi = stops[i + 1]; break }
    }
    const span = hi.p - lo.p || 1
    const k = Math.max(0, Math.min(1, (t - lo.p) / span))
    return {
      r: lo.c.r + (hi.c.r - lo.c.r) * k, g: lo.c.g + (hi.c.g - lo.c.g) * k,
      b: lo.c.b + (hi.c.b - lo.c.b) * k, a: 1,
    }
  }

  // fundo efetivo: compoe a cadeia de baixo pra cima, com alfa e gradiente
  const bgOf = (el) => {
    const stack = []
    let n = el
    while (n) {
      const cs = getComputedStyle(n)
      if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) {
        const g = gradAt(cs.backgroundImage, el, n)
        if (g) stack.push(g)
      }
      const bg = parse(cs.backgroundColor)
      if (bg && bg.a > 0) stack.push(bg)
      n = n.parentElement
    }
    stack.push({ r: 13, g: 13, b: 13, a: 1 })
    let out = stack[stack.length - 1]
    for (let i = stack.length - 2; i >= 0; i--) out = over(stack[i], out)
    return out
  }

  // 1. overflow horizontal (a regra "sem scroll involuntario")
  const scrollW = root.scrollWidth
  const overflowX = scrollW - vw

  // 2. elementos que ultrapassam a borda da viewport
  const offenders = []
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) continue
    if (r.right <= vw + 1 && r.left >= -1) continue
    let n = el.parentElement
    let clipped = false
    while (n) {
      const ov = getComputedStyle(n).overflowX
      if (ov === 'hidden' || ov === 'clip' || ov === 'auto' || ov === 'scroll') { clipped = true; break }
      n = n.parentElement
    }
    offenders.push({
      tag: el.tagName.toLowerCase(),
      cls: String(el.className).slice(0, 70),
      left: Math.round(r.left), right: Math.round(r.right),
      clippedByAncestor: clipped,
    })
  }

  // 3. containers oficiais
  const containers = [...document.querySelectorAll('[class*="max-w-"]')].map((el) => {
    const r = el.getBoundingClientRect()
    return { cls: String(el.className).slice(0, 60), w: Math.round(r.width) }
  })

  // 4. grids: colunas computadas
  const grids = []
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    if (cs.display !== 'grid') continue
    const cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length
    if (cols < 2) continue
    grids.push({ cls: String(el.className).slice(0, 70), cols })
  }

  // 5. areas clicaveis (doc 14: 44x44).
  //    O .tap-area expande a área ativa via ::after sem mexer na caixa
  //    visual, entao lemos o ::after em vez de so o getBoundingClientRect.
  const targets = []
  for (const el of document.querySelectorAll('a, button, input, select, textarea, [role="button"]')) {
    const r = el.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) continue
    let w = r.width, h = r.height
    const after = getComputedStyle(el, '::after')
    if (after && after.content && after.content !== 'none' && after.content !== 'normal') {
      const aw = parseFloat(after.minWidth), ah = parseFloat(after.minHeight)
      if (!Number.isNaN(aw)) w = Math.max(w, aw)
      if (!Number.isNaN(ah)) h = Math.max(h, ah)
    }
    w = Math.round(w); h = Math.round(h)
    if (w < 44 || h < 44) {
      targets.push({ tag: el.tagName.toLowerCase(), text: (el.textContent || '').trim().slice(0, 32), w, h })
    }
  }

  // 6. contraste de texto
  const contrast = []
  const seen = new Set()
  for (const el of document.querySelectorAll('body *')) {
    if (el.children.length > 0) continue
    const txt = (el.textContent || '').trim()
    if (!txt) continue
    if (el.closest('[aria-hidden="true"], [aria-hidden]')) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.opacity === '0') continue
    if (cs.pointerEvents === 'none') continue // decorativo (marcas d'agua, ornamentos)
    const r = el.getBoundingClientRect()
    if (r.width === 0) continue
    const size = parseFloat(cs.fontSize)
    const bold = parseInt(cs.fontWeight, 10) >= 700
    const large = size >= 24 || (size >= 18.66 && bold)
    const bg = bgOf(el)
    const fgRaw = parse(cs.color)
    const fg = fgRaw && fgRaw.a < 1 ? over(fgRaw, bg) : (fgRaw || bg)
    const cr = ratio(fg, bg)
    const need = large ? 3 : 4.5
    if (cr < need) {
      const k = `${Math.round(fg.r)},${Math.round(fg.g)},${Math.round(fg.b)}|${Math.round(size)}`
      if (seen.has(k)) continue
      seen.add(k)
      contrast.push({
        text: txt.slice(0, 40), color: cs.color, size: Math.round(size),
        ratio: +cr.toFixed(2), need,
      })
    }
  }

  // 7. tipografia dos titulos
  const headings = {}
  for (const sel of ['h1', 'h2', 'h3']) {
    const el = document.querySelector(sel)
    if (el) headings[sel] = Math.round(parseFloat(getComputedStyle(el).fontSize))
  }

  // 8. imagens: distorcao + alt
  const images = []
  for (const img of document.querySelectorAll('img')) {
    const r = img.getBoundingClientRect()
    const nw = img.naturalWidth, nh = img.naturalHeight
    const natural = nw && nh ? nw / nh : null
    const rendered = r.width && r.height ? r.width / r.height : null
    let distortion = null
    if (natural && rendered) {
      const diff = Math.abs(natural - rendered) / natural
      if (diff > 0.02) distortion = +(diff * 100).toFixed(1)
    }
    images.push({
      src: img.getAttribute('src')?.split('/').pop().slice(0, 40),
      alt: img.getAttribute('alt'),
      w: Math.round(r.width), h: Math.round(r.height),
      natural: natural ? +natural.toFixed(3) : null,
      distortionPct: distortion,
    })
  }

  // 9. placeholders cortados pelo próprio elemento.
  //    Só <input>: placeholder de <textarea> quebra linha sozinho e nunca corta.
  const clipped = []
  const c2d = document.createElement('canvas').getContext('2d')
  for (const el of document.querySelectorAll('input[placeholder], [data-clipped]')) {
    const ph = el.getAttribute('placeholder')
    if (!ph) continue
    const cs = getComputedStyle(el)
    c2d.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    const need = c2d.measureText(ph).width
      + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
    const have = el.clientWidth
    if (need > have + 1) clipped.push({ placeholder: ph, need: Math.round(need), have: Math.round(have) })
  }

  return { vw, scrollW, overflowX, offenders, containers, grids, targets, contrast, headings, images, clipped }
}

// ── driver ───────────────────────────────────────────────────────────────────
async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const report = {}

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.w, height: vp.h },
      deviceScaleFactor: 1,
      isMobile: vp.w < 500,
      hasTouch: vp.w < 500,
    })
    const page = await ctx.newPage()
    await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 })
    await page.evaluate(() => document.fonts.ready)

    // dispara todos os reveals antes de medir/ fotografar
    await page.evaluate(() => {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'))
    })
    await page.waitForTimeout(400)

    report[vp.key] = await page.evaluate(measure)
    report[vp.key].expected = EXPECTED[vp.key]

    // print de cada secao, ja revelada e estabilizada
    const sections = await page.$$('section')
    for (let i = 0; i < sections.length; i++) {
      await sections[i].scrollIntoViewIfNeeded()
      await page.waitForTimeout(1000) // reveal: 0.85s
      const name = SECTION_NAMES[i] || `section-${i + 1}`
      await sections[i].screenshot({
        path: path.join(OUT, `${vp.key}__${name}.png`),
      })
    }

    await ctx.close()
  }

  await browser.close()
  await writeFile(path.join(OUT, 'audit.json'), JSON.stringify(report, null, 2))

  // resumo no terminal
  for (const [key, d] of Object.entries(report)) {
    const exp = d.expected
    const widest = Math.max(...d.containers.map((c) => c.w), 0)
    const cols = [...new Set(d.grids.map((g) => g.cols))].sort((a, b) => a - b)
    const gridOk = cols.includes(exp.cols) && Math.max(...cols, 0) <= exp.cols
    const contOk = widest === exp.container
    console.log(`\n=== ${key} ===`)
    console.log(`  overflow horizontal : ${d.overflowX > 0 ? `SIM (${d.overflowX}px) DIVERGENTE` : 'nao ok'}`)
    console.log(`  container mais largo: ${widest}px  esperado ${exp.container}px  ${contOk ? 'ok' : 'DIVERGENTE'}`)
    console.log(`  colunas de grid     : ${cols.join(', ')}   esperado ${exp.cols}  ${gridOk ? 'ok' : 'DIVERGENTE'}`)
    console.log(`  links/botoes <44px  : ${d.targets.length}`)
    console.log(`  textos c/ contraste : ${d.contrast.length} abaixo do minimo`)
    d.contrast.slice(0, 12).forEach((c) =>
      console.log(`      ${c.ratio}:1 (min ${c.need}) ${c.size}px "${c.text}"`))
    console.log(`  h1/h2/h3            : ${d.headings.h1 || '-'}/${d.headings.h2 || '-'}/${d.headings.h3 || '-'}`)
    if (d.clipped.length) {
      console.log(`  placeholders cortados: ${d.clipped.length}`)
      d.clipped.forEach((c) => console.log(`      "${c.placeholder}" precisa ${c.need}px, tem ${c.have}px`))
    }
    const distort = d.images.filter((i) => i.distortionPct != null)
    console.log(`  imagens distorcidas : ${distort.length}`)
    distort.forEach((i) => console.log(`      ${i.src} ${i.distortionPct}%`))
    const noAlt = d.images.filter((i) => !i.alt)
    if (noAlt.length) console.log(`  imagens sem alt     : ${noAlt.length}`)
    const real = d.offenders.filter((o) => !o.clippedByAncestor)
    if (real.length) {
      console.log(`  elementos vazando   : ${real.length}`)
      real.slice(0, 5).forEach((o) => console.log(`      <${o.tag} class="${o.cls}"> left=${o.left} right=${o.right}`))
    }
  }
  console.log(`\nprints em: ${OUT}`)
  console.log(`detalhe   : ${path.join(OUT, 'audit.json')}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
