import { chromium } from 'playwright'

const BASE = 'http://localhost:8443/'
const VPS = [
  { k: '1920', w: 1920, h: 1080 },
  { k: '768', w: 768, h: 1024 },
  { k: '390', w: 390, h: 844 },
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })
for (const vp of VPS) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.w < 500 })
  const page = await ctx.newPage()
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)

  const r = await page.evaluate(() => {
    const box = (el) => {
      if (!el) return null
      const b = el.getBoundingClientRect()
      return { l: Math.round(b.left), r: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) }
    }
    const h1 = document.querySelector('h1')
    const navLogo = document.querySelector('nav a')
    const navBtn = [...document.querySelectorAll('nav a')].find((a) => a.textContent.includes('Iniciar'))
    const sec = document.querySelector('#conceito')
    const secInner = sec && sec.querySelector('div')
    const workScroll = document.querySelector('.work-scroll')
    const footer = document.querySelector('footer')
    // medida do texto real do h1 (não do bloco)
    const range = document.createRange()
    range.selectNodeContents(h1)
    const textRects = [...range.getClientRects()].map((b) => ({ l: Math.round(b.left), r: Math.round(b.right), w: Math.round(b.width) }))
    return {
      h1: box(h1), h1Lines: textRects, h1FontSize: getComputedStyle(h1).fontSize,
      navLogo: box(navLogo), navBtn: box(navBtn),
      navWrap: box(document.querySelector('nav > div')),
      sec: box(sec), secInner: box(secInner),
      workScroll: box(workScroll), footer: box(footer),
      vw: window.innerWidth,
    }
  })
  console.log(`\n=== ${vp.k} ===`)
  console.log(JSON.stringify(r, null, 1))
  await ctx.close()
}
await browser.close()
