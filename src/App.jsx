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
  const [p, setP] = useState(0)
  useReveal()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setP(1)
      return
    }
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = trackRef.current
        if (!el) return
        const total = el.offsetHeight - window.innerHeight
        setP(clamp(-el.getBoundingClientRect().top / total))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Stage timeline (scroll progress 0 → 1)
  const walk = seg(p, 0.02, 0.34) // walks in from the left
  const sit = seg(p, 0.34, 0.58) // desk rises, sitting photo
  const work = seg(p, 0.58, 0.8) // code types on the laptop
  const wave = seg(p, 0.8, 0.97) // hello / wave finale

  const stageText = (a, b) => ({
    opacity: seg(p, a, a + 0.06) * (1 - seg(p, b - 0.05, b)),
    transform: `translateY(${lerp(26, -18, seg(p, a, b))}px)`,
  })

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

      {/* ── Cinematic scroll hero ─────────────────────────────── */}
      <section id="top" ref={trackRef} className="hero-track relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          {/* room */}
          <div className="absolute inset-0 scene-bg" />
          <div className="absolute inset-0 scene-grid" style={{ transform: `translateY(${p * -60}px)` }} />
          <div className="orb orb-a" style={{ transform: `translate(${p * 90}px, ${p * -50}px)` }} />
          <div className="orb orb-b" style={{ transform: `translate(${p * -70}px, ${p * 40}px)` }} />
          {/* window */}
          <div className="window" style={{ opacity: 0.35 + sit * 0.65 }}>
            <span /><span /><span /><span />
          </div>
          {/* floor */}
          <div className="floor" />

          {/* Stage captions */}
          <div className="absolute left-5 right-5 top-24 z-20 sm:left-[7vw] sm:right-auto sm:top-[24vh] sm:max-w-xl">
            <div className="stage-copy" style={stageText(0, 0.34)}>
              <p className="eyebrow">Scroll down — I am walking in</p>
              <h1 className="hero-title">Hi, I am<br /><span className="grad">Laxmikant Sharma</span></h1>
              <p className="hero-sub">Python Full Stack Developer · Indore, India</p>
            </div>
            <div className="stage-copy" style={stageText(0.36, 0.58)}>
              <p className="eyebrow">Take a seat</p>
              <h2 className="hero-title">I build web apps<br />with <span className="grad">Python &amp; React</span></h2>
              <p className="hero-sub">Django backends, REST APIs and clean interfaces.</p>
            </div>
            <div className="stage-copy" style={stageText(0.6, 0.8)}>
              <p className="eyebrow">Now, to work</p>
              <h2 className="hero-title">Clean code.<br /><span className="grad">Real products.</span></h2>
              <p className="hero-sub">MySQL · PostgreSQL · JavaScript · Pandas</p>
            </div>
            <div className="stage-copy" style={{ opacity: wave, pointerEvents: wave > 0.6 ? 'auto' : 'none', transform: `translateY(${lerp(26, 0, wave)}px)` }}>
              <p className="eyebrow">Hello! 👋</p>
              <h2 className="hero-title">Let us build<br /><span className="grad">something great</span></h2>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#projects" className="btn-primary">View my work</a>
                <a href="#contact" className="btn-ghost">Contact me</a>
              </div>
            </div>
          </div>

          {/* Walking in — full-body photo */}
          <figure
            className="photo-card photo-walk"
            style={{
              opacity: 1 - seg(p, 0.42, 0.56),
              transform: `translateX(${lerp(-46, 0, walk)}vw) translateY(${Math.sin(walk * Math.PI * 6) * -8}px) rotate(${lerp(-3, 0, walk)}deg) scale(${lerp(0.92, 1, walk)})`,
            }}
          >
            <img src="/laxmikant-fullbody.jpg" alt="Laxmikant Sharma standing" />
          </figure>

          {/* Desk + laptop scene */}
          <div className="desk-scene" style={{ opacity: sit, transform: `translateY(${lerp(90, 0, sit)}px)` }}>
            <figure className="photo-card photo-sit">
              <img src="/laxmikant-sitting.jpg" alt="Laxmikant Sharma smiling at his desk" />
            </figure>
            <div className="desk">
              <div className="laptop">
                <div className="laptop-screen">
                  <div className="code-bar"><i /><i /><i /><span>app.py</span></div>
                  <pre className="code" style={{ clipPath: `inset(0 ${100 - work * 100}% 0 0)` }}>{`def build_future():
    skills = ["Python", "Django",
              "React", "REST APIs"]
    return ship(skills)

# Laxmikant Sharma
# Indore, India`}</pre>
                  <span className="caret" style={{ left: `${8 + work * 78}%` }} />
                </div>
                <div className="laptop-base" />
              </div>
              <div className="mug" aria-hidden="true">☕</div>
              <div className="desk-top" />
              <div className="desk-leg left" /><div className="desk-leg right" />
            </div>
          </div>

          {/* Wave finale photo */}
          <figure
            className="photo-card photo-wave"
            style={{
              opacity: wave,
              transform: `translateY(${lerp(70, 0, wave)}px) rotate(${Math.sin(wave * Math.PI * 3) * 2.2}deg) scale(${lerp(0.94, 1, wave)})`,
            }}
          >
            <img src="/laxmikant-style.jpg" alt="Laxmikant Sharma smiling" />
            <figcaption className="wave-badge">👋 Hello!</figcaption>
          </figure>

          {/* scroll cue */}
          <div className="scroll-cue" style={{ opacity: 1 - seg(p, 0.05, 0.16) }}>
            <span className="mouse"><i /></span> Scroll
          </div>
          {/* stage dots */}
          <div className="stage-dots" aria-hidden="true">
            {[0.1, 0.45, 0.68, 0.9].map((t) => (
              <i key={t} className={p >= t - 0.08 ? 'on' : ''} />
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
          <img src="/laxmikant-sitting.jpg" alt="Portrait of Laxmikant Sharma" className="about-photo" loading="lazy" />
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
          <img src="/laxmikant-style.jpg" alt="Laxmikant Sharma" className="contact-photo" loading="lazy" />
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
