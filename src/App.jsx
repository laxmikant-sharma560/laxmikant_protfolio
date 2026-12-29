import { sitting, style } from './photos.js';
import { poster, finalFrame } from './poster.js';
import { useEffect, useRef, useState } from 'react'

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const seg=(p,a,b)=>clamp((p-a)/(b-a))
const lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>1-Math.pow(1-t,3)

const skills=[['Python','Core language · OOP · scripting','Py'],['Django','Web apps · ORM · auth','Dj'],['React','Components · hooks · UI','Re'],['REST APIs','Design · JSON · integration','API'],['MySQL','Queries · schema design','My'],['PostgreSQL','Relational data · joins','Pg'],['JavaScript','ES6+ · DOM · async','JS'],['Pandas','Data cleaning · analysis','Pd']]
const projects=[
 {n:'01',title:'E-Commerce Website',tag:'Amazon-style storefront',text:'Product listing, cart flow and a responsive shopping interface built with modern front-end patterns.',stack:['React','JavaScript','CSS']},
 {n:'02',title:'Car Rental System',tag:'Booking workflow',text:'Browse cars, check availability and manage rental bookings through a clean, database-backed flow.',stack:['Python','Django','MySQL']},
 {n:'03',title:'Portfolio Website',tag:'This site · cinematic',text:'A scroll-driven cinematic portfolio — walk in, sit down, start working, wave hello. Frame-by-frame canvas scrubbing.',stack:['React','Vite','Canvas']},
 {n:'04',title:'Management System',tag:'CRUD application',text:'Full create-read-update-delete management app with MySQL storage and an admin-friendly interface.',stack:['Django','MySQL','Bootstrap']},
]
const exp=[
 {date:'Feb 2026 — Apr 2026',role:'Data Analyst Intern',org:'Unified Mentor',text:'Data cleaning, analysis and reporting with Pandas — turning raw data into clear, decision-ready insights.'},
 {date:'Dec 2024 — Jun 2025',role:'Python Full Stack Developer Intern',org:'Annova Solutions',text:'Built Python and Django web applications with RESTful APIs, React front ends, MySQL/PostgreSQL databases, Git and Agile workflows.'},
 {date:'2022 — 2026',role:'B.Tech, Computer Science',org:'IPS Academy, Indore',text:'Institute of Engineering and Science. Graduated 2026 with a focus on software development and data.'},
]

function useReveal(){useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>io.observe(el));return()=>io.disconnect()},[])}

export default function App(){
 const trackRef=useRef(null),canvasRef=useRef(null),imagesRef=useRef([]),progressRef=useRef({target:0,smooth:0})
 const [p,setP]=useState(0),[loaded,setLoaded]=useState(0)
 const reduced=typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches
 useReveal()
 useEffect(()=>{if(reduced)return;let cancelled=false;import('./frames.js').then(({frames})=>{if(cancelled)return;const imgs=frames.map(src=>{const im=new Image();im.src=src;return im});imagesRef.current=imgs;let done=0;imgs.forEach(im=>{const fin=()=>{done++;if(!cancelled)setLoaded(done/imgs.length)};if(im.complete)fin();else{im.onload=fin;im.onerror=fin}im.decode?.().catch(()=>{})})}).catch(()=>{});return()=>{cancelled=true}},[reduced])
 useEffect(()=>{
  const canvas=canvasRef.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return
  let raf=0,lastIdx=-1
  const draw=idx=>{const imgs=imagesRef.current;let im=imgs[idx];if(!im?.complete||!im.naturalWidth){for(let d=1;d<imgs.length;d++){const a=imgs[idx-d],b=imgs[idx+d];if(a?.complete&&a.naturalWidth){im=a;break}if(b?.complete&&b.naturalWidth){im=b;break}}}if(!im?.complete||!im.naturalWidth)return;const cw=canvas.width,ch=canvas.height,scale=Math.max(cw/im.naturalWidth,ch/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale,x=(cw-w)*.62,y=(ch-h)*.5;ctx.fillStyle='#050510';ctx.fillRect(0,0,cw,ch);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,x,y,w,h)}
  const resize=()=>{const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(canvas.clientWidth*dpr);canvas.height=Math.round(canvas.clientHeight*dpr);lastIdx=-1}
  resize();window.addEventListener('resize',resize)
  if(reduced){const im=new Image();im.src=finalFrame;im.onload=()=>{imagesRef.current=[im];draw(0)};setP(1);return()=>window.removeEventListener('resize',resize)}
  const tick=()=>{const el=trackRef.current;if(el){const total=el.offsetHeight-window.innerHeight;progressRef.current.target=total>0?clamp(-el.getBoundingClientRect().top/total):0}const pr=progressRef.current;pr.smooth+=(pr.target-pr.smooth)*.085;if(Math.abs(pr.target-pr.smooth)<.0004)pr.smooth=pr.target;const n=imagesRef.current.length;if(n){const idx=Math.round(pr.smooth*(n-1));if(idx!==lastIdx){draw(idx);lastIdx=idx}}setP(prev=>Math.abs(prev-pr.smooth)>.0015?pr.smooth:prev);raf=requestAnimationFrame(tick)}
  raf=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize)}
 },[reduced,loaded>0])

 const stage=(a,b)=>{const inn=ease(seg(p,a,a+.06)),out=1-seg(p,b-.045,b);return{opacity:inn*out,transform:`translateY(${lerp(46,-22,seg(p,a,b))}px) scale(${lerp(.965,1,inn)})`,filter:`blur(${lerp(8,0,inn)}px)`,pointerEvents:'none'}}
 const wave=ease(seg(p,.82,.94))
 const active=p<.31?0:p<.56?1:p<.81?2:3
 const tilt=e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;e.currentTarget.style.transform=`perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-6px)`}
 const untilt=e=>{e.currentTarget.style.transform=''}

 return(<div className="site">
  <div className="ambient" aria-hidden="true"><i className="orb o1"/><i className="orb o2"/><i className="orb o3"/></div>
  <header className="nav">
   <nav className="nav-in">
    <a href="#top" className="logo">LAXMIKANT<span>.</span></a>
    <div className="nav-links"><a href="#about">About</a><a href="#skills">Skills</a><a href="#experience">Experience</a><a href="#projects">Projects</a></div>
    <a href="#contact" className="nav-cta">Hire me <span>↗</span></a>
   </nav>
   <div className="nav-progress" style={{transform:`scaleX(${p})`}}/>
  </header>

  <section id="top" ref={trackRef} className="hero-track">
   <div className="hero-stage">
    <img src={poster} alt="" aria-hidden="true" className="hero-poster" style={{opacity:loaded>.02?0:1}}/>
    <canvas ref={canvasRef} className="hero-canvas" role="img" aria-label="Laxmikant Sharma walks in, sits at his desk, works on a laptop and waves hello as you scroll"/>
    <div className="hero-scrim" aria-hidden="true"/><div className="hero-vignette" aria-hidden="true"/><div className="film-grain" aria-hidden="true"/>
    <div className="hero-frame" aria-hidden="true"><i className="c tl"/><i className="c tr"/><i className="c bl"/><i className="c br"/></div>
    {loaded>0&&loaded<1&&<div className="hero-loading"><i style={{width:`${Math.round(loaded*100)}%`}}/></div>}

    <div className="hero-copy">
     <div className="stage-copy" style={stage(0,.3)}>
      <p className="pill"><i/> 01 · Scroll — I am walking in</p>
      <h1 className="hero-title">HI, I AM<br/><span className="grad">LAXMIKANT</span><br/>SHARMA</h1>
     </div>
     <div className="stage-copy" style={stage(.32,.55)}>
      <p className="pill"><i/> 02 · Take a seat</p>
      <h2 className="hero-title">PYTHON<br/><span className="grad">FULL STACK</span><br/>DEVELOPER</h2>
      <p className="hero-sub">Indore, India · Open to work</p>
     </div>
     <div className="stage-copy" style={stage(.57,.8)}>
      <p className="pill"><i/> 03 · Now, to work</p>
      <h2 className="hero-title">I BUILD WEB<br/>APPS WITH<br/><span className="grad">PYTHON &amp; REACT</span></h2>
      <p className="hero-sub">Django · REST APIs · MySQL · PostgreSQL</p>
     </div>
     <div className="stage-copy" style={{opacity:wave,transform:`translateY(${lerp(46,0,wave)}px) scale(${lerp(.965,1,wave)})`,pointerEvents:wave>.6?'auto':'none'}}>
      <p className="pill"><i/> 04 · Hello! 👋</p>
      <h2 className="hero-title">LET&rsquo;S BUILD<br/><span className="grad">SOMETHING</span><br/>GREAT</h2>
      <div className="hero-actions"><a href="#projects" className="btn-primary">View my work ↗</a><a href="#contact" className="btn-ghost">Contact me</a></div>
     </div>
    </div>

    <div className="progress-rail" aria-hidden="true">
     {['Walk in','Sit','Work','Hello'].map((label,i)=>(
      <div key={label} className={`rail-step ${active===i?'on':''} ${active>i?'done':''}`}>
       <span className="rail-num">0{i+1}</span><span className="rail-line"><i style={{transform:`scaleY(${clamp(seg(p,i*.25,(i+1)*.25))})`}}/></span><span className="rail-label">{label}</span>
      </div>))}
    </div>
    <div className="scroll-cue" style={{opacity:1-seg(p,.04,.14)}}><span className="mouse"><i/></span><span>Scroll to enter</span></div>
    <div className="hero-meta" aria-hidden="true"><span>EST. 2026</span><span>INDORE · INDIA</span></div>
   </div>
  </section>

  <main className="content">
   <div className="marquee" aria-hidden="true"><div className="marquee-track">{Array(2).fill(['PYTHON','DJANGO','REACT','REST APIs','MYSQL','POSTGRESQL','JAVASCRIPT','PANDAS']).flat().map((s,i)=><span key={i}>{s}<em>✦</em></span>)}</div></div>

   <section id="about" className="section">
    <div className="reveal section-head"><p className="pill"><i/> About me</p><h2 className="section-title">DEVELOPER FIRST.<br/><span className="grad">LEARNER ALWAYS.</span></h2></div>
    <div className="about-grid">
     <div className="glass about-card reveal">
      <p>I am a <strong>2026 B.Tech Computer Science</strong> graduate from <strong>IPS Academy, Indore</strong>, with hands-on internship experience building Python and Django web applications, REST APIs and React interfaces — plus data analysis work with Pandas.</p>
      <p>I like turning ideas into working, database-backed products, and I am looking for my first full-time developer role.</p>
      <div className="stats">{[['2','Internships'],['4+','Projects'],['2026','B.Tech CSE']].map(([n,l])=><div key={l} className="stat"><strong>{n}</strong><span>{l}</span></div>)}</div>
     </div>
     <figure className="about-figure reveal"><img src={sitting} alt="Portrait of Laxmikant Sharma" loading="lazy"/><figcaption><span>Laxmikant Sharma</span><span>Python Full Stack Developer</span></figcaption></figure>
    </div>
   </section>

   <section id="skills" className="section">
    <div className="reveal section-head"><p className="pill"><i/> Skills</p><h2 className="section-title">MY <span className="grad">TOOLBOX</span></h2></div>
    <div className="skills-grid">{skills.map(([name,desc,mark],i)=>(
     <article key={name} className="glass skill reveal" style={{transitionDelay:`${i*55}ms`}} onMouseMove={tilt} onMouseLeave={untilt}>
      <span className="skill-mark">{mark}</span><h3>{name}</h3><p>{desc}</p><span className="skill-num">0{i+1}</span>
     </article>))}</div>
   </section>

   <section id="experience" className="section">
    <div className="reveal section-head"><p className="pill"><i/> Experience</p><h2 className="section-title">WHERE I HAVE<br/><span className="grad">WORKED</span></h2></div>
    <div className="timeline">{exp.map((e,i)=>(
     <article key={e.role} className="tl-item reveal" style={{transitionDelay:`${i*70}ms`}}>
      <span className="tl-dot"/><div className="glass tl-card"><p className="tl-date">{e.date}</p><h3>{e.role}</h3><p className="tl-org">{e.org}</p><p className="tl-text">{e.text}</p></div>
     </article>))}</div>
   </section>

   <section id="projects" className="section">
    <div className="reveal section-head"><p className="pill"><i/> Projects</p><h2 className="section-title">THINGS I HAVE<br/><span className="grad">BUILT</span></h2></div>
    <div className="projects-grid">{projects.map((pr,i)=>(
     <article key={pr.title} className="glass project reveal" style={{transitionDelay:`${i*65}ms`}} onMouseMove={tilt} onMouseLeave={untilt}>
      <div className="project-top"><span className="project-num">{pr.n}</span><span className="project-tag">{pr.tag}</span></div>
      <h3>{pr.title}</h3><p>{pr.text}</p>
      <div className="chips">{pr.stack.map(s=><span key={s} className="chip">{s}</span>)}</div>
      <span className="project-glow" aria-hidden="true"/>
     </article>))}</div>
   </section>

   <section id="contact" className="section contact-section">
    <div className="glass contact-box reveal">
     <img src={style} alt="Laxmikant Sharma" className="contact-photo" loading="lazy"/>
     <div>
      <p className="pill"><i/> Contact</p>
      <h2 className="contact-title">LET&rsquo;S<br/><span className="grad">TALK 👋</span></h2>
      <p className="contact-text">I am open to Python / Associate Software Developer roles in Indore and beyond. The fastest way to reach me is email.</p>
      <div className="hero-actions"><a className="btn-primary" href="mailto:slaxmikant560@gmail.com">slaxmikant560@gmail.com ↗</a><a className="btn-ghost" href="https://github.com/laxmikant-sharma560" target="_blank" rel="noreferrer">GitHub ↗</a></div>
      <p className="contact-loc">📍 Indore, Madhya Pradesh, India</p>
     </div>
    </div>
   </section>
  </main>
  <footer className="footer"><span>© {new Date().getFullYear()} Laxmikant Sharma</span><span>Python · Django · React</span><a href="#top">Back to top ↑</a></footer>
 </div>)
}
