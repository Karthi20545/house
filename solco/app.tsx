import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'


import './theme.css'
import {nav,scenes,titles,services,gallery,packages,copy} from './content'
gsap.registerPlugin(ScrollTrigger)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const two=(n:number)=>String(n+1).padStart(2,'0')
function BrandMark(){return <>
  <svg viewBox="0 0 44 44" width="42" height="42" aria-hidden="true" fill="none" strokeWidth="2.7">
   <path stroke="#142b44" d="M3 38 21 5l18 33H27L16 18"/>
   <path stroke="#af8041" d="M10 38 22 17l7 13H15"/>
  </svg>
  <span>AUREVA<small>Construction</small></span>
</>}
function Nav(){
 const [open,setOpen]=useState(false)
 const header=useRef<HTMLElement>(null)
 const toggle=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  if(!open)return
  const close=()=>setOpen(false)
  function outside(e:Event){if(!header.current?.contains(e.target as Node))close()}
  function escape(e:KeyboardEvent){if(e.key==='Escape'){close();toggle.current?.focus()}}
  const desktop=matchMedia('(min-width: 821px)')
  desktop.addEventListener('change',close)
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  document.addEventListener('keydown',escape)
  return ()=>{
   desktop.removeEventListener('change',close)
   document.removeEventListener('pointerdown',outside)
   document.removeEventListener('focusin',outside)
   document.removeEventListener('keydown',escape)
  }
 },[open])
 const [active,setActive]=useState('top')
 useEffect(()=>{
  const sections=nav.map(([,id])=>document.getElementById(id)!)
  function track(){
   const passed=sections.filter(el=>el.getBoundingClientRect().top<=Math.max(100,innerHeight*.25))
   setActive(passed.at(-1)?.id || 'top')
  }
  track()
  window.addEventListener('scroll',track,{passive:true})
  window.addEventListener('resize',track)
  return ()=>{window.removeEventListener('scroll',track);window.removeEventListener('resize',track)}
 },[])
 return <header ref={header}>
 <a className="brand" onClick={()=>setOpen(false)} href="#top" aria-label="Aureva Construction home">
  <BrandMark/>
 </a>
 <button ref={toggle} type="button" className="menu" aria-label={open?'Close menu':'Open menu'} aria-controls="main-menu" aria-expanded={open} onClick={()=>setOpen(!open)}><span/><span/></button>
 <nav id="main-menu" aria-label="Main navigation" className={open?'open':''}>
  {nav.map(([name,id])=><a key={id} aria-current={active===id?'location':undefined} onClick={()=>setOpen(false)} href={'#'+id}>{name}</a>)}
 </nav>
 </header>
}
function SceneSequence({onProgress}:{onProgress:React.Dispatch<React.SetStateAction<number>>}){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const root=ref.current!
  const facade=root.querySelector<HTMLElement>('.facade')!
  const layers=Array.from(facade.children) as HTMLElement[]
  const entrance=root.querySelector<HTMLElement>('.entrance')!
  const door=root.querySelector<HTMLElement>('.door')!
  const room=root.querySelector<HTMLElement>('.room')!
  const section=root.closest('section')!
  let w=0,h=0,x=0,y=0,dw=0,dh=0
  function measure(){
   const img=layers[3].querySelector('img')!
   w=root.clientWidth;h=root.clientHeight
   const cover=getComputedStyle(img).objectFit==='cover'
   const width=cover?Math.max(img.clientWidth,img.clientHeight*762/506):img.clientWidth
   const height=cover?width*506/762:img.clientHeight
   x=w/2-width*60.5/762
   y=img.offsetTop+img.clientHeight/2+height*115/506
   dw=width*47/762;dh=height*104/506
   update()
  }
  const camera={p:reduced?1:0}
  function update(){
   const position=camera.p*6.4
   const ease=(start:number,len:number)=>{
    const t=gsap.utils.clamp(0,1,(position-start)/len)
    return t*t*(3-2*t)
   }
   const approach=ease(3.38,1.12),open=ease(4.48,.76),walk=ease(5.18,1.1)
   const close=Math.min(.84*h/dh,.78*w/dw)
   const scale=Math.pow(close,approach)*Math.pow(1.06*w/(dw*close),walk)
   const cx=x+(w/2-x)*approach,cy=y+(h/2-y)*approach
   facade.style.visibility=walk>=1?'hidden':'visible'
   layers.slice(0,3).forEach(layer=>layer.style.visibility=position>3?'hidden':'visible')
   facade.style.transform='translate('+(cx-x*scale)+'px,'+(cy-y*scale)+'px) scale('+scale+')'
   entrance.style.cssText='left:'+cx+'px;top:'+cy+'px;width:'+dw*scale+'px;height:'+dh*scale+'px;opacity:'+ease(3.45,.67)
   door.style.transform='perspective(140cqw) rotateY('+open*92+'deg)'
   room.style.transform='scale('+(1+.32*walk)+')'
   room.style.opacity=String(.58+.42*open)
   section.classList.toggle('entering',position>3.48 && position<6.13)
   layers.slice(1).forEach((layer,i)=>{
    const amount=Math.min(1,Math.max(0,(position-i-.12)/.84))
    layer.style.maskImage=amount===1?'none':''
    layer.style.setProperty('--edge',(101-115*amount)+'%')
   })
   root.closest('section')!.dataset.stage=String(Math.min(3,Math.floor(position+.43)))
  }
  measure()
  const observer=new ResizeObserver(measure)
  observer.observe(root)
  const tween=reduced?null:gsap.to(camera,{p:1,ease:'none',onUpdate:update,
   scrollTrigger:{trigger:'#top',start:'top top',end:'bottom bottom',scrub:.5}})
  return ()=>{observer.disconnect();tween?.scrollTrigger?.kill();tween?.kill()}
 },[])
 return <div ref={ref} className="journey" role="img" aria-label="Villa construction from foundation to completed home">
  <div className="facade">{scenes.map((name,i)=><div key={name} className="villa">
   <img src={'./assets/villa'+i+'.webp'} alt="" onLoad={()=>onProgress(n=>n+1)} onError={()=>onProgress(n=>n+1)}/>
  </div>)}</div>
  <div className="entrance"><img className="room" src="./assets/hero-4.jpg" alt=""/><div className="door"/></div>
 </div>
}
function Hero(){
 const [loaded,setLoaded]=useState(0)
 return <section id="top" data-stage="0"><div className="film">
 <SceneSequence onProgress={setLoaded}/>
 <div className="shade"/>
 {titles.map(([a,b],i)=><div className={'title t'+i} key={a}>
 {i===0?<h1>{a}</h1>:<h2>{a} <em>{b}</em></h2>}
 {i===0&&<><p><em>You bring the plot.</em> We build your home.</p><a className="pill" href="#viewing">Plan your home ↗</a></>}
 {i===3&&<a className="pill" href="#viewing">{copy.book} ↗</a>}</div>)}
 {loaded<4&&<div className="loader">AUREVA · {Math.round(loaded/4*100)}%</div>}
 </div></section>
}
function Heading({words}:{words:string[]}){return <h2>{words[0]} <em>{words[1]}</em></h2>}
function VillaComparison(){
 const frame=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(reduced)return
  const box=frame.current!
  const section=box.closest('section')!
  // Pin the whole section, centering the photo if the copy stacks above it.
  const reveal=gsap.fromTo(box,{'--split':'100%'},{
   '--split':'0%',ease:'none',
   scrollTrigger:{
    trigger:section,pin:true,pinSpacing:true,scrub:true,invalidateOnRefresh:true,
    start:()=>section.offsetHeight<=innerHeight?'center center':'top '+Math.round(innerHeight/2-box.offsetTop-box.offsetHeight/2)+'px',
    end:()=>'+='+Math.max(1450,Math.round(innerHeight*2.45))
   }
  })
  return ()=>{reveal.scrollTrigger?.kill();reveal.kill()}
 },[])
 return <div className="comparison" ref={frame}>
  <div className="after"><img loading="lazy" src="./assets/about-after.png" alt="Completed modern villa with a white facade and double-height glazing"/><small>After</small></div>
  <div className="before"><img loading="lazy" src="./assets/about-before.webp" alt="Concept of the villa under construction"/><small>Before</small></div>
  <div className="split-line" aria-hidden="true"/>
 </div>
}
function ServiceCards(){
 const ring=useRef<HTMLDivElement>(null)
 const [active,setActive]=useState(0)
 useEffect(()=>{
  if(reduced)return
  const cards=Array.from(ring.current!.children) as HTMLElement[]

  const motion={index:0}
  const render=()=>{
   const step=Math.floor(motion.index)
   const t=motion.index-step
   const position=step+t*t*(3-2*t)
   setActive(Math.round(position))
   cards.forEach((card,i)=>{
    const n=cards.length
    const delta=(i-position+n*1.5)%n-n/2
    const d=Math.abs(delta)
    if(d>=3){card.style.visibility='hidden';return}
    card.style.visibility='visible'
    card.style.zIndex=String(Math.round(300-d*100))
    card.style.opacity=String(Math.min(1,3-d))
    card.style.transform='translateX('+(delta*64)+'%) perspective(1000px) rotateY('+(-Math.sign(delta)*Math.min(d,1)*19)+'deg) scale('+(1-.068*d)+')'
    card.style.filter='brightness('+(1-.16*d)+')'
   })
  }
  render()
  const tween=gsap.to(motion,{index:services.length-1,ease:'none',onUpdate:render,
   scrollTrigger:{trigger:'#services',start:'top top',end:'bottom bottom',scrub:.42,snap:{snapTo:1/(services.length-1),directional:false,inertia:false,delay:.14,duration:{min:.15,max:.38},ease:'power2.out'}}})
  return ()=>{tween.scrollTrigger?.kill();tween.kill()}
 },[])
 return <div className="service-showcase">
  {!reduced&&<div className="service-backdrop" aria-hidden="true">{services.map(([name,,image],i)=><img key={name} src={'./assets/'+image} style={{opacity:active===i?1:0}} alt=""/>)}</div>}
  <div className="orbit"><div className="wheel" ref={ring}>
   {services.map(([name,text,image],i)=><article key={name} aria-current={!reduced&&active===i?'step':undefined}>
    <img src={'./assets/'+image} alt=""/>
    <div className="poster-title"><h3>{name}</h3></div>
    {reduced&&<p>{text}</p>}
   </article>)}
  </div></div>
  {!reduced&&<div className="service-caption">
   <p key={active}>{services[active][1]}</p>
   <a className="pill" href="#viewing">Plan your build ↗</a>
  </div>}
 </div>
}
function Services(){
 return <><section id="about"><div className="block intro"><div className="about-copy">
 <small className="eyebrow">About Us / Aureva</small>
 <Heading words={['One team,','from plot to keys.']}/>
 <p>Already own a plot? Tell us where it is, what you want to spend and how your family lives. Our civil engineering team plans the layout, prepares an estimate and manages construction, plumbing, electrical work and interiors right through to handover.</p>
 <a className="pill" href="#part2">Compare build packages ↓</a></div><VillaComparison/>
 </div></section>
 <section id="services"><div className="block"><div className="service-head"><div><small className="eyebrow">Services</small><Heading words={['How we build','your home.']}/></div></div>
 <ServiceCards/></div></section><section aria-hidden="true">
 <div className="ticker" aria-hidden="true"><div>{copy.ribbon.repeat(6)}</div></div></section></>
}
function Gallery(){
 const [{current,from},setSlide]=useState({current:0,from:0})
 useEffect(()=>{
  if(reduced)return
  let previous=-1
  const update=(self:ScrollTrigger)=>{
   const next=Math.min(gallery.length-1,Math.floor(self.progress*gallery.length))
   if(next===previous)return
   setSlide({current:next,from:previous<0?0:Math.sign(next-previous)})
   previous=next
  }
  const trigger=ScrollTrigger.create({trigger:'#part1',start:'top top',end:'bottom bottom',onUpdate:update,onRefresh:update})
  update(trigger)
  return ()=>trigger.kill()
 },[])
 return <section id="part1" aria-label="Modern house design concepts"><div className="gallery"><div className="slides">{gallery.map(([name,desc,image],i)=>
 <figure key={name} className={from>0?"slide-forward":from<0?"slide-back":undefined} hidden={!reduced&&current!==i}><img loading="eager" src={'./assets/'+image} alt={name}/><figcaption><b>{two(i)}</b><div><h3>{name}</h3>{desc}</div></figcaption></figure>)}</div></div></section>
}
type Selection={unit:number,choose:(n:number)=>void}
function PlanSection({unit,choose}:Selection){
 const pack=packages[unit]
 return <section id="part2" className="block"><small className="eyebrow">Construction packages</small>
 <Heading words={['How much should','we take on?']}/>
 <div className="columns"><div>
 {packages.map(({name,tag},i)=><button key={name} aria-pressed={unit===i} onClick={()=>choose(i)}>{name}<small>{tag}</small></button>)}
 <p>Final pricing depends on your site, built-up area and material choices. Agree on inclusions and exclusions before signing.</p></div>
 <article className="scope" aria-live="polite"><img src={'./assets/'+pack.image} alt="" loading="lazy"/>
 <p>{pack.text}</p><ul>{pack.items.map(item=><li key={item}>{item}</li>)}</ul>
 <a className="pill" href="#viewing">Plan this project ↓</a></article></div></section>
}
function Interior(){
 return <section id="part3" className="block"><img loading="lazy" src="./assets/hero-5.jpg" alt="Finished living room with concealed lighting"/><div><small className="eyebrow">Turnkey handover</small><Heading words={['Before you','move in.']}/><p>Walk through every room with the site team. We check doors, taps, switches and finishes, record any corrections and review them with you before handing over the keys.</p><a href="#viewing" className="pill">Start your brief ↓</a></div></section>
}
function Projects(){
 return <section className="block" id="projects">
 <small className="eyebrow">Our Projects / Concept gallery</small>
 <Heading words={['Our','projects.']}/>
 <div className="project-grid">
 <article><img loading="lazy" src="./assets/villa3.webp" alt="Two-storey villa with a curved balcony and sheltered driveway"/><h3>Courtyard villa</h3><p>Stone cladding, a planted balcony and a covered entrance give this two-storey family home its character.</p></article>
 <article><img loading="lazy" src="./assets/hero-4.jpg" alt="Warm open-plan living room with timber finishes"/><h3>Garden lounge</h3><p>Built-in storage and concealed lighting frame a living space that opens onto the terrace.</p></article>
 </div><a className="pill" href="#viewing">Discuss your project ↓</a></section>
}
function Contact({unit,choose}:Selection){
 const [saved,setSaved]=useState(false)
 return <section className="block" id="viewing"><small className="eyebrow">Contact Us / Project enquiry</small><Heading words={['Tell us about','your build.']}/><div className="columns">
 <div><h3>Start with your plot</h3><p>No drawings yet? Start with the location and your contact details. Add your plot dimensions, preferred rooms and budget if you know them.</p><p>Download your requirements to share with our engineer. Your details stay on your device until you share them.</p></div>
 <form onChange={()=>setSaved(false)} onSubmit={e=>{
 e.preventDefault()
 const data=new FormData(e.currentTarget)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['AUREVA / Project enquiry\n',Array.from(data,([k,v])=>k+' — '+v).join('\n')],{type:'text/plain'}))
 link.download='AUREVA-project-brief.txt';link.click();setSaved(true);setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }}>
 <label>Your name<input required name="Name" autoComplete="name"/></label>
 <label>Phone or email<input required name="Contact"/></label>
 <label>Plot location<input required name="Location"/></label>
 <label>Approximate built-up area (sq ft)<input type="number" min="1" name="Area (sq ft)" placeholder="Optional"/></label>
 <label>Package<select name="Package" value={packages[unit].name} onChange={e=>choose(e.target.selectedIndex)}>{packages.map(x=><option key={x.name}>{x.name}</option>)}</select></label>
 <label>Project notes<textarea name="Notes" rows={3} placeholder="Bedrooms, floors, budget and timeline"/></label>
 <button className="pill">Download project brief ↓</button><output>{saved&&'Your brief is ready to share. No enquiry has been sent.'}</output></form></div></section>
}
function Footer(){
 return <footer id="footer">
  <div className="footer-inner">
   <div className="footer-grid">
    <div className="footer-identity">
     <a className="brand" href="#top" aria-label="Aureva Construction home"><BrandMark/></a>
     <p className="footer-tagline">Your land, your budget, your home. We take care of the design, construction and finishing.</p>
     <div className="footer-status"><span className="status-dot" aria-hidden="true"/>Custom homes on your land</div>
    </div>
    <div className="footer-col" role="navigation" aria-label="Footer navigation">
     <h3>Explore</h3>
     <ul>
      {nav.map(([label,id])=><li key={id}><a href={'#'+id}>{label}</a></li>)}
     </ul>
    </div>
    <div className="footer-col" aria-label="Build packages">
     <h3>Capabilities</h3>
     <ul>
      {packages.map(pkg=><li key={pkg.name}><a href="#part2">{pkg.name}</a></li>)}
      <li><a href="#projects">Featured projects</a></li>
     </ul>
    </div>
    <div className="footer-col footer-cta-col">
     <h3>Private Consultations</h3>
     <p>Prepare your plot details for a conversation with our engineer.</p>
     <div className="footer-actions">
      <a className="pill" href="#viewing">Plan your build ↗</a>
      <a className="to-top" href="#top" aria-label="Back to top">Back to top <span aria-hidden="true">↑</span></a>
     </div>
    </div>
   </div>
   <div className="footer-base">
    <span>© {new Date().getFullYear()} Aureva Construction. All rights reserved.</span>
    <span className="footer-meta">Structural Engineering · Civil Works · Turnkey Interiors</span>
   </div>
  </div>
 </footer>
}
function App(){
 const [unit,choose]=useState(2)
 useEffect(()=>{


 ScrollTrigger.create({trigger:'#part1',start:'top 40px',end:'bottom 40px',onToggle:self=>document.body.classList.toggle('cream',self.isActive)})
 if(!reduced){
 gsap.to('#part3 img',{yPercent:12,ease:'none',scrollTrigger:{trigger:'#part3',scrub:true}})
 ScrollTrigger.create({onUpdate:self=>gsap.to('.ticker',{filter:'blur('+Math.min(5,Math.abs(self.getVelocity())/1400)+'px)',duration:.15,overwrite:true})})
 ScrollTrigger.addEventListener('scrollEnd',()=>gsap.to('.ticker',{filter:'blur(0px)',overwrite:true}))
 }
 const cursor=document.querySelector<HTMLElement>('.cursor')!
 document.onpointermove=e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px'}
 ScrollTrigger.refresh()
 const target=document.getElementById(location.hash.slice(1))
 if(target) requestAnimationFrame(()=>target.scrollIntoView())

 },[])
 return <><Nav/><main><Hero/><Services/><Gallery/><PlanSection unit={unit} choose={choose}/><Interior/><Projects/><Contact unit={unit} choose={choose}/></main><Footer/><div className="cursor"/></>
}
createRoot(document.getElementById('root')!).render(<App/>)













