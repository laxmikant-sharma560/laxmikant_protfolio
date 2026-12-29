import { sitting, style } from './photos.js';
import { poster, finalFrame } from './poster.js';
import { useEffect, useRef, useState } from 'react'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (p, a, b) => clamp((p - a) / (b - a))
const lerp = (a, b, t) => a + (b - a) * t

const skills = [
  ['Python', 'Core language · OOP · scripting'],
  ['Django', 'Web apps · ORM · auth'],
  ['React', 'Components · hooks · UI'],
  ['REST APIs', 'Design · JSON · integration'],
  ['MySQL', 'Queries · schema design'],
  ['PostgreSQL', 'Relational data · joins'],
  ['JavaScript', 'ES6+ · DOM · async'],
  ['Pandas', 'Data cleaning · analysis'],
]

const projects = [
  {
    title: 'E-Commerce Website',
    tag: 'Amazon-style storefront',
    text: 'Product listing, cart flow and a responsive shopping interface built with modern front-end patterns.',
    stack: ['React', 'JavaScript', 'CSS'],
  },
  {
    title: 'Car Rental System',
    tag: 'Booking workflow',
    text: 'Browse cars, check availability and manage rental bookings through a clean, database-backed flow.',
    stack: ['Python', 'Django', 'MySQL'],
  },
  {
    title: 'Portfolio Website',
    tag: 'This site',
    text: 'A scroll-driven cinematic portfolio — walk in, sit down, start working. Built with React and pure CSS animation.',
    stack: ['React', 'Vite', 'Tailwind'],
  },
  {
    title: 'Management System',
    tag: 'CRUD application',
    text: 'Full create-read-update-delete management app with MySQL storage and an admin-friendly interface.',
    stack: ['Django', 'MySQL', 'Bootstrap'],
  },
]

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in')),
      { threshold: 0.15 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

export default function App() {
  const trackRef = useRef(null)
  const canvasRef = useRef(null)
  const imagesRef = useRef([])
  const progressRef = useRef({ target: 0, smooth: 0 })
  const [p, setP] = useState(0)
  const [loaded, setLoaded] = useState(0)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useReveal()

  // Code-split: 2.2MB frames load after first paint; poster shows instantly.
  useEffect(() => {
    if (reduced) return
    let cancelled = false
    import('./frames.js').then(({ frames }) => {
      if (cancelled) return
      const imgs = frames.map((src) => { const im = new Image(); im.src = src; return im })
      imagesRef.current = imgs
      let done = 0
      imgs.forEach((im) => {
        const fin = () => { done += 1; if (!cancelled) setLoaded(done / imgs.length) }
        if (im.complete) fin(); else { im.onload = fin; im.onerror = fin }
        im.decode?.().catch(() => {})
      })
    }).catch(() => {})
    return () => { cancelled = true }
  }, [reduced])

  // Scroll-scrub loop: lerp smoothed progress toward target, draw cover-fit frame.
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let raf = 0
    let lastIdx = -1
    const draw = (idx) => {
      const imgs = imagesRef.current
      let im = imgs[idx]
      if (!im?.complete || !im.naturalWidth) {
        // nearest loaded frame fallback
        for (let d = 1; d < imgs.length; d++) {
          const a = imgs[idx - d], b = imgs[idx + d]
          if (a?.complete && a.naturalWidth) { im = a; break }
          if (b?.complete && b.naturalWidth) { im = b; break }
        }
      }
      if (!im?.complete || !im.naturalWidth) return
      const cw = canvas.width, ch = canvas.height
      const scale = Math.max(cw / im.naturalWidth, ch / im.naturalHeight)
      const w = im.naturalWidth * scale, h = im.naturalHeight * scale
      // focal point slightly right of centre so he stays in frame on portrait crops
      const x = (cw - w) * 0.62, y = (ch - h) * 0.5
      ctx.fillStyle = '#070812'; ctx.fillRect(0, 0, cw, ch)
      ctx.drawImage(im, x, y, w, h)
    }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      lastIdx = -1
    }
    resize()
    window.addEventListener('resize', resize)
    if (reduced) {
      const im = new Image(); im.src = finalFrame
      im.onload = () => { imagesRef.current = [im]; draw(0) }
      setP(1)
      return () => window.removeEventListener('resize', resize)
    }
    const tick = () => {
      const el = trackRef.current
      if (el) {
        const total = el.offsetHeight - window.innerHeight
        progressRef.current.target = total > 0 ? clamp(-el.getBoundingClientRect().top / total) : 0
      }
      const pr = progressRef.current
      pr.smooth += (pr.target - pr.smooth) * 0.085
      if (Math.abs(pr.target - pr.smooth) < 0.0004) pr.smooth = pr.target
      const n = imagesRef.current.length
      if (n) {
        const idx = Math.round(pr.smooth * (n - 1))
        if (idx !== lastIdx) { draw(idx); lastIdx = idx }
      }
      setP((prev) => (Math.abs(prev - pr.smooth) > 0.0015 ? pr.smooth : prev))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [reduced, loaded > 0])

  const stageText = (a, b) => ({
    opacity: seg(p, a, a + 0.05) * (1 - seg(p, b - 0.04, b)),
    transform: `translateY(${lerp(28, -16, seg(p, a, b))}px)`,
    pointerEvents: 'none',
  })
  const wave = seg(p, 0.82, 0.94)

  return (
    <div className="bg-[#070812] text-slate-100 antialiased overflow-x-clip selection:bg-violet-500/60">
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 backdrop-blur-md bg-[#070812]/60 border-b border-white/5">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <a href="#top" className="font-bold tracking-tight text-lg">
            Laxmikant<span className="text-violet-400">.</span>
          </a>
          <div className="hidden gap-7 text-sm text-slate-300 sm:flex">
            <a className="hover:text-white" href="#about">About</a>
            <a className="hover:text-white" href="#skills">Skills</a>
            <a className="hover:text-white" href="#experience">Experience</a>
            <a className="hover:text-white" href="#projects">Projects</a>
          </div>
          <a href="#contact" className="rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500 transition">
            Hire me
          </a>
        </nav>
        <div className="h-0.5 bg-violet-500 origin-left" style={{ transform: `scaleX(${p})` }} />
      </header>

      {/* ── Cinematic scroll-scrub hero (reel-style) ─────────── */}
      <section id="top" ref={trackRef} className="hero-track relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#070812]">
          <img src={poster} alt="" aria-hidden="true" className="hero-poster" style={{ opacity: loaded > 0.02 ? 0 : 1 }} />
          <canvas ref={canvasRef} className="hero-canvas" aria-label="Laxmikant Sharma walks in, sits at his desk, works on a laptop and waves hello as you scroll" role="img" />
          <div className="hero-scrim" aria-hidden="true" />
          {loaded > 0 && loaded < 1 && (
            <div className="hero-loading" aria-hidden="true"><i style={{ width: `${Math.round(loaded * 100)}%` }} /></div>
          )}

          <div className="hero-copy">
            <div className="stage-copy" style={stageText(0, 0.3)}>
              <p className="eyebrow">Scroll down — I am walking in</p>
              <h1 className="hero-title">Hi, I am<br /><span className="grad">Laxmikant Sharma</span></h1>
            </div>
            <div className="stage-copy" style={stageText(0.32, 0.55)}>
              <p className="eyebrow">Take a seat</p>
              <h2 className="hero-title">Python Full Stack<br /><span className="grad">Developer · Indore</span></h2>
            </div>
            <div className="stage-copy" style={stageText(0.57, 0.8)}>
              <p className="eyebrow">Now, to work</p>
              <h2 className="hero-title">I build web apps<br />with <span className="grad">Python &amp; React</span></h2>
              <p className="hero-sub">Django · REST APIs · MySQL · PostgreSQL</p>
            </div>
            <div className="stage-copy" style={{ opacity: wave, transform: `translateY(${lerp(28, 0, wave)}px)`, pointerEvents: wave > 0.6 ? 'auto' : 'none' }}>
              <p className="eyebrow">Hello! 👋</p>
              <h2 className="hero-title">Let&rsquo;s build<br /><span className="grad">something great</span></h2>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#projects" className="btn-primary">View my work</a>
                <a href="#contact" className="btn-ghost">Contact me</a>
              </div>
            </div>
          </div>

          <div className="scroll-cue" style={{ opacity: 1 - seg(p, 0.04, 0.14) }}>
            <span className="mouse"><i /></span> Scroll
          </div>
          <div className="stage-dots" aria-hidden="true">
            {[0.12, 0.43, 0.68, 0.9].map((t) => (
              <i key={t} className={p >= t - 0.1 ? 'on' : ''} />
            ))}
          </div>
        </div>
      </section>

      {/* ── About ─────────────────────────────────────────────── */}
      <section id="about" className="section">
        <div className="reveal grid items-center gap-10 md:grid-cols-[1fr_360px]">
          <div>
            <p className="eyebrow">About me</p>
            <h2 className="section-title">Developer first.<br />Learner always.</h2>
            <p className="mt-5 leading-relaxed text-slate-300">
              I am a 2026 B.Tech Computer Science graduate from IPS Academy, Indore, with hands-on
              internship experience building Python and Django web applications, REST APIs and React
              interfaces — plus data analysis work with Pandas. I like turning ideas into working,
              database-backed products and I am looking for my first full-time developer role.
            </p>
            <div className="mt-7 grid grid-cols-3 gap-4 text-center">
              {[['2', 'Internships'], ['4+', 'Projects'], ['2026', 'B.Tech CSE']].map(([n, l]) => (
                <div key={l} className="stat"><strong>{n}</strong><span>{l}</span></div>
              ))}
            </div>
          </div>
          <img src={sitting} alt="Portrait of Laxmikant Sharma" className="about-photo" loading="lazy" />
        </div>
      </section>

      {/* ── Skills ────────────────────────────────────────────── */}
      <section id="skills" className="section">
        <div className="reveal">
          <p className="eyebrow">Skills</p>
          <h2 className="section-title">My toolbox</h2>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map(([name, desc], i) => (
            <article key={name} className="card reveal" style={{ transitionDelay: `${i * 60}ms` }}>
              <h3 className="text-lg font-bold">{name}</h3>
              <p className="mt-1 text-sm text-slate-400">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Experience ────────────────────────────────────────── */}
      <section id="experience" className="section">
        <div className="reveal">
          <p className="eyebrow">Experience</p>
          <h2 className="section-title">Where I have worked</h2>
        </div>
        <div className="timeline mt-10">
          <article className="card reveal">
            <p className="text-sm font-semibold text-violet-300">Feb 2026 — Apr 2026</p>
            <h3 className="mt-1 text-xl font-bold">Data Analyst Intern · Unified Mentor</h3>
            <p className="mt-2 text-slate-300">Data cleaning, analysis and reporting with Pandas — turning raw data into clear, decision-ready insights.</p>
          </article>
          <article className="card reveal">
            <p className="text-sm font-semibold text-violet-300">Dec 2024 — Jun 2025</p>
            <h3 className="mt-1 text-xl font-bold">Python Full Stack Developer Intern · Annova Solutions</h3>
            <p className="mt-2 text-slate-300">Built Python and Django web applications with RESTful APIs, React front ends, MySQL/PostgreSQL databases, Git and Agile workflows.</p>
          </article>
          <article className="card reveal">
            <p className="text-sm font-semibold text-violet-300">2022 — 2026</p>
            <h3 className="mt-1 text-xl font-bold">B.Tech, Computer Science · IPS Academy, Indore</h3>
            <p className="mt-2 text-slate-300">Institute of Engineering and Science. Graduated 2026 with a focus on software development and data.</p>
          </article>
        </div>
      </section>

      {/* ── Projects ──────────────────────────────────────────── */}
      <section id="projects" className="section">
        <div className="reveal">
          <p className="eyebrow">Projects</p>
          <h2 className="section-title">Things I have built</h2>
        </div>
        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {projects.map((pr, i) => (
            <article key={pr.title} className="card project reveal" style={{ transitionDelay: `${i * 70}ms` }}>
              <p className="text-sm font-semibold text-fuchsia-300">{pr.tag}</p>
              <h3 className="mt-1 text-2xl font-bold">{pr.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-300">{pr.text}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {pr.stack.map((s) => <span key={s} className="chip">{s}</span>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Contact ───────────────────────────────────────────── */}
      <section id="contact" className="section pb-28">
        <div className="reveal contact-box">
          <img src={style} alt="Laxmikant Sharma" className="contact-photo" loading="lazy" />
          <div>
            <p className="eyebrow">Contact</p>
            <h2 className="section-title">Let us talk 👋</h2>
            <p className="mt-3 text-slate-300">
              I am open to Python / Associate Software Developer roles in Indore and beyond.
              The fastest way to reach me is email.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn-primary" href="mailto:slaxmikant560@gmail.com">slaxmikant560@gmail.com</a>
              <a className="btn-ghost" href="https://github.com/laxmikant-sharma560" target="_blank" rel="noreferrer">GitHub</a>
            </div>
            <p className="mt-4 text-sm text-slate-400">📍 Indore, Madhya Pradesh, India</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-7 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Laxmikant Sharma · Built with React, Vite and Tailwind CSS
      </footer>
    </div>
  )
}
