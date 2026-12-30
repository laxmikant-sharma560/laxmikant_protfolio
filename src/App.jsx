import { sitting } from './sitting.js';
import { walkPosterFirst, walkPosterLast, workPosterFirst, workPosterLast, wavePosterFirst, wavePosterLast } from './segposters.js';
import { useEffect, useRef, useState } from 'react'

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const seg=(p,a,b)=>clamp((p-a)/(b-a))
const lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>1-Math.pow(1-t,3)
const reducedMotion=()=>typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches

const skills=[['Python','Core language · OOP · scripting','Py'],['Django','Web apps · ORM · auth','Dj'],['React','Components · hooks · UI','Re'],['REST APIs','Design · JSON · integration','API'],['MySQL','Queries · schema design','My'],['PostgreSQL','Relational data · joins','Pg'],['JavaScript','ES6+ · DOM · async','JS'],['Pandas','Data cleaning · analysis','Pd']]
const projects=[
 {n:'01',title:'E-Commerce Website',tag:'Amazon-style storefront',text:'Product listing, cart flow and a responsive shopping interface built with modern front-end patterns.',stack:['React','JavaScript','CSS']},
 {n:'02',title:'Car Rental System',tag:'Booking workflow',text:'Browse cars, check availability and manage rental bookings through a clean, database-backed flow.',stack:['Python','Django','MySQL']},
 {n:'03',title:'Portfolio Website',tag:'This site · cinematic',text:'A scroll-driven cinematic portfolio in three scenes — walk in, start working, wave hello. Frame-by-frame canvas scrubbing.',stack:['React','Vite','Canvas']},
 {n:'04',title:'Management System',tag:'CRUD application',text:'Full create-read-update-delete management app with MySQL storage and an admin-friendly interface.',stack:['Django','MySQL','Bootstrap']},
]
const exp=[
 {date:'Feb 2026 — Apr 2026',role:'Data Analyst Intern',org:'Unified Mentor',text:'Data cleaning, analysis and reporting with Pandas — turning raw data into clear, decision-ready insights.'},
 {date:'Dec 2024 — Jun 2025',role:'Python Full Stack Developer Intern',org:'Annova Solutions',text:'Built Python and Django web applications with RESTful APIs, React front ends, MySQL/PostgreSQL databases, Git and Agile workflows.'},
]

const edu=[
 {date:'2022 — 2026',degree:'B.Tech, Computer Science',org:'Institute of Engineering and Science, IPS Academy, Indore',score:'CGPA 7.0 / 10',text:'Software development, data structures, databases and web technologies — graduated 2026.'},
 {date:'Higher Secondary',degree:'Higher Secondary (12th)',org:'Grace Higher Secondary School, Barwaha',score:'72%',text:'Science stream foundation before engineering.'},
]

function useReveal(){useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);setTimeout(()=>{e.target.style.transitionDelay='0ms'},1100)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});document.querySelectorAll('.reveal,.split').forEach(el=>io.observe(el));return()=>io.disconnect()},[])}

/* Reusable scroll-scrub cinematic scene.
   loader: () => import('./segX.js').then(m=>m.xFrames) — fetched only when near viewport.
   Track is tall, stage sticky; progress maps to frame index with lerp smoothing. */
function Scene({loader,posterFirst,posterLast,label,className='',trackClass='',focal=.62,onProgress,children}){
 const trackRef=useRef(null),canvasRef=useRef(null),imagesRef=useRef([]),progRef=useRef({target:0,smooth:0})
 const [loaded,setLoaded]=useState(0),[p,setP]=useState(0),[painted,setPainted]=useState(false)
 const paintedRef=useRef(false)
 const reduced=reducedMotion()
 // lazy-load segment frames when approaching
 useEffect(()=>{
  if(reduced)return
  let cancelled=false,started=false
  const start=()=>{if(started)return;started=true;loader().then(frames=>{if(cancelled)return;const imgs=frames.map(src=>{const im=new Image();im.src=src;return im});imagesRef.current=imgs;let done=0;imgs.forEach(im=>{const fin=()=>{done++;if(!cancelled)setLoaded(done/imgs.length)};if(im.complete)fin();else{im.onload=fin;im.onerror=fin}im.decode?.().catch(()=>{})})}).catch(()=>{})}
  const el=trackRef.current
  if(!el){start();return}
  const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){start();io.disconnect()}},{rootMargin:'900px 0px'})
  io.observe(el)
  return()=>{cancelled=true;io.disconnect()}
 },[reduced]) // eslint-disable-line
 useEffect(()=>{
  const canvas=canvasRef.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return
  let raf=0,lastIdx=-1,visible=true
  const draw=idx=>{const imgs=imagesRef.current;let im=imgs[idx];if(!im?.complete||!im.naturalWidth){for(let d=1;d<imgs.length;d++){const a=imgs[idx-d],b=imgs[idx+d];if(a?.complete&&a.naturalWidth){im=a;break}if(b?.complete&&b.naturalWidth){im=b;break}}}if(!im?.complete||!im.naturalWidth)return false;const cw=canvas.width,ch=canvas.height,scale=Math.max(cw/im.naturalWidth,ch/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale,x=(cw-w)*focal,y=(ch-h)*.5;ctx.fillStyle='#050510';ctx.fillRect(0,0,cw,ch);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,x,y,w,h);return true}
  const resize=()=>{const dpr=Math.min(window.devicePixelRatio||1,window.innerWidth<700?1.5:2);canvas.width=Math.max(2,Math.round(canvas.clientWidth*dpr));canvas.height=Math.max(2,Math.round(canvas.clientHeight*dpr));lastIdx=-1;if(imagesRef.current.length){const n=imagesRef.current.length;if(draw(Math.round(progRef.current.smooth*(n-1)))&&!paintedRef.current){paintedRef.current=true;setPainted(true)}}}
  resize();window.addEventListener('resize',resize);window.addEventListener('orientationchange',resize)
  const vio=new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting)},{rootMargin:'200px 0px'})
  if(trackRef.current)vio.observe(trackRef.current)
  if(reduced){const im=new Image();im.src=posterLast;im.onload=()=>{imagesRef.current=[im];if(draw(0)){paintedRef.current=true;setPainted(true)}};setP(1);onProgress?.(1);return()=>{window.removeEventListener('resize',resize);window.removeEventListener('orientationchange',resize);vio.disconnect()}}
  const tick=()=>{raf=requestAnimationFrame(tick);if(!visible)return;const el=trackRef.current;if(el){const total=el.offsetHeight-window.innerHeight;progRef.current.target=total>0?clamp(-el.getBoundingClientRect().top/total):0}const pr=progRef.current;pr.smooth+=(pr.target-pr.smooth)*.09;if(Math.abs(pr.target-pr.smooth)<.0004)pr.smooth=pr.target;const n=imagesRef.current.length;if(n){const idx=Math.round(pr.smooth*(n-1));if(idx!==lastIdx||!paintedRef.current){if(draw(idx)){lastIdx=idx;if(!paintedRef.current){paintedRef.current=true;setPainted(true)}}}}setP(prev=>{if(Math.abs(prev-pr.smooth)>.0015){onProgress?.(pr.smooth);return pr.smooth}return prev})}
  raf=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('orientationchange',resize);vio.disconnect()}
 },[reduced,loaded>0]) // eslint-disable-line
 return(
  <div ref={trackRef} className={`scene-track ${trackClass}`}>
   <div className={`scene-stage ${className}`}>
    <img src={reduced?posterLast:posterFirst} alt="" aria-hidden="true" className="scene-poster" style={{objectPosition:`${focal*100}% 50%`,opacity:painted?0:1}}/>
    <canvas ref={canvasRef} className="scene-canvas" role="img" aria-label={label}/>
    <div className="scene-scrim" aria-hidden="true"/><div className="scene-vignette" aria-hidden="true"/><div className="film-grain" aria-hidden="true"/>
    {loaded>0&&loaded<1&&<div className="scene-loading"><i style={{width:`${Math.round(loaded*100)}%`}}/></div>}
    {typeof children==='function'?children(p):children}
   </div>
  </div>
 )
}


/* Word-mask reveal for headlines (text only; scenes untouched) */
const W=({children,grad=false,d=0})=>(<span className="word-mask"><span className={`word${grad?' grad':''}`} style={{transitionDelay:`${d}ms`}}>{children}</span></span>)

function CountUp({value,suffix=''}){
 const ref=useRef(null);const [n,setN]=useState(()=>reducedMotion()?value:(value>100?value-26:0))
 useEffect(()=>{
  if(reducedMotion())return
  const el=ref.current;if(!el)return
  let raf=0
  const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect()
   const from=value>100?value-26:0,t0=performance.now(),dur=1500
   const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,4);setN(Math.round(from+(value-from)*e));if(k<1)raf=requestAnimationFrame(step)}
   raf=requestAnimationFrame(step)},{threshold:.5})
  io.observe(el);return()=>{io.disconnect();cancelAnimationFrame(raf)}
 },[value])
 return <strong ref={ref}>{n}{suffix}</strong>
}

function CursorGlow(){
 const ref=useRef(null)
 useEffect(()=>{
  if(reducedMotion()||!window.matchMedia('(pointer:fine)').matches)return
  const el=ref.current;let x=innerWidth/2,y=innerHeight/3,tx=x,ty=y,raf=0,on=false
  const move=e=>{tx=e.clientX;ty=e.clientY;if(!on){on=true;el.classList.add('on');tick()}}
  const tick=()=>{x+=(tx-x)*.08;y+=(ty-y)*.08;el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;raf=requestAnimationFrame(tick)}
  addEventListener('pointermove',move,{passive:true})
  return()=>{removeEventListener('pointermove',move);cancelAnimationFrame(raf)}
 },[])
 return <div ref={ref} className="cursor-glow" aria-hidden="true"/>
}

const roles=['Python Developer','Django Developer','React Developer','Full Stack Developer']
function RotatingRole(){
 const [i,setI]=useState(0)
 useEffect(()=>{
  if(reducedMotion())return
  const id=setInterval(()=>setI(v=>(v+1)%roles.length),2300)
  return()=>clearInterval(id)
 },[])
 return(<span className="role-rotator" aria-label={roles.join(', ')}>
  <span key={roles[i]} className="role-word grad" aria-hidden="true">{roles[i]}</span>
  <span className="role-dots" aria-hidden="true">{roles.map((r,d)=><i key={r} className={d===i?'on':''}/>)}</span>
 </span>)
}

export default function App(){
 const [heroP,setHeroP]=useState(0)
 const [scrollP,setScrollP]=useState(0)
 const [showTop,setShowTop]=useState(false)
 const [navHidden,setNavHidden]=useState(false)
 useEffect(()=>{let raf=0;const on=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const h=document.documentElement,max=h.scrollHeight-innerHeight;setScrollP(max>0?clamp(scrollY/max):0);setShowTop(scrollY>900)})};on();addEventListener('scroll',on,{passive:true});addEventListener('resize',on);return()=>{removeEventListener('scroll',on);removeEventListener('resize',on);cancelAnimationFrame(raf)}},[])
 useEffect(()=>{
  if(reducedMotion()||!window.matchMedia('(pointer:fine)').matches)return
  const clean=[]
  document.querySelectorAll('.btn-primary,.btn-ghost,.nav-cta,.back-top').forEach(el=>{
   const move=e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28-2}px)`}
   const leave=()=>{el.style.transform=''}
   el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);clean.push(()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave)})
  })
  document.querySelectorAll('.skill,.project,.tl-card').forEach(el=>{
   const move=e=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',`${e.clientX-r.left}px`);el.style.setProperty('--my',`${e.clientY-r.top}px`)}
   el.addEventListener('pointermove',move);clean.push(()=>el.removeEventListener('pointermove',move))
  })
  return()=>clean.forEach(f=>f())
 },[])
 useEffect(()=>{const el=document.getElementById('contact');if(!el)return;const io=new IntersectionObserver(es=>es.forEach(e=>setNavHidden(e.isIntersecting)),{rootMargin:'-42% 0px -42% 0px',threshold:0});io.observe(el);return()=>io.disconnect()},[])
 useReveal()
 const tilt=e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;e.currentTarget.style.transform=`perspective(900px) rotateY(${x*4.5}deg) rotateX(${-y*4.5}deg) translateY(-5px)`}
 const untilt=e=>{e.currentTarget.style.transform=''}

 return(<div className="site">
  <div className="ambient" aria-hidden="true"><i className="orb o1"/><i className="orb o2"/><i className="orb o3"/></div><CursorGlow/>
  <header className={`nav${navHidden?' nav-hidden':''}`} aria-hidden={navHidden}>
   <nav className="nav-in">
    <a href="#top" className="logo">LAXMIKANT<span>.</span></a>
    <div className="nav-links"><a href="#about">About</a><a href="#skills">Skills</a><a href="#experience">Experience</a><a href="#education">Education</a><a href="#projects">Projects</a></div>
    <a href="#contact" className="nav-cta">Hire me <span>↗</span></a>
   </nav>
   <div className="nav-progress" style={{transform:`scaleX(${scrollP})`}}/>
  </header>

  {/* SCENE 1 — WALK IN (hero) */}
  <section id="top" className="scene-wrap">
   <Scene loader={()=>import('./segwalk.js').then(m=>m.walkFrames)} posterFirst={walkPosterFirst} posterLast={walkPosterLast}
    label="Laxmikant Sharma walks into his studio as you scroll" trackClass="hero-track" focal={.72} onProgress={setHeroP}>
    {p=>{const intro=ease(seg(p,0,.18)),role=ease(seg(p,.55,.85));return(<>
     <div className="scene-copy">
      <h1 className="hero-title" style={{opacity:intro,transform:`translateY(${lerp(40,0,intro)}px)`}}>HI, I AM<br/><span className="grad">LAXMIKANT</span><br/>SHARMA</h1>
      <p className="hero-sub" style={{opacity:role,transform:`translateY(${lerp(24,0,role)}px)`}}>Python Full Stack Developer · Indore, India</p>
     </div>
     <div className="scene-rail" aria-hidden="true"><span className="rail-num">01</span><span className="rail-line"><i style={{transform:`scaleY(${p})`}}/></span><span className="rail-label">Walk in</span></div>
     <div className="scroll-cue" style={{opacity:1-seg(p,.55,.85)}}><span className="mouse"><i/></span><span>Scroll to enter</span></div>
    </>)}}
   </Scene>
  </section>

  <main className="content">
   <div className="marquee" aria-hidden="true"><div className="marquee-track">{Array(2).fill(['PYTHON','DJANGO','REACT','REST APIs','MYSQL','POSTGRESQL','JAVASCRIPT','PANDAS']).flat().map((s,i)=><span key={i}>{s}<em>✦</em></span>)}</div></div>

   <section id="about" className="section about-section">
    <div className="about-hero reveal">
     <span className="about-bgword" aria-hidden="true">ABOUT</span>
     <span className="about-glow about-glow-a" aria-hidden="true"/><span className="about-glow about-glow-b" aria-hidden="true"/>
     <div className="about-copy">
      <p className="pill"><i/> About me</p>
      <h2 className="about-hi split"><W>Hi,</W> <W d={70}>I&rsquo;m</W> <W grad d={140}>Laxmikant.</W></h2>
      <p className="about-iam">I am a <RotatingRole/></p>
      <div className="about-text">
       <p>I am a <strong>2026 B.Tech Computer Science</strong> graduate from <strong>IPS Academy, Indore</strong>, with hands-on internship experience building Python and Django web applications, REST APIs and React interfaces — plus data analysis work with Pandas.</p>
       <p>I like turning ideas into working, database-backed products, and I am looking for my first full-time developer role.</p>
      </div>
      <div className="stats">{[[2,'','Internships'],[4,'+','Projects'],[2026,'','B.Tech CSE']].map(([n,suf,l])=><div key={l} className="stat"><CountUp value={n} suffix={suf}/><span>{l}</span></div>)}</div>
     </div>
     <figure className="about-figure">
      <img src={sitting} alt="Portrait of Laxmikant Sharma" loading="lazy"/>
      <span className="about-badge about-badge-top"><i/> Open to work</span>
      <figcaption><span>Laxmikant Sharma</span><span>Indore, India</span></figcaption>
     </figure>
    </div>
   </section>

   {/* SCENE 2 + SKILLS — video LEFT, skills RIGHT */}
   <section id="skills" className="section skills-section">
    <div className="skills-layout">
     <div className="skills-video">
      <Scene loader={()=>import('./segwork.js').then(m=>m.workFrames)} posterFirst={workPosterFirst} posterLast={workPosterLast}
       label="Laxmikant sits down and starts working on his laptop as you scroll" trackClass="panel-track skills-track" className="panel-stage skills-stage" focal={.68}>
       {p=>{const t=ease(seg(p,.08,.4));return(<>
        <div className="scene-rail" aria-hidden="true"><span className="rail-num">02</span><span className="rail-line"><i style={{transform:`scaleY(${p})`}}/></span><span className="rail-label">Work</span></div>
       </>)}}
      </Scene>
     </div>
     <div className="skills-side">
      <div className="reveal section-head skills-head"><p className="pill"><i/> Skills</p><h2 className="section-title split"><W>MY</W> <W grad d={90}>TOOLBOX</W></h2></div>
      <div className="skills-grid">{skills.map(([name,desc,mark],i)=>(
       <article key={name} className="glass skill reveal" style={{transitionDelay:`${i*55}ms`}} onMouseMove={tilt} onMouseLeave={untilt}>
        <span className="skill-mark">{mark}</span><h3>{name}</h3><p>{desc}</p><span className="skill-num">0{i+1}</span>
       </article>))}</div>
     </div>
    </div>
   </section>

   <section id="experience" className="section">
    <div className="reveal section-head"><p className="pill"><i/> Experience</p><h2 className="section-title split"><W>WHERE</W> <W d={70}>I</W> <W d={140}>HAVE</W><br/><W grad d={220}>WORKED</W></h2></div>
    <div className="timeline">{exp.map((e,i)=>(
     <article key={e.role} className="tl-item reveal" style={{transitionDelay:`${i*70}ms`}}>
      <span className="tl-dot"/><div className="glass tl-card"><p className="tl-date">{e.date}</p><h3>{e.role}</h3><p className="tl-org">{e.org}</p><p className="tl-text">{e.text}</p></div>
     </article>))}</div>
   </section>

   <section id="education" className="section education-section">
    <div className="reveal section-head"><p className="pill"><i/> Education</p><h2 className="section-title split"><W>WHERE</W> <W d={70}>I</W> <W grad d={160}>STUDIED</W></h2></div>
    <div className="edu-grid">{edu.map((e,i)=>(
     <article key={e.degree} className="glass edu-card reveal" style={{transitionDelay:`${i*80}ms`}} onMouseMove={tilt} onMouseLeave={untilt}>
      <div className="edu-top"><span className="edu-icon" aria-hidden="true">🎓</span><span className="edu-score">{e.score}</span></div>
      <p className="tl-date">{e.date}</p><h3>{e.degree}</h3><p className="tl-org">{e.org}</p><p className="tl-text">{e.text}</p>
     </article>))}</div>
   </section>

   <section id="projects" className="section">
    <div className="reveal section-head"><p className="pill"><i/> Projects</p><h2 className="section-title split"><W>THINGS</W> <W d={70}>I</W> <W d={140}>HAVE</W><br/><W grad d={220}>BUILT</W></h2></div>
    <div className="projects-grid">{projects.map((pr,i)=>(
     <article key={pr.title} className="glass project reveal" style={{transitionDelay:`${i*65}ms`}} onMouseMove={tilt} onMouseLeave={untilt}>
      <div className="project-top"><span className="project-num">{pr.n}</span><span className="project-tag">{pr.tag}</span></div>
      <h3>{pr.title}</h3><p>{pr.text}</p>
      <div className="chips">{pr.stack.map(s=><span key={s} className="chip">{s}</span>)}</div>
      <span className="project-glow" aria-hidden="true"/>
     </article>))}</div>
   </section>

   {/* SCENE 3 — HEY / WAVE, replacing last photo, with contact CTA */}
   <section id="contact" className="scene-wrap scene-panel-wrap" aria-label="Laxmikant waves hello">
    <Scene loader={()=>import('./segwave.js').then(m=>m.waveFrames)} posterFirst={wavePosterFirst} posterLast={wavePosterLast}
     label="Laxmikant turns to the camera, smiles and waves hello as you scroll" trackClass="panel-track wave-track" className="panel-stage" focal={.84}>
     {p=>{const t=ease(seg(p,.1,.45)),cta=ease(seg(p,.55,.85));return(<>
      <div className="scene-copy panel-copy wave-copy">
       <p className="pill"><i/> 03 · Hello! 👋</p>
       <h2 className="panel-title" style={{opacity:t,transform:`translateY(${lerp(40,0,t)}px)`}}>LET&rsquo;S BUILD<br/><span className="grad">SOMETHING GREAT</span></h2>
       <p className="contact-text scene-contact-text" style={{opacity:cta}}>Open to Python / Associate Software Developer roles in Indore and beyond.</p>
       <div className="hero-actions" style={{opacity:cta,transform:`translateY(${lerp(24,0,cta)}px)`,pointerEvents:cta>.5?'auto':'none'}}>
        <a className="btn-primary" href="mailto:slaxmikant560@gmail.com">slaxmikant560@gmail.com ↗</a>
        <a className="btn-ghost" href="https://github.com/laxmikant-sharma560" target="_blank" rel="noreferrer">GitHub ↗</a>
       </div>
       <p className="contact-loc" style={{opacity:cta}}>📍 Indore, Madhya Pradesh, India</p>
      </div>
      <div className="scene-rail" aria-hidden="true"><span className="rail-num">03</span><span className="rail-line"><i style={{transform:`scaleY(${p})`}}/></span><span className="rail-label">Hello</span></div>
     </>)}}
    </Scene>
   </section>
  </main>
  <a href="#top" aria-label="Back to top" className={`back-top${showTop&&!navHidden?' show':''}`}>↑</a>
  <footer className="footer"><span>© {new Date().getFullYear()} Laxmikant Sharma</span><span>Python · Django · React</span><a href="#top" className="footer-top">Back to top ↑</a></footer>
 </div>)
}
