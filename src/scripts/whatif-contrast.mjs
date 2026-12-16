// O que passa de contraste nos textos do Manifesto e do ticker?
import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
const page = await ctx.newPage()
await page.goto('http://localhost:8443/', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)

const out = await page.evaluate(() => {
  const parse = (c) => {
    c = String(c || '').trim()
    if (c.startsWith('#')) {
      let h = c.slice(1)
      if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('')
      return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16), a: h.length === 8 ? parseInt(h.slice(6,8),16)/255 : 1 }
    }
    const n = (c.match(/[\d.]+/g) || []).map(Number)
    if (n.length < 3) return null
    return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 }
  }
  const over = (fg, bg) => ({ r: fg.a*fg.r+(1-fg.a)*bg.r, g: fg.a*fg.g+(1-fg.a)*bg.g, b: fg.a*fg.b+(1-fg.a)*bg.b, a: 1 })
  const lum = (c) => { const l=[c.r,c.g,c.b].map(v=>{const x=v/255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)}); return 0.2126*l[0]+0.7152*l[1]+0.0722*l[2] }
  const ratio = (a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
  const splitArgs=(s)=>{const o=[];let d=0,c='';for(const ch of s){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&d===0){o.push(c);c=''}else c+=ch}if(c.trim())o.push(c);return o}
  const gradAt=(image,target,owner)=>{
    const open=image.indexOf('linear-gradient(');if(open<0)return null
    let d=0,end=-1
    for(let i=open+'linear-gradient('.length;i<image.length;i++){if(image[i]==='(')d++;else if(image[i]===')'){if(d===0){end=i;break}d--}}
    if(end<0)return null
    const args=splitArgs(image.slice(open+'linear-gradient('.length,end))
    const vertical=!/to\s+right|90deg/i.test(args[0]);const axis=vertical?'y':'x'
    const stops=[];const auto=[]
    for(const a of args){const t=a.trim()
      if(/^to\s/i.test(t)||/^[\d.]+deg/i.test(t)||/^(closest|farthest|side|corner)/i.test(t))continue
      const pm=t.match(/(-?\d*\.?\d+)%\s*$/);const pos=pm?parseFloat(pm[1]):null
      const col=parse(pm?t.replace(/-?\d*\.?\d+%$/,''):t)
      if(col){if(pos!=null)stops.push({p:pos,c:col});else auto.push({c:col})}}
    if(!stops.length&&auto.length)stops.push(...auto.map((s,i)=>({p:auto.length===1?0:(i/(auto.length-1))*100,c:s.c})))
    if(!stops.length)return null
    stops.sort((a,b)=>a.p-b.p)
    const or=owner.getBoundingClientRect(),tr=target.getBoundingClientRect()
    const center=axis==='y'?tr.top+tr.height/2:tr.left+tr.width/2
    const t=Math.max(0,Math.min(100,((center-(axis==='y'?or.top:or.left))/(axis==='y'?or.height:or.width))*100))
    let lo=stops[0],hi=stops[stops.length-1]
    for(let i=0;i<stops.length-1;i++){if(t>=stops[i].p&&t<=stops[i+1].p){lo=stops[i];hi=stops[i+1];break}}
    const span=hi.p-lo.p||1,k=Math.max(0,Math.min(1,(t-lo.p)/span))
    return {r:lo.c.r+(hi.c.r-lo.c.r)*k,g:lo.c.g+(hi.c.g-lo.c.g)*k,b:lo.c.b+(hi.c.b-lo.c.b)*k,a:1}
  }
  const bgOf=(el)=>{const stack=[];let n=el
    while(n){const cs=getComputedStyle(n)
      if(cs.backgroundImage&&cs.backgroundImage.includes('gradient')){const g=gradAt(cs.backgroundImage,el,n);if(g)stack.push(g)}
      const bg=parse(cs.backgroundColor);if(bg&&bg.a>0)stack.push(bg)
      n=n.parentElement}
    stack.push({r:13,g:13,b:13,a:1});let out=stack[stack.length-1]
    for(let i=stack.length-2;i>=0;i--)out=over(stack[i],out);return out}

  const CANDIDATES = {
    'escuro #0D0D0D': { r:13,g:13,b:13,a:1 },
    'creme #F4F1EC':  { r:244,g:241,b:236,a:1 },
    'branco #FFFFFF': { r:255,g:255,b:255,a:1 },
    'creme 0.85':     { r:244,g:241,b:236,a:0.85 },
  }

  const find = (needle) => [...document.querySelectorAll('p,span,div')]
    .filter((e) => e.children.length === 0 && (e.textContent || '').includes(needle))

  const targets = [
    ['05 Manifesto', 4.5], ['Porque no fim', 4.5], ['AETHER HOUSE existe', 4.5],
    ['O que fazemos', 3], ['É conectar', 3], ['É alinhar', 3], ['É tornar', 3],
    ['Identidade Visual', 4.5], ['Joinville', 4.5],
  ]

  const res = []
  for (const [needle, need] of targets) {
    for (const el of find(needle)) {
      const bg = bgOf(el)
      const cs = getComputedStyle(el)
      const size = Math.round(parseFloat(cs.fontSize))
      const row = { needle, size, bg: `rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`, need, atual: +ratio(parse(cs.color) ? over(parse(cs.color), bg) : bg, bg).toFixed(2), opts: {} }
      for (const [name, col] of Object.entries(CANDIDATES)) {
        row.opts[name] = +ratio(col, bg).toFixed(2)
      }
      res.push(row)
      break
    }
  }
  return res
})

console.log('texto'.padEnd(22), 'px'.padStart(4), ' fundo               ', 'min  ', 'atual ', ' #0D0D0D', ' creme ', ' branco', ' creme.85')
for (const r of out) {
  const ok = (v) => (v >= r.need ? String(v).padStart(6) : String(v).padStart(6) + 'x')
  console.log(
    r.needle.padEnd(22), String(r.size).padStart(4), ' ',
    r.bg.padEnd(19), String(r.need).padStart(4), ' ',
    String(r.atual).padStart(6),
    ok(r.opts['escuro #0D0D0D']), ok(r.opts['creme #F4F1EC']), ok(r.opts['branco #FFFFFF']), ok(r.opts['creme 0.85']),
  )
}
await browser.close()
