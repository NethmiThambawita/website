import React, {useEffect, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {slides,services} from './data.js'
import {pages,groups,solutions,info} from './catalog.js'

const [,section,slug] = location.pathname.split('/')
const group = groups[section]
const entry = group?.find(item=>item[0]===slug)
const title = entry?.[1] || pages[section]
if(title) document.title = title+' | AstraNex Solutions'
const links = Object.entries({ '':'Home', ...pages })
const directory = links.slice(1).map(([key,label])=>['/'+key,label])
for(const [key,items] of Object.entries(groups)){
  for(const [id,label,summary,detail] of items) directory.push(['/'+key+'/'+id,label,summary+' '+detail])
}

function highlightLink(event){
  const link=event.currentTarget
  const nav=link.parentElement
  nav.style.setProperty('--left',link.offsetLeft+'px')
  nav.style.setProperty('--width',link.offsetWidth+'px')
}

function ThemeIcon({mode}){
  return <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      {mode==='system' ? <><circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/></> :
       mode==='dark' ? <path d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/> :
       <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>}
    </svg>
}

const modes=['light','dark','system']

function ThemePicker({dismiss}){
  const [mode,setMode]=useState(document.documentElement.dataset.preference)
  const [open,setOpen]=useState(false)
  const picker=React.useRef(null)
  const trigger=React.useRef(null)

  useEffect(()=>{
    if(!open) return
    function outside(event){
      if(!picker.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
    }
  },[open])

  function close(){
    setOpen(false)
    trigger.current.focus()
  }
  function choose(next){
    window.applyTheme(next)
    setMode(next)
    try { localStorage.setItem('astranex-theme',next) } catch { /* Storage may be disabled. */ }
    close()
  }
  function navigate(event){
    if(event.key==='Escape') return close()
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return
    event.preventDefault()
    dismiss()
    setOpen(true)
    const current=modes.indexOf(event.target.dataset.mode)
    const index=event.key==='Home'?0:event.key==='End'?modes.length-1:
      current<0?modes.indexOf(mode):(current+(event.key==='ArrowDown'?1:-1)+modes.length)%modes.length
    requestAnimationFrame(()=>picker.current?.querySelectorAll('[data-mode]')[index]?.focus())
  }
  return <div className="theme-picker" ref={picker} onKeyDown={navigate}>
    <button ref={trigger} className="theme-trigger" aria-label={'Theme: '+mode}
      aria-expanded={open} aria-controls="theme-options" title="Change theme"
      onClick={()=>{dismiss();setOpen(!open)}}>
      <ThemeIcon key={mode} mode={mode}/>
    </button>
    <div id="theme-options" role="group" aria-label="Appearance" hidden={!open}>
      {modes.map(value=><button key={value} data-mode={value} aria-pressed={value===mode}
        onClick={()=>choose(value)}>
        <ThemeIcon mode={value}/>{value[0].toUpperCase()+value.slice(1)}
        {value===mode && <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20">
          <path d="M4 10l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>}
      </button>)}
    </div>
  </div>
}

function useActiveSection(){
  const [current,setCurrent]=useState(section)
  useEffect(()=>{
    if(section) return
    const sections=document.querySelectorAll('main section[id]')
    function update(){
      let active=''
      for(const block of sections){
        if(block.getBoundingClientRect().top>innerHeight*.44) break
        active=block.id==='home'?'':block.id
      }
      const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2
      setCurrent(atEnd?'contact':active)
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    const resize=new ResizeObserver(update)
    resize.observe(document.body)
    return ()=>{
      window.removeEventListener('scroll',update)
      window.removeEventListener('resize',update)
      resize.disconnect()
    }
  },[])
  return current
}

function Header(){
  const current=useActiveSection()
  const [open,setOpen]=useState(false)
  const [search,setSearch]=useState(false)
  const [term,setTerm]=useState('')
  useEffect(()=>{
    function dismiss(event){
      if(event.key==='Escape' || (event.type==='pointerdown' && !event.target.closest('header'))){
        setSearch(false)
        setOpen(false)
      }
    }
    document.addEventListener('keydown',dismiss)
    document.addEventListener('pointerdown',dismiss)
    return ()=>{
      document.removeEventListener('keydown',dismiss)
      document.removeEventListener('pointerdown',dismiss)
    }
  },[])
  const matches=directory.filter(row=>row.join(' ').toLowerCase().includes(term.trim().toLowerCase()))
  return <header>
    <a href="/"><img src="/assets/logo.png" alt="AstraNex Solutions"/></a>
    <nav className={open?'open':''}>{links.map(([key,label])=>
      <div key={key} onPointerEnter={highlightLink} onFocus={highlightLink}><a className={current===key?'active':''} aria-current={current===key?(section?'page':'location'):undefined} href={'/'+key}>{label}</a>
        {groups[key] && <aside>{groups[key].map(([id,name])=><a key={id} href={'/'+key+'/'+id}>{name}</a>)}</aside>}
      </div>)}</nav>
    <div className="tools">
    <ThemePicker dismiss={()=>{setSearch(false);setOpen(false)}}/>
    <button aria-label="Search" aria-expanded={search} onClick={()=>{setSearch(!search);setOpen(false)}}>
      <svg width="23" height="23" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="9" r="7"/><path d="M14 14L22 22"/></svg>
    </button>
    </div>
    <a className="btn" href="/contact">Enquire Now</a>
    <button id="menu" aria-label="Menu" aria-expanded={open} onClick={()=>{setOpen(!open);setSearch(false)}}>☰</button>
    {search && <div className="search" onKeyDown={e=>e.key==='Escape'&&setSearch(false)}>
      <input type="search" autoFocus placeholder="Search AstraNex" aria-label="Search AstraNex" value={term} onChange={e=>setTerm(e.target.value)}/>
      {matches.map(([url,label])=><a href={url} key={url}>{label}</a>)}
      {!matches.length && <p>No pages found. Try another keyword.</p>}
    </div>}
  </header>
}

function Fibers(){
  return <svg className="fibers" aria-hidden="true" viewBox="0 0 800 640" preserveAspectRatio="none">
    <defs>
      <linearGradient id="light" x1="0" x2="1">
        <stop stopColor="#618aff" stopOpacity="0"/>
        <stop offset=".55" stopColor="#54ecff"/>
        <stop offset="1" stopColor="#a892ff"/>
      </linearGradient>
    </defs>
    {Array.from({length:19},(_,i)=>
      <path key={i} pathLength="100" stroke="url(#light)" style={{'--line':i}}
        d={'M0 '+(580+i*4)+' C400 '+(420+i*17)+' 460 '+(510-i*21)+' 830 '+(35+i*16)}/>)}
  </svg>
}

function Hero() {
  const [index,setIndex] = useState(0)
  const [photo,label,title,accent,copy] = slides[index]
  const move = delta => setIndex((index+delta+slides.length)%slides.length)
  return <section id="home" aria-label="Featured solutions" aria-roledescription="carousel">
    <div key={photo} className="scene" style={{backgroundImage:'url(/assets/'+photo+'.jpg)'}}/>
    <Fibers/>
    <div aria-live="polite" aria-atomic="true">
      <div className="headline" key={index}>
        <small>{label}</small>
        <h1>{title}<br/><span>{accent}</span></h1>
        <p>{copy}</p>
      </div>
    </div>
    <div className="actions">
      <a className="btn" href={"/solutions?category="+index}>Explore Solutions</a>
      <a href="/about">About us <span aria-hidden="true">&rarr;</span></a>
    </div>
    <div className="controls">
      <button className="circle" aria-label="Previous slide" onClick={()=>move(-1)}>←</button>
      <button className="circle" aria-label="Next slide" onClick={()=>move(1)}>→</button>
      <div className="slide-links">
        {['Networks','Security','Business software'].map((name,i)=>
          <button key={name} aria-pressed={i===index} onClick={()=>setIndex(i)}>
            <span>0{i+1}</span>{name}
          </button>)}
      </div>
      <div className="count"><strong>0{index+1}</strong><i><b style={{width:(index+1)*100/slides.length+'%'}}/></i>0{slides.length}</div>
    </div>
  </section>
}



const equipment = {
  networks:['core-switch.png','access-switch.png','wifi.png'],
  'managed-wifi':['wifi.png'],
  cctv:['dome.jpg','bullet.jpg','panoramic.jpg','camera.jpg','recorder.png'],
  voice:['microphone.jpg','amplifier.png'],
  'public-address':['wall-speaker.jpg','ceiling.jpg','volume-control.jpg','amplifier.png','microphone.jpg'],
  conferencing:['video-bar.jpg','touch-panel.png','room-hub.png'],
  'interactive-displays':['display.png','touch-panel.png']
}
const labels = {
  'core-switch.png':'Core network switch','access-switch.png':'Access switch','wifi.png':'Wireless access point',
  'dome.jpg':'Dome camera','bullet.jpg':'Bullet camera','panoramic.jpg':'Panoramic camera',
  'camera.jpg':'Outdoor camera','recorder.png':'Network video recorder',
  'microphone.jpg':'Paging microphone','amplifier.png':'Amplifier','wall-speaker.jpg':'Wall speaker',
  'ceiling.jpg':'Ceiling speaker','volume-control.jpg':'Wall control',
  'display.png':'Interactive display','touch-panel.png':'Touch console','room-hub.png':'Room computer',
  'video-bar.jpg':'Conference video bar'
}
const diagrams = {
  networks:['elv-layout','How the core switch connects each floor'],
  elv:['elv-layout','Example building network and security layout'],
  voice:['telephony','How IP phones connect to the office network'],
  cctv:['cctv-layout','Camera connections and central recording'],
  access:['door','Door reader and lock wiring'],
  hr:['hr-layout','From employee clock-in to HR and payroll'],
  biometrics:['attendance-sync','How a biometric terminal sends attendance to HR'],
  integration:['attendance-sync','Connecting attendance readers to the cloud']
}

function Illustrations({id}){
  const photos=equipment[id]
  const diagram=diagrams[id]
  if(!photos && !diagram) return null
  return <div className="illustrations">
    {photos && <div className="equipment">{photos.map(file=>
      <figure key={file}>
        <img src={'/assets/'+file} loading="lazy" alt=""/>
        <figcaption>{labels[file]}</figcaption>
      </figure>)}</div>}
    {diagram && <a className="diagram" href={'/assets/'+diagram[0]+'.jpg'} target="_blank" rel="noopener">
      <img loading="lazy" src={'/assets/'+diagram[0]+'.jpg'} alt={diagram[1]}/>
      <span>{diagram[1]} · View full size ↗</span>
    </a>}
  </div>
}

const serviceArt={
  elv:['#65dcff','#1747ba','M-24 10V-10L0-22 24-10V10L0 22Z M-24-10L0 2 24-10M0 2V22M-16-2V5M-8 2V9M8 2V9M16-2V5'],
  'network-design':['#c2a5ff','#5e2cb9','M-7-22H7V-10H-7ZM0-10V0M-20 8V0H20V8M0 0V8M-26 8H-14V20H-26ZM-6 8H6V20H-6ZM14 8H26V20H14Z'],
  integration:['#62f4d7','#007e86','M-3-14L3-20A12 12 0 0 1 20-3L11 6Q4 13-4 6M3 14L-3 20A12 12 0 0 1-20 3L-11-6Q-4-13 4-6M-9 9L9-9'],
  'meeting-rooms':['#ffbb92','#9e3757','M-24-14H7V14H-24ZM7-5L23-14V14L7 5Z'],
  workflows:['#91beff','#3447bb','M-24-14L-20-10-13-18M-24 0L-20 4-13-4M-24 14L-20 18-13 10M-4-14H23M-4 0H23M-4 14H23']
}

function ServiceArt({id}){
  const [, ,symbol]=serviceArt[id]
  return <div className="service-art" aria-hidden="true">
    <svg viewBox="0 0 360 170">
      <g transform="translate(180 88)">
        {[-1,1].map(side=><g key={side} transform={'scale('+side+' 1)'}>
          <path opacity=".3" d="M40-15L105-48H190M70 12L130-18H190M48 32L104 60H190M82 22L119 4H190"/>
          <path className="pulse-line" d="M190-18H130L70 12M48 32L104 60H190"/>
          {[[105,-48],[130,-18],[104,60],[119,4]].map(([x,y])=>
            <circle key={x} cx={x} cy={y} r="3" fill="currentColor"/>)}
        </g>)}
        {[30,15,0].map(y=><g key={y} transform={'translate(0 '+y+')'}>
          <path d="M-74 0L0-37 74 0V7L0 44-74 7Z" fill="#081334" strokeOpacity=".6"/>
          <path d="M-74 0L0 37 74 0 0-37Z" fill="var(--tone)" fillOpacity=".64"/>
          <path d="M36 23L52 15" strokeWidth="3" className="lit"/>
        </g>)}
        <g className="service-mark">
          <rect x="-38" y="-70" width="76" height="76" rx="22" fill="#0a1737" strokeWidth="2"/>
          <path transform="translate(0 -32)" d={symbol} strokeWidth="3" className="lit"/>
        </g>
      </g>
    </svg>
  </div>
}

function ServiceCard({id,name,summary}){
  const [glow,tone]=serviceArt[id]
  return <a className="card service-card" href={'/services/'+id} style={{'--glow':glow,'--tone':tone}}>
    <ServiceArt id={id}/>
    <strong>{name}</strong>
    <p>{summary}</p>
    <em>Explore service <span aria-hidden="true">&#8599;</span></em>
  </a>
}

function Cards({type='solutions',items}){
  const grid=React.useRef(null)
  useScrollArrival('.card',grid)
  return <div ref={grid} className="grid">{items.map(([id,name,summary,,icon])=>
    type==='services' ? <ServiceCard key={id} id={id} name={name} summary={summary}/> :
    <a className="card" key={id} href={'/'+type+'/'+id}>
      {type==='solutions' && (equipment[id] ? <img className="product" alt="" loading="lazy" src={'/assets/'+equipment[id][0]}/> : <svg viewBox="0 0 24 24"><path d={services[icon][3]}/></svg>)}
      <strong>{name}</strong><p>{summary}</p><em>Learn more ↗</em>
    </a>)}</div>
}

const featured=[
  ['networks','network.jpg','Connect every floor and workspace.','#67e4fa'],
  ['cctv','camera.jpg','Monitor entrances and review footage.','#76dcff'],
  ['conferencing','video-bar.jpg','Bring remote teams into the room.','#c7adff'],
  ['managed-wifi','wifi.png','Separate staff and guest connections.','#66ecd0'],
  ['hr','team.jpg','Track shifts, attendance and leave.','#ffc78b'],
  ['public-address','microphone.jpg','Send announcements by zone.','#a9aeff'],
  ['interactive-displays','display.png','Share ideas on a touchscreen.','#6ceded'],
  ['crm','office.jpg','Track conversations and follow-ups.','#ffb59e']
].map(([id,image,caption,accent])=>{
  const [,title,,,icon]=solutions.find(item=>item[0]===id)
  return {id,image,title,caption,accent,path:services[icon][3]}
})

function SolutionSlider(){
  const rail=React.useRef(null)
  const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible,setVisible]=useState(false)
  const [touching,setTouching]=useState(false)
  const [focused,setFocused]=useState(false)
  function step(direction){
    const row=rail.current
    const width=row.children[1].getBoundingClientRect().left-row.children[0].getBoundingClientRect().left
    row.scrollTo({left:(Math.round(row.scrollLeft/width)+direction)*width})
  }
  useEffect(()=>{
    const row=rail.current
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
    observer.observe(row)
    const length=()=>row.children[featured.length].getBoundingClientRect().left-row.children[0].getBoundingClientRect().left
    function reset(){
      row.scrollTo({left:length(),behavior:'instant'})
    }
    function wrap(){
      const size=length()
      if(row.scrollLeft<size/2 || row.scrollLeft>size*1.5){
        row.scrollTo({left:row.scrollLeft+(row.scrollLeft<size?size:-size),behavior:'instant'})
      }
    }
    reset()
    let pending
    function scheduleWrap(){
      clearTimeout(pending)
      pending=setTimeout(wrap,100)
    }
    row.addEventListener('scroll',scheduleWrap)
    window.addEventListener('resize',reset)
    return ()=>{
      observer.disconnect()
      clearTimeout(pending)
      row.removeEventListener('scroll',scheduleWrap)
      window.removeEventListener('resize',reset)
    }
  },[])
  useEffect(()=>{
    if(paused || !visible || touching || focused) return
    const timer=setInterval(()=>{if(!document.hidden) step(1)},2800)
    return ()=>clearInterval(timer)
  },[paused,visible,touching,focused])
  return <section id="solutions" className="listing featured" aria-label="Our solutions" aria-roledescription="carousel">
    <small>What we do</small>
    <div className="row"><h2>Our Solutions</h2>
      <div className="slider-tools">
        <a href="/solutions">View all solutions &rarr;</a>
        <button aria-label="Previous solution" onClick={()=>step(-1)}>&larr;</button>
        <button aria-label={paused?'Play solution slides':'Pause solution slides'} onClick={()=>setPaused(!paused)}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d={paused?'M5 3L17 10 5 17Z':'M5 4h3v12H5zM12 4h3v12h-3z'}/>
          </svg>
        </button>
        <button aria-label="Next solution" onClick={()=>step(1)}>&rarr;</button>
      </div>
    </div>
    <div className="solution-track" ref={rail}
      onTouchStart={()=>setTouching(true)}
      onTouchEnd={()=>setTouching(false)} onTouchCancel={()=>setTouching(false)}
      onFocus={event=>setFocused(event.target.matches(':focus-visible'))} onBlur={()=>setFocused(false)}
      onKeyDown={event=>{
        if(['ArrowLeft','ArrowRight'].includes(event.key)){
          event.preventDefault()
          const next=event.key==='ArrowLeft'?event.target.previousElementSibling:event.target.nextElementSibling
          if(next) next.focus()
        }
      }}>
      {[-1,0,1].map(copy=>featured.map(({id,title,image,caption,accent,path})=>
        <a key={copy+id} style={{'--glow':accent}} href={'/solutions/'+id} tabIndex={copy===0?0:-1} aria-hidden={copy!==0 || undefined}>
          <div className={['network.jpg','team.jpg','office.jpg'].includes(image)?'cover':'device'}>
            <img loading="lazy" src={'/assets/'+image} alt=""/>
          </div>
          <span className="solution-symbol" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d={path}/></svg>
          </span>
          <div className="solution-label">
            <strong>{title}</strong>
            <span>{caption}</span>
          </div>
          <span className="solution-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>
          </span>
        </a>))}
    </div>
  </section>
}

function Listing({type,preview=false}){
  const [category,setCategory]=useState(Number(new URLSearchParams(location.search).get('category'))||0)
  const items=groups[type].filter(item=>type!=='solutions'||!category||category===(item[4]<5?1:2))
  return <section id={type} className="listing">
    <small>{type==='industries'?'Where we work':type==='services'?'How we help':'What we do'}</small>
    <div className="row"><h2>Our {pages[type]}</h2>
      {preview ? <a className="more" href={'/'+type}>View all {type} →</a> : type==='solutions' &&
        <div className="filters">{['All','ELV & ICT','HR & Business'].map((label,i)=>
          <button key={label} aria-pressed={category===i} className={category===i?'chosen':''} onClick={()=>setCategory(i)}>{label}</button>)}</div>}
    </div>
    <Cards key={category} type={type} items={preview?items.slice(0,3):items}/>
  </section>
}

function Contact(){
  function draft(e){
    e.preventDefault()
    const fields=new FormData(e.currentTarget)
    const body=['Name','Company','Email','Phone','Project details'].map(k=>k+': '+fields.get(k)).join('\n')
    location.href='mailto:?subject='+encodeURIComponent(fields.get('Subject'))+'&body='+encodeURIComponent(body)
  }
  return <form onSubmit={draft}>
    {['Name','Company','Email','Phone','Subject'].map(key=><label key={key}>{key}
      <input name={key} required={!['Phone','Company'].includes(key)} type={key==='Email'?'email':key==='Phone'?'tel':'text'}
        defaultValue={key==='Subject'?new URLSearchParams(location.search).get('topic')||'Project enquiry':''}/>
    </label>)}
    <label>Project details<textarea rows="5" name="Project details" required/></label>
    <p>Add the recipient address in your email app before sending.</p>
    <button className="btn">Open email draft</button>
  </form>
}

function Page(){
  const [intro,heading,copy,related]=entry?
    [entry[2],section==='solutions'?'How it works':'Project planning',entry[3],entry[4]] :
    info[section] || [{solutions:'Explore workplace technology and business software.',industries:'Find systems for your working environment.',services:'Plan a new installation or connect existing systems.'}[section]]
  const photo=section==='industries'||related>=5?'team':section==='solutions'?'network':'office'
  const ids=Array.isArray(related)?related:solutions.map((_,i)=>i).filter(i=>solutions[i]!==entry && (solutions[i][4]<5)===(related<5)).sort((a,b)=>Number(solutions[b][4]===related)-Number(solutions[a][4]===related)).slice(0,3)
  return <>
    <div className="banner" style={{'--image':'url(/assets/'+photo+'.jpg)'}}>
      <div><a href="/">Home</a> / <a href={'/'+section}>{pages[section]}</a>{entry && ' / '+title}</div>
      <h1>{title}</h1><p>{intro}</p>
    </div>
    {group && !entry ? <Listing type={section}/> : <section className="detail">
      <small>AstraNex Solutions</small><h2>{heading}</h2><p>{copy}</p>
      {section==='contact'?<Contact/>:<a className="btn" href={'/contact?topic='+encodeURIComponent(title)}>Enquire Now</a>}
      {entry && <Illustrations id={slug}/>}
      {!!ids.length && <><h2>Related solutions</h2><Cards items={ids.map(i=>solutions[i])}/></>}
    </section>}
  </>
}

function SolutionRibbon(){
  const [paused,setPaused]=useState(false)
  return <div className="ribbon">
    <div className="window">
      <div className="belt" style={{animationPlayState:paused?'paused':'running'}}>
        {[0,1].map(copy=><div key={copy} aria-hidden={copy===1}>
          {solutions.slice(0,9).map(([id,name,,,icon])=>
            <span key={id}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={services[icon][3]}/></svg>{name}</span>)}
        </div>)}
      </div>
    </div>
    <button aria-label={paused?'Play scrolling solutions':'Pause scrolling solutions'} onClick={()=>setPaused(!paused)}>
      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
        <path d={paused?'M5 3L17 10 5 17Z':'M5 4h3v12H5zM12 4h3v12h-3z'}/>
      </svg>
    </button>
  </div>
}

function IndustryPanels(){
  const [selected,select]=useState(0)
  const [id,name,summary]=groups.industries[selected]
  const photos=['office','network','team','office','network']
  return <section id="industries" className="showcase">
    <div>
      <small>Where we work</small>
      <h2>Our Industries</h2>
      <div aria-live="polite">
        <div key={id} className="industry-copy">
          <h3>{name}</h3><p>{summary}</p>
          <a className="more" href={'/industries/'+id}>Explore {name.toLowerCase()} &rarr;</a>
        </div>
      </div>
      <a className="btn" href="/industries">View all industries</a>
    </div>
    <div className="panels" role="group" aria-label="Choose an industry">
      {groups.industries.map(([key,label],i)=>
        <button key={key} aria-label={label} aria-pressed={selected===i}
          onPointerEnter={e=>{if(e.pointerType==='mouse' && matchMedia('(hover: hover)').matches) select(i)}}
          onFocus={e=>{if(e.target.matches(":focus-visible")) select(i)}} onClick={()=>select(i)}>
          <img src={'/assets/'+photos[i]+'.jpg'} alt="" loading="lazy" style={{objectPosition:(20+i*15)+'% center'}}/>
          <span>0{i+1}</span><strong>{label}</strong>
        </button>)}
    </div>
  </section>
}

function useScrollArrival(selector, container){
  useEffect(()=>{
    if(!window.IntersectionObserver) return
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        target.classList.toggle('arrive',isIntersecting)
      }
    },{rootMargin:'-72px 0px 0px'})
    const root=container?.current || document
    root.querySelectorAll(selector).forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[selector,container])
}

function App(){
  useScrollArrival('#home, .banner, .listing .row, .showcase, #about, .illustrations, footer')
  return <><Header/><main>{title?<Page/>:<>
    <Hero/>
    <SolutionRibbon/>
    <SolutionSlider/>
    <IndustryPanels/>
    <Listing type="services" preview/>
    <section id="about"><img src="/assets/office.jpg" alt="Open-plan office"/><div>
      <small>About us</small><h2>AstraNex Solutions</h2><p>{info.about[2]}</p><a className="more" href="/about">About us →</a>
    </div></section>
  </>}</main>
  <footer><div><small>AstraNex Solutions</small><h2>Plan your project</h2><a className="btn" href="/contact">Enquire Now</a></div>
    <div className="footlinks">{links.map(([key,label])=><a key={key} href={'/'+key}>{label}</a>)}</div>
  </footer></>
}
createRoot(document.getElementById('root')).render(<App/>)
