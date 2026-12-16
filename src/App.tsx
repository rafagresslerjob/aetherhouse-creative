import { useEffect, useRef, useState } from 'react'
import carpentrybrImg from './assets/carpentrybr.jpg'
import grupoSeguraImg from './assets/grupo-segura.jpg'

// ── TOKENS ───────────────────────────────────────────────────────────────────
const BG   = '#F8F7F6'
const BG2  = '#F0EEED'
const FG   = '#17130E'
const ACC  = '#FF5800'
const MUT  = '#59524D'
const BDR  = 'rgba(23,19,14,0.14)'

// ── AE MARK ──────────────────────────────────────────────────────────────────
// Heavy grotesque Æ: diagonal A leg + E with 3 bars; A-hole via evenodd.
// Geometry derived from ultra-black Æ reference (ÆTHER wordmark):
//   • Apex at 39% width; E back is ~14% wide; left leg base ~17% wide
//   • E top/bottom bars full-width of E; middle bar at 78% (shorter)
//   • A-hole top at E top-bar bottom (y=72); bottom at E mid-bar top (y=188)
function AEMark({ color = FG, height = 36 }: { color?: string; height?: number }) {
  const w = Math.round(height * (480 / 360))
  return (
    <svg viewBox="0 0 480 360" width={w} height={height}
      xmlns="http://www.w3.org/2000/svg" aria-label="AE"
      style={{ display: 'block', flexShrink: 0 }}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 8,352 L 186,8 L 472,8 L 472,72 L 252,72 L 252,188 L 424,188 L 424,236 L 252,236 L 252,296 L 472,296 L 472,352 L 90,352 Z M 168,72 L 252,72 L 252,188 L 132,188 Z"
        fill={color}
      />
    </svg>
  )
}

const DISPLAY = "'Barlow', sans-serif"
const BODY    = "'Inter', sans-serif"
const MONO    = "'JetBrains Mono', monospace"

// ── REVEAL HOOK ───────────────────────────────────────────────────────────────
function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add('in'); obs.disconnect() } },
      { threshold: 0.08 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

// ── AETHER ORB ────────────────────────────────────────────────────────────────
function AetherOrb({ opacity = 1 }: { opacity?: number }) {
  const rings = [
    { r: 50,  dir: 'CW',  dur: 26, stroke: 'rgba(23,19,14,0.08)', sw: 0.5  },
    { r: 88,  dir: 'CCW', dur: 40, stroke: 'rgba(255,88,0,0.22)',   sw: 0.8  },
    { r: 126, dir: 'CW',  dur: 55, stroke: 'rgba(23,19,14,0.07)', sw: 0.5  },
    { r: 164, dir: 'CCW', dur: 70, stroke: 'rgba(255,88,0,0.14)',    sw: 0.5  },
  ]
  return (
    <svg viewBox="0 0 400 400" className="w-full h-full" style={{ overflow: 'visible', opacity }}>
      {rings.map((ring) => (
        <circle key={ring.r} className="orb" cx="200" cy="200" r={ring.r}
          fill="none" stroke={ring.stroke} strokeWidth={ring.sw}
          style={{ transformOrigin: '200px 200px', animation: `orb${ring.dir} ${ring.dur}s linear infinite` }}
        />
      ))}
      {[{ r: 88, a: 0, s: 3.5, o: 0.8 }, { r: 88, a: 150, s: 1.8, o: 0.4 },
        { r: 126, a: 70, s: 2, o: 0.45 }, { r: 164, a: 220, s: 1.5, o: 0.3 }].map((n, i) => {
        const rad = (n.a * Math.PI) / 180
        return (
          <circle key={i} className="orb" cx={200 + n.r * Math.cos(rad)} cy={200 + n.r * Math.sin(rad)}
            r={n.s} fill={ACC} opacity={n.o}
            style={{ transformOrigin: '200px 200px', animation: `orb${i % 2 ? 'CW' : 'CCW'} 38s linear infinite` }}
          />
        )
      })}
      <circle cx="200" cy="200" r="2" fill="rgba(23,19,14,0.15)" />
      <circle cx="200" cy="200" r="0.8" fill={ACC} opacity="0.6" />
    </svg>
  )
}

// ── NAV ───────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4 md:px-12"
      style={{
        background: scrolled ? 'rgba(248,247,246,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? `1px solid ${BDR}` : '1px solid transparent',
      }}
    >
      <div className="max-w-[1280px] mx-auto flex items-center justify-between py-5">
        <a href="#" className="tap-area uppercase select-none transition-opacity duration-300 hover:opacity-70"
          style={{ fontFamily: MONO, color: FG, fontSize: '0.72rem', letterSpacing: '0.28em' }}>
          AETHER HOUSE
        </a>

        <div className="hidden lg:flex items-center gap-10">
          {['Conceito', 'Serviços', /* 'Trabalho', */ 'Sites', 'Contato'].map((l) => (
            <a key={l}
              href={`#${l.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}`}
              className="tap-area transition-colors duration-200 uppercase"
              style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.22em', color: MUT }}
              onMouseEnter={(e) => (e.currentTarget.style.color = FG)}
              onMouseLeave={(e) => (e.currentTarget.style.color = MUT)}
            >
              {l}
            </a>
          ))}
          <a href="#contato"
            className="tap-area uppercase transition-all duration-300 px-5 py-2 border rounded-full"
            style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.22em', color: ACC, borderColor: 'rgba(255,88,0,0.3)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,88,0,0.1)'; e.currentTarget.style.borderColor = ACC }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,88,0,0.3)' }}
          >
            Iniciar projeto
          </a>
        </div>

        <button className="lg:hidden shrink-0 w-11 h-11 flex flex-col items-center justify-center gap-1.5" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          {[0,1,2].map((i) => (
            <span key={i} className="block h-px transition-all duration-300"
              style={{ background: FG, width: i === 1 ? (open ? '24px' : '14px') : '24px',
                transform: open ? (i === 0 ? 'translateY(5px) rotate(45deg)' : i === 2 ? 'translateY(-5px) rotate(-45deg)' : '') : '',
                opacity: open && i === 1 ? 0 : 1 }} />
          ))}
        </button>
      </div>

      {open && (
        <div className="lg:hidden -mx-4 md:-mx-12 px-4 md:px-12 flex flex-col pb-8 gap-1"
          style={{ background: 'rgba(248,247,246,0.97)', borderTop: `1px solid ${BDR}` }}>
          {['Conceito', 'Serviços', /* 'Trabalho', */ 'Sites', 'Contato'].map((l) => (
            <a key={l}
              href={`#${l.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}`}
              className="uppercase py-3" onClick={() => setOpen(false)}
              style={{ fontFamily: MONO, fontSize: '0.7rem', letterSpacing: '0.2em', color: MUT }}
            >
              {l}
            </a>
          ))}
          <a href="#contato" onClick={() => setOpen(false)}
            className="uppercase text-center py-3.5 px-6 rounded-full"
            style={{ fontFamily: MONO, fontSize: '0.7rem', fontWeight: 500, letterSpacing: '0.2em', background: ACC, color: '#FFF' }}>
            Iniciar projeto
          </a>
        </div>
      )}
    </nav>
  )
}

// ── HERO ──────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col justify-between overflow-hidden px-4 md:px-12 pt-24 pb-10"
      style={{ background: BG }}>

      {/* Subtle gradient top-left */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 5% 0%, rgba(255,88,0,0.1) 0%, transparent 70%)' }} />

      {/* MAIN TYPE BLOCK */}
      <div className="relative z-10 max-w-[1280px] mx-auto w-full pt-10 flex-1 flex flex-col justify-center">
        <div className="mb-6">
          <span className="inline-flex items-center gap-3 uppercase"
            style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.3em', color: MUT }}>
            <span className="w-5 h-px" style={{ background: ACC, display: 'inline-block' }} />
            Brand Strategy + Identity
          </span>
        </div>

        {/* Massive display type */}
        <h1
          className="leading-none uppercase select-none"
          style={{
            fontFamily: DISPLAY,
            fontWeight: 900,
            fontSize: 'clamp(5rem, 18.5vw, 22rem)',
            letterSpacing: '-0.04em',
            color: FG,
            lineHeight: 0.87,
          }}
        >
          AETHER
          <br />
          <span style={{ color: ACC }}>HOUSE</span>
        </h1>

        {/* Sub info row */}
        <div className="mt-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <p className="max-w-sm leading-relaxed"
            style={{ fontFamily: BODY, fontSize: '0.92rem', fontWeight: 300, color: MUT, lineHeight: 1.7 }}>
            Estratégia e sensibilidade que coexistem.
            <br />Cada marca tratada como um sistema vivo.
          </p>
          <div className="flex items-center gap-5 flex-wrap">
            <a href="#trabalho"
              className="tap-area flex items-center gap-3 uppercase transition-colors duration-200 group"
              style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.2em', color: 'rgba(89,82,77,0.95)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = FG)}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(89,82,77,0.95)')}>
              Ver trabalho
              <span className="h-px transition-all duration-300 group-hover:w-12"
                style={{ width: '28px', background: ACC, display: 'inline-block' }} />
            </a>
            <a href="#contato"
              className="uppercase px-8 py-3.5 transition-all duration-300 rounded-full"
              style={{ fontFamily: MONO, fontSize: '0.65rem', fontWeight: 500, letterSpacing: '0.2em', background: ACC, color: '#FFF' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = FG; e.currentTarget.style.color = BG }}
              onMouseLeave={(e) => { e.currentTarget.style.background = ACC; e.currentTarget.style.color = '#FFF' }}>
              Iniciar projeto
            </a>
          </div>
        </div>
      </div>

      {/* Bottom metadata strip */}
      <div className="relative z-10 max-w-[1280px] mx-auto w-full pt-10 flex items-center justify-between"
        style={{ borderTop: `1px solid ${BDR}` }}>
        {['Joinville, BR', '© 2026', 'Brand Strategy + Identity'].map((item) => (
          <span key={item}
            style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.2em', color: 'rgba(89,82,77,0.9)' }}
            className="uppercase hidden md:block">
            {item}
          </span>
        ))}
        <span style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.2em', color: 'rgba(89,82,77,0.9)' }}
          className="uppercase md:hidden">
          Joinville, BR
        </span>
      </div>
    </section>
  )
}

// ── TICKER ────────────────────────────────────────────────────────────────────
function Ticker() {
  const items = ['Identidade Visual', 'Estratégia de Marca', 'Sistemas Visuais', 'Direção de Arte', 'Posicionamento', 'Brand Book', 'Naming', 'Linguagem Visual']
  const doubled = [...items, ...items]
  return (
    <div className="overflow-hidden py-4 relative"
      style={{ background: 'linear-gradient(to right, #5A0E0E, #8B1A1A 20%, #C83A18 50%, #D94E2A 75%, #C03020 100%)' }}>
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.15)' }} />
      <div className="ticker-track flex gap-10 whitespace-nowrap relative z-10" style={{ animation: 'ticker 30s linear infinite' }}>
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-10 flex-shrink-0 uppercase"
            style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.2em', color: FG }}>
            {item}
            <span aria-hidden="true" style={{ color: 'rgba(89,82,77,0.9)' }}>◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}

// ── CONCEPT ───────────────────────────────────────────────────────────────────
function Concept() {
  const ref = useReveal()
  return (
    <section id="conceito" className="px-4 md:px-12 py-32" style={{ background: BG }}>
      <div ref={ref} className="reveal max-w-[1280px] mx-auto">
        <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-4 gap-y-12 mb-16">
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.3em', color: ACC }}>
              Conceito
            </span>
          </div>
        </div>

        {/* Large pull statement */}
        <p className="leading-none mb-20"
          style={{
            fontFamily: DISPLAY,
            fontWeight: 800,
            fontSize: 'clamp(2rem, 5.5vw, 6rem)',
            letterSpacing: '-0.03em',
            color: FG,
            maxWidth: '20ch',
          }}>
          O que sustenta uma marca{' '}
          <span style={{ color: MUT, fontWeight: 300 }}>não é visível.</span>
        </p>

        <div className="grid grid-cols-4 md:grid-cols-3 gap-x-4 gap-y-8 pt-12" style={{ borderTop: `1px solid ${BDR}` }}>
          {[
            { label: 'A', title: 'Antes da forma', body: 'Um campo onde ideias ainda não são claras, mas já carregam direção. É nesse espaço que atuamos.' },
            { label: 'B', title: 'Conexão',        body: 'Não adicionamos. Conectamos o que já existe para que pensamento, forma e expressão operem juntos.' },
            { label: 'C', title: 'Alinhamento',    body: 'Uma marca só se torna forte quando tudo nela funciona como um sistema contínuo. Não como partes.' },
          ].map((item) => (
            <div key={item.label} className="col-span-4 md:col-span-1 flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 flex items-center justify-center border flex-shrink-0 uppercase"
                  style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.1em', color: ACC, borderColor: 'rgba(255,88,0,0.25)' }}>
                  {item.label}
                </span>
                <span className="uppercase" style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.05em', color: FG }}>
                  {item.title}
                </span>
              </div>
              <p style={{ fontFamily: BODY, fontSize: '0.88rem', fontWeight: 300, color: MUT, lineHeight: 1.8, paddingLeft: '2.25rem' }}>
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── SERVICES ──────────────────────────────────────────────────────────────────
const SERVICES = [
  { n: '01', title: 'Identidade Visual',   desc: 'Logo, tipografia, cor e linguagem visual como organismo único. Sistemas que se sustentam sozinhos, sem depender de contexto.', tags: ['Marca', 'Logo', 'Sistema Visual'] },
  { n: '02', title: 'Estratégia de Marca', desc: 'Posicionamento, propósito e narrativa. A fundação que dá coerência a tudo que a marca comunica antes de qualquer forma.', tags: ['Posicionamento', 'Narrativa'] },
  { n: '03', title: 'Sistemas de Marca',   desc: 'Brand books, guidelines e templates. Consistência em escala. A marca operando com clareza em qualquer contexto.', tags: ['Brand Book', 'Guidelines'] },
  { n: '04', title: 'Direção de Arte',     desc: 'Linguagem fotográfica e editorial para campanhas e canais digitais. Estética com intenção não apenas com beleza.', tags: ['Fotografia', 'Editorial'] },
]

function Services() {
  const ref = useReveal()
  const [active, setActive] = useState<number | null>(null)

  return (
    <section id="servicos" className="px-4 md:px-12 py-32" style={{ background: BG2, borderTop: `1px solid ${BDR}` }}>
      <div ref={ref} className="reveal max-w-[1280px] mx-auto">
        <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-4 gap-y-12 mb-20">
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.3em', color: ACC }}>
              Serviços
            </span>
          </div>
          <div className="md:col-span-6 lg:col-span-9">
            <h2 className="leading-none uppercase"
              style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(2.5rem, 7vw, 8rem)', letterSpacing: '-0.04em', color: FG }}>
              O que fazemos.
            </h2>
          </div>
        </div>

        {SERVICES.map((s, i) => (
          <div key={s.n}
            className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-4 gap-y-6 py-9 cursor-default transition-colors duration-200 items-start"
            style={{ borderTop: `1px solid ${BDR}`, background: active === i ? 'rgba(23,19,14,0.02)' : 'transparent' }}
            onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
            <div className="col-span-4 md:col-span-1">
              <span style={{ fontFamily: MONO, fontSize: '0.6rem', color: 'rgba(89,82,77,0.9)' }}>{s.n}</span>
            </div>
            <div className="col-span-4 md:col-span-2 lg:col-span-3">
              <h3 className="uppercase transition-colors duration-200"
                style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.01em', lineHeight: 1.2,
                  color: active === i ? ACC : FG }}>
                {s.title}
              </h3>
            </div>
            <div className="col-span-4 md:col-span-3 lg:col-span-5">
              <p style={{ fontFamily: BODY, fontSize: '0.88rem', fontWeight: 300, color: MUT, lineHeight: 1.8 }}>
                {s.desc}
              </p>
            </div>
            <div className="col-span-4 md:col-span-2 lg:col-span-3 lg:col-start-10 md:col-start-auto flex flex-row flex-wrap md:flex-col items-end md:items-end gap-2.5" style={{ direction: 'rtl', left: 'auto' as const, textAlign: 'right' as const }}>
              {s.tags.map((t) => (
                <span key={t} className="uppercase flex items-center justify-center text-center rounded-full"
                  style={{ fontFamily: MONO, fontSize: '0.58rem', letterSpacing: '0.15em', color: ACC, border: '1px solid rgba(255,88,0,0.35)', background: 'rgba(255,88,0,0.06)', minWidth: '170px', height: '34px', padding: '0 16px', lineHeight: 1, direction: 'ltr', marginLeft: 'auto', display: 'inline-flex' as const }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
        <div style={{ borderTop: `1px solid ${BDR}` }} />
      </div>
    </section>
  )
}

// ── WORK ──────────────────────────────────────────────────────────────────────
const PROJECTS = [
  { client: 'Casa Almanaque', type: 'Identidade Visual + Estratégia', year: '2025', cat: 'Gastronomia', bg: '#1A0A08', fg: '#F8F7F6', accent: ACC },
  { client: 'Vēra Studio',    type: 'Sistema de Marca Completo',      year: '2025', cat: 'Arquitetura', bg: '#0F1010', fg: '#F8F7F6', accent: '#8AB0A0' },
  { client: 'Pátio Mercado',  type: 'Identidade Visual',              year: '2025', cat: 'Varejo',      bg: '#110C0A', fg: '#F8F7F6', accent: ACC },
  { client: 'Forma Arquitetura', type: 'Estratégia + Direção de Arte', year: '2024', cat: 'Arquitetura', bg: '#0C0C0F', fg: '#F8F7F6', accent: '#6070A8' },
  { client: 'Núcleo Clínico', type: 'Identidade Visual + Brand Book', year: '2024', cat: 'Saúde',       bg: '#0A100E', fg: '#F8F7F6', accent: '#4A9A78' },
  { client: 'Bruma Editorial', type: 'Marca + Direção de Arte',       year: '2024', cat: 'Editorial',   bg: '#100F0A', fg: '#F8F7F6', accent: '#B89040' },
]

function Work() {
  const ref = useReveal()
  const scrollRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const startX = useRef(0)
  const scrollLeft = useRef(0)

  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true; startX.current = e.clientX; scrollLeft.current = scrollRef.current?.scrollLeft ?? 0
  }
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging.current || !scrollRef.current) return
    e.preventDefault()
    scrollRef.current.scrollLeft = scrollLeft.current - (e.clientX - startX.current) * 1.3
  }
  const stop = () => { dragging.current = false }

  return (
    <section id="trabalho" className="px-4 md:px-12 py-32" style={{ background: BG, borderTop: `1px solid ${BDR}` }}>
      <div ref={ref} className="reveal max-w-[1280px] mx-auto mb-14">
        <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-4 gap-y-12">
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.3em', color: ACC }}>
              Branding
            </span>
          </div>
          <div className="md:col-span-6 lg:col-span-9 flex items-end justify-between gap-6">
            <h2 className="leading-none uppercase"
              style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(2.5rem, 7vw, 8rem)', letterSpacing: '-0.04em', color: FG }}>
              Branding selecionado.
            </h2>
            <span className="mb-2 hidden md:block uppercase"
              style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.15em', color: MUT }}>
              arraste →
            </span>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="work-scroll overflow-x-auto max-w-[1280px] mx-auto"
        onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={stop} onMouseLeave={stop}>
        <div className="flex gap-3 pb-1" style={{ width: 'max-content' }}>
          {PROJECTS.map((p, i) => (
            <div key={p.client}
              className="flex-shrink-0 flex flex-col justify-between p-9 relative overflow-hidden"
              style={{ width: 'clamp(300px, 34vw, 500px)', height: '360px', background: p.bg }}>
              {/* Top row */}
              <div className="flex items-start justify-between relative z-10">
                <span style={{ fontFamily: MONO, fontSize: '0.6rem', color: 'rgba(89,82,77,0.9)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="px-3 py-1 uppercase"
                  style={{ fontFamily: MONO, fontSize: '0.55rem', letterSpacing: '0.15em', color: 'rgba(89,82,77,0.95)', border: '1px solid rgba(23,19,14,0.1)' }}>
                  {p.cat}
                </span>
              </div>

              {/* Ghost letter */}
              <div className="absolute bottom-0 right-0 select-none pointer-events-none leading-none uppercase"
                style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: '20rem', color: p.accent, opacity: 0.05, lineHeight: 0.8, transform: 'translateY(15%)' }}>
                {p.client.charAt(0)}
              </div>

              {/* Bottom info */}
              <div className="flex flex-col gap-2 relative z-10">
                <div className="w-6 h-0.5" style={{ background: p.accent }} />
                <h3 className="leading-tight uppercase"
                  style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(1.4rem, 2.8vw, 2.2rem)', letterSpacing: '-0.03em', color: p.fg }}>
                  {p.client}
                </h3>
                <p className="uppercase" style={{ fontFamily: MONO, fontSize: '0.58rem', letterSpacing: '0.12em', color: 'rgba(89,82,77,0.95)' }}>
                  {p.type} {p.year}
                </p>
              </div>
            </div>
          ))}

          {/* End CTA card */}
          <div className="flex-shrink-0 flex items-center justify-center"
            style={{ width: '220px', height: '360px', border: `1px dashed ${BDR}` }}>
            <a href="#contato" className="flex flex-col items-center gap-4 text-center">
              <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.18em', color: MUT }}>
                Próximo<br />projeto
              </span>
              <span className="w-10 h-10 flex items-center justify-center border rounded-full transition-colors duration-300"
                style={{ borderColor: BDR, color: MUT, fontSize: '0.9rem' }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = ACC; e.currentTarget.style.color = ACC }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = BDR; e.currentTarget.style.color = MUT }}>
                →
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── SITES ────────────────────────────────────────────────────────────────────
// Portfólio de sites entregues, separado do "Trabalho" (identidade de marca).
//
// PRA ADICIONAR UM PROJETO NOVO: inserir um objeto neste array. O layout
// alterna imagem/texto sozinho (linhas pares = imagem à esquerda), então não
// precisa mexer em mais nada. Campos:
//   url       endereço do site no ar. Deixe '' enquanto não houver domínio:
//             o link "Ver site" some automaticamente.
//   accent    cor por projeto, usada na barra de destaque.
//   image     recorte do topo do site, 1280x800 (16:10). Guardar em src/assets.
//   details   as seções que abrem no botão "Saber mais". Cada uma tem label e
//             text, e você decide quantas existem por projeto: pode ter 1 ou 8,
//             em ordem diferente de um projeto para outro. Adicionar uma seção
//             = adicionar um objeto. Se o array vier vazio, o botão some.
const SITES = [
  {
    client: 'Carpentrybr',
    url: '',
    cat: 'Marcenaria de alto padrão',
    year: '2026',
    role: 'Design + Desenvolvimento',
    desc: 'Marcenaria e ambientes sob medida em Joinville. O site conduz do briefing à montagem em etapas claras, abre vitrine de ambientes e fecha o contato pelo WhatsApp. Editorial em serifa e paleta em madeira, na mesma sobriedade do produto.',
    scope: ['Direção de arte', 'UI/UX', 'Front-end'],
    accent: '#B87333',
    image: carpentrybrImg,
    details: [
      {
        label: 'Contexto',
        text: 'Marcenaria de alto padrão em Joinville, com oficina própria e produção sob medida. O valor do trabalho só se entende no acabamento, e quem chegava por busca online não tinha como ver isso antes de ir até a fábrica.',
      },
      {
        label: 'Estrutura',
        text: 'Página única que segue a ordem da venda real: essência, soluções, processo em quatro etapas (briefing, desenvolvimento em 3D, fabricação técnica e montagem), vitrine de ambientes e contato. O visitante entende o método antes de pedir orçamento.',
      },
      {
        label: 'Decisões de design',
        text: 'Serifa editorial para a marca e para os textos longos, monoespaçada nos rótulos, e paleta tirada da própria matéria-prima: madeira, linho e pedra sobre fundo neutro.',
      },
      {
        label: 'Tecnologia',
        text: 'HTML, CSS e JavaScript, sem framework. Página leve, pensada primeiro para o celular, onde está a maior parte dos acessos.',
      },
    ],
  },
  {
    client: 'Grupo Segura',
    url: '',
    cat: 'Segurança e monitoramento',
    year: '2026',
    role: 'Design + Desenvolvimento',
    desc: 'Operação de vídeo monitoramento e vigilância com central própria desde a década de 1990. Reorganizamos uma oferta ampla em três pilares e separamos a leitura de risco por segmento, dando peso à central 24h, que é o diferencial real da marca.',
    scope: ['Direção de arte', 'UI/UX', 'Front-end'],
    accent: '#2D5BD1',
    image: grupoSeguraImg,
    details: [
      {
        label: 'Contexto',
        text: 'Operadora de segurança com central própria e atuação desde a década de 1990. A oferta cobria muitos segmentos ao mesmo tempo, e uma página genérica não dava conta de explicar cada tipo de operação.',
      },
      {
        label: 'Estrutura',
        text: 'Conteúdo organizado em três pilares de tecnologia, com a leitura de risco separada por segmento: indústrias, condomínios, residências, comércio, hotelaria e varejo. Cada visita entra pelo caminho do próprio negócio.',
      },
      {
        label: 'Decisões de design',
        text: 'Fundo escuro para sustentar a leitura de monitoramento contínuo, azul como cor de operação e a central 24h levada a primeiro plano como diferencial, e não como nota de rodapé.',
      },
      {
        label: 'Tecnologia',
        text: 'HTML, CSS e JavaScript, sem framework. Página longa com carregamento progressivo das imagens para não pesar na conexão.',
      },
    ],
  },
]

function SiteScroll({ image, client }: { image: string; client: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const startY = useRef(0)
  const scrollTop = useRef(0)

  const set = (t: number) => {
    const el = ref.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    el.scrollTop = Math.max(0, Math.min(max, t))
  }

  const onWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault()
    set((ref.current?.scrollTop ?? 0) + e.deltaY)
  }
  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true
    startY.current = e.clientY
    scrollTop.current = ref.current?.scrollTop ?? 0
    e.currentTarget.style.cursor = 'grabbing'
  }
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging.current) return
    e.preventDefault()
    set(scrollTop.current - (e.clientY - startY.current))
  }
  const stop = () => {
    dragging.current = false
    if (ref.current) ref.current.style.cursor = 'grab'
  }

  return (
    <div
      ref={ref}
      className="site-scroll overflow-y-auto"
      style={{ aspectRatio: '16 / 13', overscrollBehavior: 'contain', cursor: 'grab' }}
      onWheel={onWheel}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={stop}
      onMouseLeave={stop}
    >
      <img src={image} alt={`Site ${client}`} loading="lazy" decoding="async" draggable={false}
        className="block select-none w-full"
        style={{ pointerEvents: 'none' }} />
    </div>
  )
}

function Sites() {
  const ref = useReveal()
  // Um boolean por projeto: cada botão controla só o seu, e vários podem
  // ficar abertos ao mesmo tempo.
  const [open, setOpen] = useState<boolean[]>(() => SITES.map(() => false))
  const toggle = (i: number) =>
    setOpen((prev) => prev.map((v, k) => (k === i ? !v : v)))

  return (
    <section id="sites" className="px-4 md:px-12 py-32" style={{ background: BG, borderTop: `1px solid ${BDR}` }}>
      {/* O reveal fica só no cabeçalho: a lista é longa e cresce a cada
          projeto novo, e um IntersectionObserver com threshold 0.08 nunca
          dispararia num bloco muito maior que a viewport. */}
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div ref={ref} className="reveal grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-4 gap-y-12 mb-20 md:mb-28">
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.3em', color: ACC }}>
              Sites
            </span>
          </div>
          <div className="md:col-span-6 lg:col-span-9 flex items-end justify-between gap-6">
            <h2 className="leading-none uppercase"
              style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(2.5rem, 7vw, 8rem)', letterSpacing: '-0.04em', color: FG }}>
              Sites no ar.
            </h2>
            <span className="mb-2 hidden md:block uppercase"
              style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.15em', color: MUT }}>
              {SITES.length} {SITES.length === 1 ? 'projeto' : 'projetos'}
            </span>
          </div>
        </div>

        {/* Lista de projetos */}
        <div className="flex flex-col gap-24 md:gap-32">
          {SITES.map((s, i) => {
            const flip = i % 2 === 1
            const isOpen = open[i]
            return (
              <article key={s.client}>
                <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-4 gap-y-10 md:gap-y-14 items-center">

                  {/* Navegador com o print do site */}
                  <div className={`col-span-4 lg:col-span-7 ${flip ? 'md:order-2' : ''}`}>
                    <div className="group" style={{ border: `1px solid ${BDR}`, background: BG2 }}>
                      <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: `1px solid ${BDR}` }}>
                        <div className="flex gap-1.5 flex-shrink-0">
                          {[0, 1, 2].map((n) => (
                            <span key={n} className="w-2 h-2 rounded-full" style={{ background: 'rgba(23,19,14,0.14)' }} />
                          ))}
                        </div>
                        <div className="flex-1 flex justify-center min-w-0">
                          <span className="px-3 py-1 rounded-full uppercase truncate max-w-full"
                            style={{ fontFamily: MONO, fontSize: '0.55rem', letterSpacing: '0.1em', color: MUT, background: BG, border: `1px solid ${BDR}` }}>
                            {s.url || s.client.toLowerCase()}
                          </span>
                        </div>
                        <div className="w-9 flex-shrink-0" />
                      </div>
                      <SiteScroll image={s.image} client={s.client} />
                    </div>
                  </div>

                  {/* Texto do projeto */}
                  <div className={`col-span-4 lg:col-span-5 ${flip ? 'md:order-1' : ''}`}>
                    <div className="flex flex-col gap-5">
                      <div className="flex items-center gap-4">
                        <span style={{ fontFamily: MONO, fontSize: '0.6rem', color: 'rgba(89,82,77,0.9)' }}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="w-8 h-0.5 flex-shrink-0" style={{ background: s.accent }} />
                        <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.55rem', letterSpacing: '0.18em', color: MUT }}>
                          {s.cat}
                        </span>
                      </div>

                      <h3 className="leading-none uppercase"
                        style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(1.9rem, 3.6vw, 3.2rem)', letterSpacing: '-0.03em', color: FG }}>
                        {s.client}
                      </h3>

                      <p className="uppercase" style={{ fontFamily: MONO, fontSize: '0.55rem', letterSpacing: '0.12em', color: 'rgba(89,82,77,0.95)' }}>
                        {s.role} {s.year}
                      </p>

                      <p style={{ fontFamily: BODY, fontSize: '0.88rem', fontWeight: 300, color: MUT, lineHeight: 1.8 }}>
                        {s.desc}
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {s.scope.map((tag) => (
                          <span key={tag} className="uppercase inline-flex items-center justify-center text-center rounded-full"
                            style={{ fontFamily: MONO, fontSize: '0.5rem', letterSpacing: '0.15em', color: ACC, border: '1px solid rgba(255,88,0,0.35)', background: 'rgba(255,88,0,0.06)', minWidth: '140px', height: '32px', padding: '0 14px', lineHeight: 1 }}>
                            {tag}
                          </span>
                        ))}
                      </div>

                      {s.url && (
                        <a href={s.url} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 self-start uppercase mt-1 transition-colors duration-300"
                          style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.18em', color: ACC }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = FG)}
                          onMouseLeave={(e) => (e.currentTarget.style.color = ACC)}>
                          Ver site →
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Botão de detalhes: some quando o projeto não tem seções */}
                {s.details.length > 0 && (
                  <div className="mt-9">
                    <button
                      type="button"
                      onClick={() => toggle(i)}
                      aria-expanded={isOpen}
                      aria-controls={`site-detalhes-${i}`}
                      className="inline-flex items-center gap-3 uppercase px-5 py-3.5 transition-colors duration-300 rounded-full"
                      style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.18em', color: FG, border: `1px solid ${BDR}` }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = ACC; e.currentTarget.style.color = ACC }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = BDR; e.currentTarget.style.color = FG }}>
                      <span aria-hidden="true"
                        className="inline-flex items-center justify-center w-3.5 h-3.5 transition-transform duration-300"
                        style={{ border: '1px solid currentColor', fontSize: '0.7rem', lineHeight: 1, transform: isOpen ? 'rotate(45deg)' : 'none' }}>
                        +
                      </span>
                      {isOpen ? 'Fechar detalhes' : 'Saber mais'}
                    </button>
                  </div>
                )}

                {/* Seções individuais do projeto */}
                {isOpen && (
                  <div id={`site-detalhes-${i}`}
                    className="detail-open mt-8 pt-10 grid grid-cols-4 gap-x-4 gap-y-9"
                    style={{ borderTop: `1px solid ${BDR}` }}>
                    {s.details.map((d, di) => (
                      <div key={di} className="col-span-4 sm:col-span-2 xl:col-span-1 flex flex-col gap-3">
                        <span className="uppercase"
                          style={{ fontFamily: MONO, fontSize: '0.55rem', letterSpacing: '0.2em', color: s.accent }}>
                          {d.label}
                        </span>
                        <p style={{ fontFamily: BODY, fontSize: '0.85rem', fontWeight: 300, color: 'rgba(23,19,14,0.68)', lineHeight: 1.85 }}>
                          {d.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ── MANIFESTO ────────────────────────────────────────────────────────────────
function Manifesto() {
  const ref = useReveal()
  return (
    <section className="px-4 md:px-12 py-36 relative overflow-hidden"
      style={{ background: '#F8F7F6' }}>

      {/* Ghost orb */}
      <div className="absolute -right-24 -bottom-24 pointer-events-none hidden md:block"
        style={{ width: '55vw', height: '55vw', maxWidth: '650px', maxHeight: '650px', opacity: 0.06 }}>
        <AetherOrb />
      </div>

      {/* Ghost text */}
      <div className="absolute bottom-0 right-0 select-none pointer-events-none leading-none uppercase hidden md:block"
        style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: '28vw', letterSpacing: '-0.05em', color: '#17130E', opacity: 0.08, lineHeight: 0.8 }}>
        AH
      </div>

      <div ref={ref} className="reveal max-w-[1280px] mx-auto relative z-10">
        <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-4 gap-y-12 mb-20">
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.3em', color: '#17130E' }}>
              Manifesto
            </span>
          </div>
        </div>

        <div className="space-y-8 max-w-5xl mb-20">
          {[
            ['O que fazemos não é adicionar.', 'É conectar.'],
            ['Não é ampliar.',                 'É alinhar.'],
            ['Não é transformar em algo novo.', 'É tornar coerente o que já existe.'],
          ].map(([a, b], i) => (
            <div key={i}>
              <p className="leading-none"
                style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 'clamp(1.8rem, 4vw, 4.5rem)', letterSpacing: '-0.03em', color: '#17130E' }}>
                {a}
              </p>
              <p className="leading-none"
                style={{ fontFamily: DISPLAY, fontWeight: 300, fontSize: 'clamp(1.8rem, 4vw, 4.5rem)', letterSpacing: '-0.03em', color: 'rgba(89,82,77,0.9)' }}>
                {b}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-4 md:grid-cols-2 gap-x-4 gap-y-10 pt-12"
          style={{ borderTop: '1px solid rgba(23,19,14,0.16)' }}>
          <p className="col-span-4 md:col-span-1" style={{ fontFamily: BODY, fontSize: '0.88rem', fontWeight: 300, color: '#17130E', lineHeight: 1.8 }}>
            Porque no fim, uma marca não se sustenta pelo que mostra
            mas pelo que mantém tudo unido.
          </p>
          <p className="col-span-4 md:col-span-1 uppercase" style={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.12em', fontWeight: 500, color: '#17130E' }}>
            AETHER HOUSE existe nesse nível.
          </p>
        </div>
      </div>
    </section>
  )
}

// ── CONTACT ───────────────────────────────────────────────────────────────────
function Contact() {
  const ref = useReveal()
  const [f, setF] = useState({ name: '', email: '', company: '', message: '' })
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }))
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Honeypot contra spam. Humano algum preenche um campo invisível.
  const [website, setWebsite] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (sending) return
    setSending(true)
    setError(null)
    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, website }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setSent(true)
    } catch {
      setError('Não foi possível enviar agora. Tente de novo ou chame no WhatsApp.')
    } finally {
      setSending(false)
    }
  }

  const input: React.CSSProperties = {
    background: 'transparent', border: 'none',
    borderBottom: `1px solid ${BDR}`, color: FG,
    fontFamily: BODY, fontSize: '0.92rem', fontWeight: 300,
    padding: '12px 0', outline: 'none', width: '100%',
  }

  return (
    <section id="contato" className="px-4 md:px-12 py-32 relative" style={{ background: BG }}>
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(to right, #4A0C0C, #D94E2A, transparent)' }} />

      <div ref={ref} className="reveal max-w-[1280px] mx-auto">
        <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-4 gap-y-16">
          <div className="col-span-4 md:col-span-3 lg:col-span-5 flex flex-col gap-10">
            <div className="flex flex-col gap-4">
              <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.65rem', letterSpacing: '0.3em', color: ACC }}>
                Contato
              </span>
              <h2 className="leading-none uppercase"
                style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 'clamp(2.5rem, 5.5vw, 6.5rem)', letterSpacing: '-0.04em', color: FG }}>
                Vamos<br />começar.
              </h2>
            </div>
            <p style={{ fontFamily: BODY, fontSize: '0.88rem', fontWeight: 300, color: MUT, lineHeight: 1.8, maxWidth: '34ch' }}>
              Conte sobre o seu projeto. Vamos entender onde você está,
              onde quer chegar e o que é necessário para fazer essa transição acontecer.
            </p>
            <div className="flex flex-col gap-5">
              {[
                { label: 'Email',    value: 'aetherhousecriative@gmail.com', href: 'mailto:aetherhousecriative@gmail.com' },
                { label: 'WhatsApp', value: '+55 47 99116-5910',             href: 'https://wa.me/5547991165910' },
                { label: 'Instagram', value: '@aetherhouse',                href: undefined },
                { label: 'Base',     value: 'Joinville, BR',                 href: undefined },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-6">
                  <span className="uppercase w-24 flex-shrink-0"
                    style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.2em', color: 'rgba(89,82,77,0.9)' }}>
                    {item.label}
                  </span>
                  {item.href ? (
                    <a href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="tap-area transition-colors duration-200"
                      style={{ fontFamily: BODY, fontSize: '0.88rem', fontWeight: 300, color: MUT }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = FG)}
                      onMouseLeave={(e) => (e.currentTarget.style.color = MUT)}>
                      {item.value}
                    </a>
                  ) : (
                    <span style={{ fontFamily: BODY, fontSize: '0.88rem', fontWeight: 300, color: MUT }}>
                      {item.value}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* WhatsApp CTA mt-auto fixa o base do botão na base da coluna */}
            <a href="https://wa.me/5547991165910" target="_blank" rel="noopener noreferrer"
              className="uppercase inline-flex items-center gap-3 self-start mt-auto transition-all duration-300 px-8 py-3.5 rounded-full"
              style={{ fontFamily: MONO, fontSize: '0.65rem', fontWeight: 500, letterSpacing: '0.2em', background: ACC, color: '#FFF' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = FG; e.currentTarget.style.color = BG }}
              onMouseLeave={(e) => { e.currentTarget.style.background = ACC; e.currentTarget.style.color = '#FFF' }}>
              Falar no WhatsApp →
            </a>
          </div>

          <div className="col-span-4 md:col-span-5 lg:col-span-7 flex flex-col">
            {sent ? (
              <div className="flex-1 flex flex-col justify-center"
                style={{ border: `1px solid ${BDR}`, padding: '3.5rem', minHeight: '400px' }}>
                <div className="w-10 h-0.5 mb-8" style={{ background: ACC }} />
                <p className="mb-4 uppercase leading-tight"
                  style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: '2.5rem', letterSpacing: '-0.03em', color: FG }}>
                  Mensagem recebida.
                </p>
                <p style={{ fontFamily: BODY, fontSize: '0.88rem', fontWeight: 300, color: MUT }}>
                  Retornaremos em breve.
                </p>
              </div>
            ) : (
              <form onSubmit={submit}
                className="flex-1 flex flex-col"
                style={{ border: `1px solid ${BDR}`, padding: '3.5rem', background: BG2 }}>
                {/* Honeypot: invisível para humanos, atrai bots de spam */}
                <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)}
                  name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
                  style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }} />
                <div className="space-y-8">
                  <div className="grid grid-cols-4 gap-x-4 gap-y-8">
                    {[
                      { k: 'name', label: 'Nome', ph: 'Seu nome', type: 'text' },
                      { k: 'company', label: 'Empresa', ph: 'Nome da marca', type: 'text' },
                    ].map((field) => (
                      <div key={field.k} className="col-span-4 sm:col-span-2">
                        <label className="uppercase block mb-3"
                          style={{ fontFamily: MONO, fontSize: '0.58rem', letterSpacing: '0.2em', color: MUT }}>
                          {field.label}
                        </label>
                        <input type={field.type} value={f[field.k as keyof typeof f]}
                          onChange={set(field.k as keyof typeof f)} placeholder={field.ph} style={input} />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="uppercase block mb-3"
                      style={{ fontFamily: MONO, fontSize: '0.58rem', letterSpacing: '0.2em', color: MUT }}>
                      Email
                    </label>
                    <input type="email" value={f.email} onChange={set('email')} placeholder="seu@email.com" style={input} required />
                  </div>
                  <div>
                    <label className="uppercase block mb-3"
                      style={{ fontFamily: MONO, fontSize: '0.58rem', letterSpacing: '0.2em', color: MUT }}>
                      Sobre o projeto
                    </label>
                    <textarea value={f.message} onChange={set('message')} rows={5}
                      placeholder="Conte onde está sua marca e o que precisa acontecer..."
                      style={{ ...input, resize: 'none' }} required />
                  </div>
                </div>
                {error && (
                  <p className="uppercase mt-6 leading-relaxed"
                    style={{ fontFamily: MONO, fontSize: '0.58rem', letterSpacing: '0.15em', color: ACC }}>
                    {error}
                  </p>
                )}
                <button type="submit" disabled={sending}
                  className="mt-auto w-full py-4 uppercase transition-all duration-300 disabled:cursor-not-allowed rounded-full"
                  style={{
                    fontFamily: MONO, fontSize: '0.65rem', fontWeight: 500, letterSpacing: '0.2em',
                    background: sending ? 'transparent' : ACC,
                    color: sending ? MUT : '#FFF',
                    border: sending ? `1px solid ${BDR}` : 'none',
                  }}
                  onMouseEnter={(e) => { if (!sending) { e.currentTarget.style.background = FG; e.currentTarget.style.color = BG } }}
                  onMouseLeave={(e) => { if (!sending) { e.currentTarget.style.background = ACC; e.currentTarget.style.color = '#FFF' } }}>
                  {sending ? 'Enviando...' : 'Enviar mensagem →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

// ── FOOTER ────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="px-4 md:px-12 py-8"
      style={{ background: BG, borderTop: `1px solid ${BDR}` }}>
      <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <span className="uppercase" style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.28em', color: MUT }}>
          AETHER HOUSE
        </span>
        <span style={{ fontFamily: MONO, fontSize: '0.6rem', color: 'rgba(89,82,77,0.9)' }}>
          © 2026 Brand Strategy + Identity
        </span>
        <div className="flex items-center gap-6">
          {['Instagram', 'LinkedIn', 'Behance'].map((s) => (
            <a key={s} href="#" className="tap-area uppercase transition-colors duration-200"
              style={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.15em', color: 'rgba(89,82,77,0.95)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = ACC)}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(89,82,77,0.95)')}>
              {s}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <div style={{ background: BG, color: FG, minHeight: '100%' }}>
      <Nav />
      <Hero />
      {/* <Ticker /> — faixa oculta */}
      <Concept />
      <Services />
      {/* <Work /> — seção oculta: sem trabalho selecionado ainda */}
      <Sites />
      <Manifesto />
      <Contact />
      <Footer />
    </div>
  )
}
