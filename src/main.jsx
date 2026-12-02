import React,{useState,useEffect,useLayoutEffect,useRef,createContext,useContext,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Link,NavLink,useLocation,useNavigate} from 'react-router-dom'
import i18next from 'i18next'
import {MotionConfig,motion,useReducedMotion,animate} from 'framer-motion'
import {MapPin,Search,Menu,X,ChevronDown,ChevronLeft,ChevronRight,Pause,Play,Users,House,BookOpen,Map, Megaphone,FileText,Leaf,Landmark,CalendarDays,ArrowUp,ExternalLink,Receipt,HandHeart,Droplets,Download,Printer,Languages,Contrast, Phone} from 'lucide-react'
import {name,location,map,empty,provisional,stats,pages,groups,services,schemes,labels,portals,photos,photoSource,recordPages} from './content'
import DocumentTable from './document-table'
import Calendar from './calendar'
import {about,figures,censusStatus,sourcePages} from './village-data'
import {recordFields} from './record-fields'
import './style.css'

import {campaignPages,campaignPath,campaignTitle,components,criteria,programmeKinds,resolution} from './campaign-data'
const loadPublicInfo=()=>import('./public-info')
const EditorialSections=lazy(()=>loadPublicInfo().then(m=>({default:m.EditorialSections})))
const HistoricalPanels=lazy(()=>loadPublicInfo().then(m=>({default:m.HistoricalPanels})))
const LiteracyBars=lazy(()=>loadPublicInfo().then(m=>({default:m.LiteracyBars})))
const CensusTables=lazy(()=>loadPublicInfo().then(m=>({default:m.CensusTables})))
const DetailGuidance=lazy(()=>loadPublicInfo().then(m=>({default:m.DetailGuidance})))
const SourceLinks=lazy(()=>loadPublicInfo().then(m=>({default:m.SourceLinks})))
const CampaignPage=lazy(()=>import('./campaign').then(m=>({default:m.CampaignPage})))
const ProjectComparison=lazy(()=>import('./campaign').then(m=>({default:m.ProjectComparison})))
const campaignIds=new Set(campaignPages.map(([id])=>id))
const kindMatches=(r,id)=>programmeKinds[id]?.includes(r.kind)||r.kind===recordPages[id]||(id==='gram-sabha'&&r.kind==='resolutions')
const Admin=lazy(()=>import('./admin'))
const StatsChart=lazy(()=>import('./chart'))
const Locale=createContext(0)
const Content=createContext({items:[],error:false})
i18next.init({lng:'mr',fallbackLng:'mr',resources:{mr:{translation:{search:'शोधा',all:'सर्व',next:'पुढील',previous:'मागील'}},en:{translation:{search:'Search',all:'All',next:'Next',previous:'Previous'}}}})
const langPath=(id,l)=>l?'/en'+(id?'/'+id:''):'/'+id
const useL=()=>useContext(Locale)
const T=({v})=>v[useL()]
function RouteLink({id='',children,...props}) {
 const l=useL()
 return <Link to={langPath(id,l)} {...props}>{children??pages[id]?.title[l]}</Link>
}
const icons={'residence-certificate':House,'marriage-registration':Users,'property-tax':Receipt,'water-tax':Droplets,schemes:HandHeart,'grievance-support':Megaphone,'application-downloads':Download,'digital-8a':Map,'emergency-helplines':Phone}
const statIcons=[Users,House,BookOpen,Map]

function Header({id}) {
 const l=useL(), {pathname,search}=useLocation(), nav=useNavigate(),{items}=useContext(Content)
 const office=items.find(r=>r.kind==='pages'&&r.slug==='contact')?.details
 const branding=items.find(r=>r.kind==='settings'&&r.slug==='branding')
 const brandImg=branding?.media?.endsWith('.webp')?branding.media:'/icon.svg'
 const tagline=branding?.body||['समृद्ध गाव, सक्षम ग्रामपंचायत','Prosperous Village. Empowered Governance.']
 const [mobile,setMobile]=useState(()=>matchMedia('(max-width:1060px)').matches)
 const drawer=useRef(null)
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[scale,setScale]=useState(Number(localStorage.getItem('text-scale'))||1),[contrast,setContrast]=useState(localStorage.getItem('contrast')==='true')
 useEffect(()=>{
  const media=matchMedia('(max-width:1060px)')
  const update=()=>{setMobile(media.matches);setOpen(false)}
  media.addEventListener('change',update)
  return ()=>media.removeEventListener('change',update)
 },[])
 useLayoutEffect(()=>{
  const dialog=drawer.current
  if(!dialog)return
  if(open&&!dialog.open)dialog.showModal()
  if(!open&&dialog.open)dialog.close()
 },[open,mobile])
 useEffect(()=>{setOpen(false);document.querySelectorAll('nav details[open]').forEach(el=>el.removeAttribute('open'))},[pathname,search])
 useEffect(()=>{document.documentElement.style.fontSize=scale*100+'%';document.documentElement.classList.toggle('contrast',contrast);localStorage.setItem('text-scale',scale);localStorage.setItem('contrast',contrast)},[scale,contrast])
 function searchSite(e){e.preventDefault();if(query.trim()) nav(langPath('search',l)+'?q='+encodeURIComponent(query.trim()))}
 const navigation=<div className="wrap nav-inner">
   <NavLink end to={langPath('',l)}>{pages[''].title[l]}</NavLink>
   {groups.map(([m,e,ids])=>ids.length===1?<NavLink key={e} to={langPath(ids[0],l)}>{l?e:m}</NavLink>:<details key={e} className={ids.includes(id.split('/')[0])?'current':''}><summary>{l?e:m}<ChevronDown size={14}/></summary><div className={'dropdown'+(ids.length>6?' dropdown-wide':'')}>{ids.map(it=><RouteLink key={it} id={it}/>)}{ids.includes('citizen-services')&&['certificates','tax'].map(category=><Link key={category} to={langPath('citizen-services',l)+'?category='+category}>{labels[category][l]}</Link>)}</div></details>)}
   <NavLink to={langPath('contact',l)}>{pages.contact.title[l]}</NavLink>
  </div>
 return <>
  <a href="#content" className="skip"><T v={['मुख्य मजकुराकडे जा','Skip to content']}/></a>
  <div className="utility"><div className="wrap utility-inner"><span><MapPin size={14}/> <T v={location}/></span>{office?.officeHours?.[l]&&<span className="office-hours">{office.officeHours[l]}</span>}<div className="utility-controls">
   <RouteLink id={id} to={langPath(id,l?0:1)+search} lang={l?'mr':'en'}><Languages size={15}/> {l?'मराठी':'English'}</RouteLink>
   <button aria-label={l?'A− Decrease text size':'A− मजकूर लहान करा'} onClick={()=>setScale(n=>Math.max(.9,n-.1))}>A−</button>
   <button aria-label={l?'A Reset text size':'A मजकूर आकार पूर्ववत करा'} onClick={()=>setScale(1)}>A</button>
   <button aria-label={l?'A+ Increase text size':'A+ मजकूर मोठा करा'} onClick={()=>setScale(n=>Math.min(1.3,n+.1))}>A+</button>
   <button aria-pressed={contrast} aria-label={l?'High contrast':'उच्च विरोधाभास'} onClick={()=>setContrast(!contrast)}><Contrast size={17}/></button>
  </div></div></div>
  <header className="brand wrap">
   <RouteLink className="identity"><img src={brandImg} alt="" width="58" height="58"/><span><strong>{name[l]}</strong><small lang={l?'mr':'en'}>{name[1-l]}</small><span className="brand-tagline">{tagline[l]}</span></span></RouteLink>
   <div className="brand-tools"><form className="site-search" onSubmit={searchSite}><input type="search" aria-label={l?'Search website':'संकेतस्थळावर शोधा'} placeholder={l?'Search the portal':'संकेतस्थळावर शोधा'} value={query} onChange={e=>setQuery(e.target.value)}/><button aria-label={i18next.t('search',{lng:l?'en':'mr'})}><Search size={19}/></button></form>
   <RouteLink className="button subtle brand-services" id="citizen-services"><FileText size={17}/>{pages['citizen-services'].title[l]}</RouteLink>
   <RouteLink className="contact" id="contact"><Phone size={17}/>{pages.contact.title[l]}</RouteLink>
   <button className="menu-toggle" aria-expanded={open} aria-controls="main-menu" aria-haspopup="dialog" aria-label={l?'Menu':'मेनू'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
  </header>
  {mobile?<dialog ref={drawer} className="mobile-drawer" id="main-menu" aria-labelledby="mobile-menu-title" onClose={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
   <div className="drawer-content"><div className="drawer-header"><strong id="mobile-menu-title">{l?'Main menu':'मुख्य मेनू'}</strong><button type="button" aria-label={l?'Close menu':'मेनू बंद करा'} onClick={()=>setOpen(false)}><X size={22}/></button></div>
   <nav id="nav" className="drawer-navigation" aria-label={l?'Main navigation':'मुख्य नेव्हिगेशन'}>{navigation}</nav></div>
  </dialog>:<nav className="navigation" id="nav" aria-label={l?'Main navigation':'मुख्य नेव्हिगेशन'} onKeyDown={e=>{if(e.key==='Escape'){const menu=e.target.closest('details[open]');if(menu){menu.open=false;menu.querySelector('summary').focus()}}}}>{navigation}</nav>}

 </>
}
const slides=[
 {image:'temple',lines:[['लोकसहभागातून विकास,','विकासातून समृद्धी.'],['Development through participation.','Prosperity through development.']],description:['ऐतिहासिक वारसा, कृषी संस्कृती, लोकसहभाग आणि पारदर्शक प्रशासनाच्या माध्यमातून स्वच्छ, हरित, सक्षम व आधुनिक माळशिरसच्या दिशेने वाटचाल.','Drawing on our heritage, farming traditions, community participation and transparent governance to build a cleaner, greener, stronger Malshiras.'],link:campaignPath},
 {image:'landscape',lines:[['लोकसहभाग आणि श्रमदान','गावाच्या विकासासाठी.'],['Working together','for village development.']],description:['ग्रामसभा, श्रमदान आणि विकासाच्या प्राधान्यांची माहिती पहा.','Explore the Gram Sabha, voluntary work and local development priorities.'],link:'public-participation'},
 {image:'carvings',lines:[['डिजिटल ग्रामपंचायत,','सशक्त ग्रामस्थ.'],['Digital Panchayat.','Empowered Citizens.']],description:['अर्ज, योजना आणि ग्रामपंचायतीच्या सार्वजनिक माहितीचे दुवे शोधा.','Find application guidance, schemes and public Panchayat information.'],link:'government-schemes'}
]
function Hero(){
 const l=useL(), reduce=useReducedMotion(),{items}=useContext(Content)
 const configured=items.filter(r=>r.kind==='banners'&&r.media&&r.media.endsWith('.webp'))
 const all=configured.length?configured.map(r=>({image:r.slug,media:r.media,lines:r.title.map(t=>[t]),description:r.body,link:r.url?.startsWith('/')?r.url.slice(1):'citizen-services'})):slides
 const [idx,setIdx]=useState(0),[playing,setPlaying]=useState(false),[hover,setHover]=useState(false)
 useEffect(()=>{if(!playing||reduce||hover)return;const id=setInterval(()=>setIdx(i=>(i+1)%all.length),6500);return()=>clearInterval(id)},[playing,reduce,hover,all.length])
 const s=all[idx%all.length]
 const templePhoto=!s.media&&s.image==='temple'
 const heroRef=useRef(null)
 useLayoutEffect(()=>{
  const hero=heroRef.current
  const headerElements=document.querySelectorAll('.utility, .brand, .navigation')
  function updateHeight(){
   const headerHeight=Array.from(headerElements, el=>el.getBoundingClientRect().height).reduce((total,height)=>total+height,0)
   hero.style.setProperty('--portal-header-height',headerHeight+'px')
  }
  const observer=new ResizeObserver(updateHeight)
  headerElements.forEach(el=>observer.observe(el))
  updateHeight()
  return ()=>observer.disconnect()
 },[])

 function move(n){setPlaying(false);setIdx((idx+n+all.length)%all.length)}
 return <section ref={heroRef} className="hero" aria-roledescription={l?'carousel':'छायाचित्र मालिका'} aria-label={name[l]} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setHover(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setHover(false)}}>
  <picture key={s.image}><source media="(max-width: 690px)" srcSet={s.media||'/photos/'+s.image+'-small.webp'}/><img className={'hero-image'+(templePhoto?' hero-image-temple':'')} src={s.media||'/photos/'+s.image+'.webp'} alt="" fetchPriority={idx===0?'high':'auto'}/></picture>
  <div className={'wrap hero-inner'+(templePhoto?' hero-inner-featured':'')}>
   <motion.div key={idx} className="hero-copy" initial={reduce?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.35}}>
    <span className="hero-location"><MapPin size={16}/>{location[l]}</span>
    <p className="eyebrow hero-tag"><T v={['परंपरा • प्रगती • पारदर्शकता','Heritage • Progress • Transparency']}/></p>
    <h1>{s.lines[l].map(line=><span key={line}>{line}</span>)}</h1>
    {templePhoto&&<p className="hero-motto"><T v={['समृद्ध गाव, सक्षम ग्रामपंचायत.','A prosperous village, a capable Panchayat.']}/></p>}
    <p className="hero-description">{s.description[l]}</p>
    <div className="actions"><RouteLink id={s.link} className="button gold">{s.link===campaignPath?(l?'Explore the campaign':'अभियानाची माहिती'):pages[s.link]?.title[l]||(l?'Learn more':'अधिक माहिती')}</RouteLink><RouteLink id="citizen-services" className="button outline"/></div>
   </motion.div>
   <div className="hero-controls" aria-label={l?'Slide controls':'छायाचित्र नियंत्रणे'}>
    <button onClick={()=>move(-1)} aria-label={i18next.t('previous',{lng:l?'en':'mr'})}><ChevronLeft size={20}/></button>
    {all.map((slide,i)=><button key={slide.image} className={'dot '+(i===idx?'selected':'')} aria-label={slide.lines[l].join(' ')} aria-current={i===idx?'true':undefined} onClick={()=>move(i-idx)}><span/></button>)}
    <button onClick={()=>move(1)} aria-label={i18next.t('next',{lng:l?'en':'mr'})}><ChevronRight size={20}/></button>
    {!reduce&&<button onClick={()=>setPlaying(!playing)} aria-label={playing?(l?'Pause':'थांबवा'):(l?'Play':'सुरू करा')}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>}
   </div>
  </div>
 </section>
}
function Counter({value}){
 const node=useRef(null)
 const counted=useRef(false)
 const reduce=useReducedMotion()
 const match=value.match(/^([\d,.]+)(.*)$/)
 const [display,setDisplay]=useState(value)
 useEffect(()=>{
  if(!match||reduce||counted.current||!('IntersectionObserver' in window))return
  let animation
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return
   observer.disconnect()
   counted.current=true
   const target=Number(match[1].replaceAll(',',''))
   const decimals=match[1].split('.')[1]?.length||0
   animation=animate(0,target,{duration:.95,onUpdate:n=>setDisplay(n.toLocaleString('en',{minimumFractionDigits:decimals,maximumFractionDigits:decimals})+match[2])})
  })
  observer.observe(node.current)
  return ()=>{observer.disconnect();if(animation){animation.stop();setDisplay(value)}}
 },[value,reduce])
 return <strong ref={node}><span className="visually-hidden">{value}</span><span aria-hidden="true">{reduce?value:display}</span></strong>
}
function StatStrip(){
 const l=useL(),{items}=useContext(Content)
 const slugs=['population','households','literacy','area']
 const display=stats.map(([value,m,e],i)=>{
  const item=items.find(r=>r.kind==='statistics'&&r.slug===slugs[i])
  return [item?.body[l]||value,item?.title[0]||m,item?.title[1]||e]
 })
 const label=display.every(([value],i)=>value===stats[i][0])?provisional[l]:(l?'Village statistics · See source notes':'गावाची आकडेवारी · संदर्भ पहा')
 return <section className="stats"><div className="wrap"><div className="stats-grid">{display.map(([value,m,e],i)=>{const Icon=statIcons[i];return <div key={e}><Icon size={27}/><span><Counter key={value} value={value}/><small>{l?e:m}</small></span></div>})}</div><p><RouteLink id="village-statistics">{label}</RouteLink></p></div></section>
}
function SectionHead({eyebrow,heading,body,children}){
 return <div className="section-head public-reveal"><div>{eyebrow&&<p className="eyebrow">{eyebrow}</p>}<h2>{heading}</h2>{body&&<p>{body}</p>}</div>{children}</div>
}
function Catalog({kind,compact=false}){
 const l=useL(),{items}=useContext(Content)
 const base=kind==='services'?services:schemes
 const root=kind==='services'?'citizen-services':'government-schemes'
 const all=mergedCatalog(base,items.filter(i=>i.kind===kind))
 const {search}=useLocation()
 const [query,setQuery]=useState(''),[category,setCategory]=useState(()=>new URLSearchParams(search).get('category')||'')
 const filtered=all.filter(r=>(!category||r.category===category)&&matches(r,query))
 const quickSlugs=['birth-certificate','death-certificate','property-tax','water-tax','schemes','application-downloads','grievance-support','digital-8a']
 const visible=compact?quickSlugs.map(slug=>filtered.find(r=>r.slug===slug)).filter(Boolean):filtered
 return <>
 {!compact&&<div className="filters"><input type="search" aria-label={i18next.t('search',{lng:l?'en':'mr'})} placeholder={i18next.t('search',{lng:l?'en':'mr'})} value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label={l?'Category':'वर्ग'} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{i18next.t('all',{lng:l?'en':'mr'})}</option>{[...new Set(all.map(x=>x.category).filter(Boolean))].map(c=><option value={c} key={c}>{labels[c]?.[l]||c}</option>)}</select></div>}
 <div className={'cards '+(compact?'home-cards':'')}>{visible.map(r=>{const Icon=kind==='services'?(icons[r.slug]||FileText):HandHeart;return <RouteLink className="card service-card" id={root+'/'+r.slug} key={r.slug}><span className="tile-icon"><Icon size={23}/></span><h3>{r.title[l]}</h3>{!compact&&<p>{r.body[l]}</p>}<ChevronRight className="card-chevron" size={18}/></RouteLink>})}</div>
 {!filtered.length&&<Empty v={['जुळणारे निकाल नाहीत.','No matching results.']}/>}
 </>
}
function matches(r,q){return [r.title,r.body,r.category].flat().join(' ').toLocaleLowerCase().includes(q.trim().toLocaleLowerCase())}
function mergedCatalog(base,records){return [...base.filter(x=>!records.some(r=>r.slug===x.slug)),...records]}
function Empty({v=empty}){return <div className="empty"><FileText size={24}/><p><T v={v}/></p></div>}
function AboutBlock({onHome=true}){
 const l=useL()
 return <section className="section about-section"><div className="wrap editorial public-reveal">
  <figure><img src="/photos/landscape-small.webp" alt={photos[2][l+1]} loading="lazy"/><figcaption>{photos[2][l+1]}</figcaption></figure>
  <div><p className="eyebrow"><T v={['आपलं गाव, आपला अभिमान','Our village']}/></p><h2><T v={['आपलं माळशिरस, आपला अभिमान.','Our Malshiras, Our Pride.']}/></h2>
  {(onHome?[about[0],about[2]]:about).map(paragraph=><p key={paragraph[1]}>{paragraph[l]}</p>)}
  {onHome&&<div className="highlights">{[[Landmark,'ऐतिहासिक वारसा','Historical heritage'],[Leaf,'कृषी संस्कृती','Agricultural culture'],[Users,'लोकसहभाग','Community participation'],[Droplets,'शाश्वत विकास','Sustainable development']].map(([Icon,m,e])=><span key={e}><Icon size={20}/>{l?e:m}</span>)}</div>}
  <RouteLink id={onHome?'about-village':'history'} className="button primary"><T v={onHome?['गावाविषयी अधिक जाणून घ्या','Explore Our Village']:pages.history.title}/></RouteLink></div>
 </div></section>
}
function Home(){
 const l=useL(),{items}=useContext(Content)
 const latest=items.find(r=>r.kind==='notices')
 const comparison=items.find(r=>r.kind==='projects'&&r.beforePhoto&&r.afterPhoto&&r.details?.beforeDate&&r.details?.afterDate)
 const featured=[
  ['representatives',['representatives']],['development-works',['projects']],
  ['village-initiatives',['initiatives']],['public-participation',['participation']],
  ['awards-visits',['awards','official-visits']],['media-centre',['press']]
 ]
 const featureTitles={
  'development-works':['ग्रामविकासाची नवी दिशा','Village development showcase'],
  'public-participation':['एक गाव, एक संकल्प','One village, a shared commitment'],
  'awards-visits':['माळशिरसचा गौरव','Malshiras honours'],
  'media-centre':['माध्यमांच्या नजरेतून माळशिरस','Malshiras in the media']
 }
 const campaignIcons=[Landmark,Receipt,Droplets,HandHeart,House,Users,Leaf,BookOpen]
 return <>
 <Hero/><StatStrip/>
 <section className="notice-bar"><div className="wrap"><strong><Megaphone size={20}/><T v={['महत्त्वाच्या सूचना','Announcements']}/></strong><span>{latest?<RouteLink id={'notices/'+latest.slug}>{latest.title[l]} {latest.date&&<time dateTime={latest.date}> · {latest.date}</time>}</RouteLink>:<T v={['सध्या कोणतीही मंजूर सूचना उपलब्ध नाही.','There are currently no approved notices.']}/>}</span><RouteLink id="notices"><T v={['सर्व सूचना','All notices']}/></RouteLink></div></section>
 <section className="campaign-home"><div className="wrap campaign-home-layout">
 <div><p className="eyebrow"><T v={['ग्रामविकास आणि लोकसहभाग','Rural development and public participation']}/></p><h2>{campaignTitle[l]}</h2>
 <p><T v={['सुधारित प्रश्नावलीतील आठ घटक, मंजूर स्थानिक नोंदी आणि सार्वजनिक पुरावे एकाच ठिकाणी पहा.','Explore the eight components of the revised questionnaire, approved local records and public evidence.']}/></p>
 <div className="actions"><RouteLink id={campaignPath} className="button gold"><T v={['निकष पहा','Browse criteria']}/><ExternalLink size={16}/></RouteLink><RouteLink id="campaign-evidence" className="button subtle"/></div></div>
 <div className="campaign-home-meta"><FileText size={25}/><strong><T v={['शासन निर्णय · ११ ऑक्टोबर २०२६','Government resolution · 11 October 2026']}/></strong>
 <span><T v={['अभियान कालावधी ३१ मार्च २०२७ पर्यंत','Campaign runs through 31 March 2027']}/></span><a href={resolution}><T v={['सुधारित परिशिष्ट अ पहा','Read revised Annexure A']}/> <ExternalLink size={15}/></a></div>
 <div className="campaign-home-categories public-reveal">{components.map((component,i)=>{const Icon=campaignIcons[i];return <RouteLink key={component[1]} to={langPath(campaignPath,l)+'?component='+(i+1)}><Icon size={21}/><span>{component[l]}</span><ChevronRight size={16}/></RouteLink>})}</div>
 </div></section>
 <section className="section"><div className="wrap"><SectionHead eyebrow={l?'Resident resources':'ग्रामस्थांसाठी'} heading={pages['citizen-services'].title[l]} body={pages['citizen-services'].body[l]}><RouteLink id="citizen-services" className="button subtle"><T v={['सर्व सेवा','All services']}/></RouteLink></SectionHead><Catalog kind="services" compact/></div></section>
 <AboutBlock/>
 {featured.map(([id,kinds])=>{
  const records=items.filter(r=>kinds.includes(r.kind))
  if(!records.length)return null
  return <section className="section" key={id}><div className="wrap"><SectionHead heading={featureTitles[id]?.[l]||pages[id].title[l]}><RouteLink className="button subtle" id={id}><T v={['सर्व नोंदी','View all records']}/></RouteLink></SectionHead>
  <RecordShowcase id={id} records={records.slice(0,3)}/>
  {id==='development-works'&&comparison&&<div className="homepage-comparison"><h2><T v={['बदलते माळशिरस','Changing Malshiras']}/></h2><Suspense fallback={null}><ProjectComparison record={comparison} l={l}/></Suspense><RouteLink id={'development-works/'+comparison.slug}>{comparison.title[l]}</RouteLink></div>}
  </div></section>
 })}
 <DevelopmentJourney records={items.filter(r=>r.kind==='projects')} limit={3}/>
 <section className="section"><div className="wrap governance-grid">
 {['infrastructure-register','government-schemes','transparency'].map(id=><article key={id}><h2><RouteLink id={id}/></h2><p>{pages[id].body[l]}</p></article>)}
 </div></section>
 <section className="section"><div className="wrap"><SectionHead heading={l?'Shri Bhuleshwar Temple':'श्री भुलेश्वर मंदिर'} body={pages.tourism.body[l]}><RouteLink id="tourism" className="button subtle"><T v={['मंदिराविषयी','Explore heritage']}/></RouteLink></SectionHead><Gallery/></div></section>
 <section className="section campaign-contact"><div className="wrap"><Contact address={pages.contact.body[l]}/></div></section>
 </>
}
function Gallery(){
 const l=useL(),{items}=useContext(Content)
 const images=[...photos.map(([key,m,e,suffix])=>({key,title:[m,e],category:key==='landscape'?'village':key==='temple'?'temple':'heritage',small:'/photos/'+key+'-small.webp',full:'/photos/'+key+'.webp',source:photoSource(suffix)})),...items.filter(r=>r.kind==='gallery'&&r.media&&/\.(webp|png|jpg)$/.test(r.media)).map(r=>({...r,key:r.slug,small:r.media,full:r.media}))]
 const [filter,setFilter]=useState(''),[active,setActive]=useState(null)
 const galleryLabels={village:['गावाचा परिसर','Village landscape'],temple:['मंदिर','Temple'],heritage:['वारसा','Heritage'],agriculture:['शेती','Agriculture'],'community-facilities':['सार्वजनिक सुविधा','Community facilities'],landscape:['परिसर','Landscape']}
 const videos=items.filter(r=>r.kind==='gallery'&&r.category==='video'&&r.url?.startsWith('https://'))
 return <><div className="filters"><select aria-label={l?'Photo category':'छायाचित्र वर्ग'} value={filter} onChange={e=>setFilter(e.target.value)}><option value="">{i18next.t('all',{lng:l?'en':'mr'})}</option>{[...new Set(images.map(im=>im.category).filter(Boolean))].map(c=><option value={c} key={c}>{galleryLabels[c]?.[l]||c}</option>)}</select></div>
 <div className="gallery">{images.filter(img=>!filter||img.category===filter).map(img=><figure key={img.key}><button onClick={e=>{setActive(img);e.currentTarget.closest('section').querySelector('dialog').showModal()}} aria-label={img.title[l]}><img src={img.small} alt={img.title[l]} loading="lazy"/></button><figcaption>{img.title[l]} {img.source&&<a href={img.source}>· Amit Chippa</a>}</figcaption></figure>)}</div>
 {videos.length>0&&<><h2>{l?'Video gallery':'व्हिडिओ दालन'}</h2><div className="link-grid">{videos.map(video=><a href={video.url} key={video.slug}>{video.title[l]} <ExternalLink size={17}/></a>)}</div></>}
 <dialog aria-label={active?.title[l]} onClose={()=>setActive(null)}>{active&&<><form method="dialog"><button aria-label={l?'Close':'बंद करा'}><X/></button></form><img src={active.full} alt={active.title[l]}/><p>{active.title[l]}</p></>}</dialog></>
}
function RecordShowcase({id,records}){
 const l=useL()
 const profiles=id==='representatives'
 return <div className={profiles?'profile-grid':id==='development-works'?'project-grid':id==='media-centre'?'feature-grid press-grid':'feature-grid'}>{records.map(r=><article key={r.kind+'/'+r.slug} className="feature-card">
  {r.media?.endsWith('.webp')&&<div className="feature-image"><img src={r.media} alt={r.title[l]} loading="lazy"/></div>}
  <div className="feature-copy">
   {(r.details?.designation?.[l]||r.category)&&<span className="feature-label">{r.details?.designation?.[l]||r.category}</span>}
   <h3><RouteLink className="editorial-link" id={id+'/'+r.slug}>{r.title[l]} <ChevronRight size={16} aria-hidden="true"/></RouteLink></h3>
   {profiles?r.details?.contact?.[l]&&<RouteLink id={id+'/'+r.slug}><T v={['अधिकृत संपर्क','Official contact']}/></RouteLink>:<p>{r.details?.outcome?.[l]||r.body[l]}</p>}
   {(r.details?.projectStatus?.[l]||r.date)&&<small>{r.details?.projectStatus?.[l]} {r.date&&<time dateTime={r.date}>{r.date}</time>}</small>}
  </div></article>)}</div>
}
function DevelopmentJourney({records,limit=records.length}){
 const l=useL()
 const today=new Date().toISOString().slice(0,10)
 const milestones=records.filter(r=>r.details?.endDate&&r.details.endDate<=today&&r.details?.outcome?.[l])
  .sort((a,b)=>b.details.endDate.localeCompare(a.details.endDate)).slice(0,limit)
 if(!milestones.length)return null
 return <section className="section development-journey"><div className="wrap"><SectionHead heading={l?'Development journey':'विकासाचा प्रवास'}/>
 <ol className="journey-list public-reveal">{milestones.map(r=><li key={r.slug}>
  <time dateTime={r.details.endDate}>{r.details.endDate}</time>
  <div><h3><RouteLink className="editorial-link" id={'development-works/'+r.slug}>{r.title[l]} <ChevronRight size={16} aria-hidden="true"/></RouteLink></h3><p>{r.details.outcome[l]}</p>
   {r.source&&<small>{l?'Reference':'संदर्भ'} · {r.source}</small>}
  </div>
  {r.media?.endsWith('.webp')&&<img src={r.media} alt={r.title[l]} loading="lazy"/>}
 </li>)}</ol></div></section>
}
function RecordList({id}){
 const {items,error,loading,retry}=useContext(Content),l=useL()
 const records=items.filter(r=>(kindMatches(r,id)))
 const [query,setQuery]=useState(''),[category,setCategory]=useState(''),[date,setDate]=useState(''),[year,setYear]=useState('')
 const financialYear=r=>Array.isArray(r.details?.financialYear)?r.details.financialYear[l]:r.details?.financialYear
 const years=[...new Set(records.map(financialYear).filter(Boolean))].sort().reverse()
 const calendar=['events','gram-sabha'].includes(id)
 const shown=records.filter(r=>matches(r,query)&&(!date||r.date===date)&&(!year||financialYear(r)===year)&&(!category||r.category===category))
 return <>
 {id==='transparency'&&years.length>0&&<div className="filters"><label>{l?'Financial year':'आर्थिक वर्ष'} <select value={year} onChange={e=>setYear(e.target.value)}><option value="">{l?'All years':'सर्व वर्षे'}</option>{years.map(y=><option key={y}>{y}</option>)}</select></label></div>}
 {calendar&&records.some(r=>r.date)&&<Calendar records={records} l={l} selected={date} onSelect={setDate}/>}
 {id!=='events'&&records.length>0&&<div className="filters"><input type="search" placeholder={i18next.t('search',{lng:l?'en':'mr'})} aria-label={i18next.t('search',{lng:l?'en':'mr'})} value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label={l?'Category':'वर्ग'} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{i18next.t('all',{lng:l?'en':'mr'})}</option>{[...new Set(records.map(r=>r.category).filter(Boolean))].map(c=><option key={c}>{c}</option>)}</select></div>}
 {!shown.length&&loading&&<p className="info-note" role="status"><T v={['नोंदी लोड होत आहेत','Loading published records']}/></p>}
 {!shown.length&&!loading&&<p className="info-note"><T v={error?['माहिती सध्या लोड होत नाही.','Published records are currently unavailable.']:records.length?['जुळणारे निकाल नाहीत.','No matching results.']:['सध्या मंजूर नोंदी प्रसिद्ध झालेल्या नाहीत.','No approved records have been published yet.']}/>{error&&<> <button type="button" className="button subtle" onClick={retry}><T v={['पुन्हा प्रयत्न करा','Retry']}/></button></>}</p>}
 {['transparency','downloads'].includes(id)?<DocumentTable records={shown} base={id} l={l}/>:['representatives','development-works'].includes(id)?<RecordShowcase id={id} records={shown}/>:<div className="record-list">{shown.map(r=><article key={r.slug}><div><h3><RouteLink id={id+'/'+r.slug}>{r.title[l]}</RouteLink></h3><p>{r.body[l]}</p></div>{r.date&&<time dateTime={r.date}>{r.date}</time>}{r.media&&<a href={r.media} aria-label={l?'Open attachment':'दस्तऐवज उघडा'}><Download/></a>}</article>)}</div>}
 </>
}
const contactText=['नकाशावरील दुवा गावाकडे नेतो. कार्यालयाचे अचूक ठिकाण आणि भेटीची वेळ स्थानिक पातळीवर तपासा.','The map points to the village. Confirm the exact office location and visiting hours locally before travelling.']
function Contact({address}){const l=useL();const [qr,setQr]=useState(true);const {items}=useContext(Content);const office=items.find(r=>r.kind==='pages'&&r.slug==='contact');return <div className="editorial contact-layout"><div><h2>{name[l]}</h2><p>{office?.body[l]||address}</p>{!office&&<p>{contactText[l]}</p>}
 {office?.details?.officePhone&&<p><a href={'tel:'+office.details.officePhone}>{office.details.officePhone}</a></p>}
 {office?.details?.officeEmail&&<p><a href={'mailto:'+office.details.officeEmail}>{office.details.officeEmail}</a></p>}
 {office?.details?.officeHours?.[l]&&<p>{office.details.officeHours[l]}</p>}<a className="button primary" href={map}><MapPin size={18}/><T v={['नकाशावर दिशा पहा','Get directions']}/></a></div><div className="map-panel"><MapPin size={32}/><strong>{location[l]}</strong><a href={map}>Google Maps <ExternalLink size={15}/></a>{qr&&import.meta.env.VITE_SHOW_PORTAL_QR==='true'&&<img width="95" height="95" src="/portal-qr.png" alt={l?'QR code for this portal':'या संकेतस्थळाचा QR कोड'} onError={()=>setQr(false)}/>}</div></div>}
function Inner({id,detail}){
 const l=useL(), page=pages[id],{items}=useContext(Content)
 const item=detail&&(items.find(r=>(kindMatches(r,id))&&r.slug===detail)||(id==='citizen-services'?services:id==='government-schemes'?schemes:[]).find(r=>r.slug===detail))
 const cms=items.find(r=>((r.kind==='pages'||r.kind===id)&&r.slug===id)||(id===campaignPath&&r.kind==='campaign-settings'&&r.slug==='2026-27'))
 const criterion=id===campaignPath?criteria.find(r=>r.slug===detail):undefined
 const missing=!page||(detail&&!item&&!criterion)
 const heading=missing?(l?'Page not found':'पृष्ठ सापडले नाही'):criterion?.title[l]||item?.title[l]||cms?.title[l]||page.title[l]
 const body=missing?undefined:item?.body[l]||cms?.body[l]||page.body[l]
 if(missing) return <section className="section wrap"><h1>{heading}</h1><p>{l?'Check the address, search the portal or return to the homepage.':'पत्ता तपासा, संकेतस्थळावर शोधा किंवा मुखपृष्ठावर परत जा.'}</p><RouteLink className="button primary"/></section>
 return <>
 <div className={'page-banner '+(['tourism','history'].includes(id)?'heritage-banner':'')}><div className="wrap"><div className="breadcrumbs"><RouteLink/><ChevronRight size={14}/>{detail?<RouteLink id={id}/>:<span>{heading}</span>}{detail&&<><ChevronRight size={14}/><span>{heading}</span></>}</div><h1>{heading}</h1>{body!==empty[l]&&!item&&<p>{body}</p>}</div></div>
 <section className="section wrap inner-body"><Suspense fallback={<p className="info-note" role="status">{l?'Loading page details':'पृष्ठ माहिती लोड होत आहे'}</p>}>
 {campaignIds.has(id)?<Suspense fallback={<p>{l?'Loading campaign content':'अभियान माहिती लोड होत आहे'}</p>}><CampaignPage id={id} detail={detail} l={l} items={items}/></Suspense>:item?<article className="detail"><p>{body}</p>
 <dl className="detail-fields">{(recordFields[item.kind||(id==='government-schemes'?'schemes':'services')]||[]).map(([key,label])=>{const value=item.details?.[key];const display=Array.isArray(value)?value[l]:value;return display!==undefined&&display!==''?<div key={key}><dt>{label[l]}</dt><dd>{display}</dd></div>:null})}</dl>
 {id==='government-schemes'&&item.kind&&!item.details?.eligibility&&<p>{l?'Consult the official site for current eligibility, required documents and how to apply.':'अद्ययावत पात्रता, आवश्यक कागदपत्रे आणि अर्ज प्रक्रियेसाठी अधिकृत संकेतस्थळ पहा.'}</p>}
 {id==='development-works'&&item.beforePhoto&&item.afterPhoto&&<Suspense fallback={null}><ProjectComparison record={item} l={l}/></Suspense>}
 {item.slug==='emergency-helplines'&&id==='citizen-services'&&<a href="tel:112" className="button primary"><Phone size={18}/><T v={['११२ वर कॉल करा','Call 112']}/></a>}
 <DetailGuidance item={item} scheme={id==='government-schemes'} l={l}/>
 {item.source&&<p>{l?'Source':'संदर्भ'} — {item.source}</p>}{item.date&&<time dateTime={item.date}>{item.date}</time>}{item.media?.endsWith('.webp')&&<img className="detail-photo" src={item.media} alt={heading}/>} {item.media&&<p><a className="button subtle" href={item.media}><Download size={18}/><T v={['संलग्न दस्तऐवज','Open attachment']}/></a></p>}
 {!item.url&&!item.kind&&id==='citizen-services'&&<RouteLink id="contact" className="button primary"/>}
 {item.url&&(item.url.startsWith('/')?<RouteLink id={item.url.slice(1)} className="button primary">{pages[item.url.slice(1)]?.title[l]||(l?'Open link':'दुवा उघडा')}</RouteLink>:<a href={item.url} className="button primary"><ExternalLink size={17}/><T v={['अधिकृत संकेतस्थळ','Official website']}/></a>)} <button className="button subtle" onClick={()=>window.print()}><Printer size={17}/><T v={['छापा','Print']}/></button></article>:<>
 {id==='citizen-services'&&<Catalog kind="services"/>}
 {id==='government-schemes'&&<Catalog kind="schemes"/>}
 {id==='citizen-services'&&<div className="link-grid info-block"><RouteLink id="healthcare"/><RouteLink id="government-schemes/mgnrega"><T v={['मनरेगा मार्गदर्शन','MGNREGA guidance']}/></RouteLink></div>}
 {id==='development-works'&&<DevelopmentJourney records={items.filter(r=>r.kind==='projects')}/>}
 {id==='gallery'&&<Gallery/>}
 {id==='about-village'&&<AboutBlock onHome={false}/>}
 {(id==='history'||id==='tourism')&&<><div className="editorial"><figure><img src="/photos/temple-small.webp" alt={photos[0][l+1]}/></figure><div><h2><T v={['श्री भुलेश्वर मंदिर','Shri Bhuleshwar Temple']}/></h2><p>{pages.tourism.body[l]}</p><p><T v={['भेटीदरम्यान स्थानिक सूचनांचे पालन करा आणि शिल्पांचे जतन करा.','Follow local visitor instructions and help preserve the carvings.']}/></p><p><a href="https://ncf.nic.in/annual_reports/NCF_2018-19_ENGLISH.pdf#page=39"><T v={['राष्ट्रीय संस्कृती निधीचा अहवाल','National Culture Fund report']}/></a></p><a href={map} className="button primary"><MapPin size={17}/><T v={['दिशा पहा','Get directions']}/></a></div></div>{id==='tourism'&&<Gallery/>}</>}
 {id==='village-statistics'&&<><StatStrip/>{items.filter(r=>r.kind==='statistics').map(r=><p key={r.slug}>{r.title[l]} · {r.referenceYear} · {r.source}</p>)}<div className="info-columns info-block"><Suspense fallback={<p>{l?'Loading chart':'आलेख लोड होत आहे'}</p>}><StatsChart l={l}/></Suspense><LiteracyBars l={l}/></div><CensusTables l={l}/></>}
 {id==='agriculture'&&<section className="agri-stats" aria-label={censusStatus[l]}>{['cultivators','labourers'].map(key=><div key={key}><Leaf size={23}/><Counter value={figures[key][2].toLocaleString('en-IN')}/><span>{figures[key][l]}</span></div>)}<p>{censusStatus[l]}</p></section>}
 <HistoricalPanels id={id} l={l}/>
 <EditorialSections id={id} l={l}/>
 {recordPages[id]&&!['citizen-services','government-schemes','gallery'].includes(id)&&<RecordList key={id} id={id}/>}
 {id==='contact'&&<Contact address={body}/>}
 {id==='gram-panchayat'&&items.filter(r=>r.kind==='sarpanch-message').map(r=><article className="detail info-block" key={r.slug}><h2>{r.title[l]}</h2><p>{r.body[l]}</p></article>)}
 {id==='agriculture'&&<div className="link-grid info-block">{['pm-kisan','pmfby','mahadbt','mgnrega','umed'].map(slug=><RouteLink key={slug} id={'government-schemes/'+slug}>{schemes.find(s=>s.slug===slug).title[l]}</RouteLink>)}</div>}
 {id==='development-works'&&<div className="link-grid info-block">{['jal-jeevan','swachh-bharat','mgnrega','umed'].map(slug=><RouteLink key={slug} id={'government-schemes/'+slug}>{schemes.find(s=>s.slug===slug).title[l]}</RouteLink>)}</div>}
 {sourcePages[id]&&<SourceLinks ids={sourcePages[id]} l={l}/>}
 {id==='government-portals'&&<div className="link-grid">{portals.map(([m,e,url])=><a key={e} href={url}>{l?e:m}<ExternalLink size={17}/></a>)}{items.filter(r=>r.kind==='government-links'&&r.url?.startsWith('https://')).map(r=><a href={r.url} key={r.slug}>{r.title[l]} <ExternalLink size={17}/></a>)}</div>}
 {id==='sitemap'&&<div className="link-grid">{Object.keys(pages).filter(Boolean).map(k=><RouteLink key={k} id={k}/>)}</div>}
 {id==='search'&&<SearchResults/>}
 {id==='faq'&&[['दाखले कुठे मिळतील?','Where do I get certificates?','citizen-services'],['ग्रामसभेची माहिती कुठे मिळेल?','Where can I find Gram Sabha information?','gram-sabha'],['कार्यालयाशी संपर्क कसा साधावा?','How do I contact the office?','contact'],['गावाची लोकसंख्या कोणत्या वर्षाची आहे?','What year is the village population from?','village-statistics'],['सार्वजनिक नोंदींच्या प्रती कशा मागाव्यात?','How can I request copies of public records?','rti']].map(([m,e,k])=><details className="faq" key={k}><summary>{l?e:m}</summary><p>{pages[k].body[l]}</p><RouteLink id={k}/></details>)}
 </>}
 <div className="related">{(detail?[id,'contact']:({
  'about-village':['village-statistics','history','tourism'],history:['tourism','gallery'],tourism:['gallery','contact'],education:['government-schemes','village-facilities'],healthcare:['government-schemes/ayushman','village-facilities'],agriculture:['village-statistics','government-schemes'],'gram-panchayat':['representatives','gram-sabha','transparency'],'gram-sabha':['notices','transparency'],transparency:['rti','downloads'],rti:['transparency','contact'],downloads:['citizen-services','government-portals'],contact:['gram-panchayat','citizen-services']
 }[id]||['citizen-services','contact','government-portals'])).filter(key=>key!==id||detail).map(key=><RouteLink key={key} id={key}>{pages[key]?.title[l]||schemes.find(r=>key.endsWith('/'+r.slug))?.title[l]}</RouteLink>)}</div>
 </Suspense></section>
 </>
}
function SearchResults(){
 const l=useL(),{search}=useLocation(),{items}=useContext(Content)
 const query=new URLSearchParams(search).get('q')||''
 const results=[...criteria.map(r=>({...r,id:campaignPath+'/'+r.slug,body:[r.id+' · परिशिष्ट अ',r.id+' · Annexure A']})),...Object.values(pages).filter(p=>p.id&&p.id!=='search'),...services.map(r=>({...r,id:'citizen-services/'+r.slug})),...schemes.map(r=>({...r,id:'government-schemes/'+r.slug}))]
 for(const r of items){const page=Object.keys(pages).find(k=>kindMatches(r,k));if(page){const id=page+'/'+r.slug;const n=results.findIndex(row=>row.id===id);if(n!==-1)results.splice(n,1);results.push({...r,id})}}
 const shown=query.trim()?results.filter(r=>matches(r,query)):[]
 const resultGroups=[
  ['citizen-services','नागरिक सेवा','Citizen services'],['government-schemes','शासकीय योजना','Government schemes'],
  [campaignPath,'अभियान निकष','Campaign criteria'],['development-works','विकासकामे','Development works'],
  ['notices','सूचना','Notices'],['downloads','दस्तऐवज','Documents'],
  ['campaign-evidence','अभियान पुरावे','Campaign evidence'],['pages','इतर पृष्ठे','Other pages']
 ]
 return <><h2>{query.trim()||(l?'Find a page or service':'पृष्ठ किंवा सेवा शोधा')}</h2>{shown.length?resultGroups.map(([key,m,e])=>{
  const rows=shown.filter(r=>key==='pages'?!resultGroups.some(([id])=>r.id.startsWith(id+'/')):r.id.startsWith(key+'/'))
  return rows.length>0&&<section className="search-results-group" key={key}><h3>{l?e:m}</h3><div className="record-list">{rows.map(r=><article key={r.id}><div><h4><RouteLink id={r.id}>{r.title[l]}</RouteLink></h4><p>{r.body[l]}</p></div></article>)}</div></section>
 }):<Empty v={query.trim()?['जुळणारे निकाल नाहीत.','No matching results.']:['शोधण्यासाठी शीर्षपट्टीतील शोधपेटीत शब्द लिहा.','Enter a word in the search box in the header.']}/>}</>

}
function Footer(){
 const l=useL(),{items}=useContext(Content)
 return <footer><div className="wrap"><div className="footer-grid">
 <div><RouteLink className="identity"><img src="/icon.svg" alt="" width="48" height="48"/><strong>{name[l]}</strong></RouteLink><p>{pages.contact.body[l]}</p><span className="prototype"><T v={['सादरीकरणासाठी प्रस्तावित पोर्टल','Prototype for review']}/></span></div>
 {[[['गाव आणि प्रशासन','Village & administration'],['about-village','gram-panchayat','transparency','tourism']],[['नागरिकांसाठी','For residents'],['citizen-services','government-schemes','government-portals','contact']],[['संकेतस्थळ','Website'],['privacy','policies','accessibility','sitemap','faq']]].map(([head,links])=><div key={head[1]}><h3>{head[l]}</h3>{links.map(k=><RouteLink key={k} id={k}/>)}</div>)}
 </div><div className="footer-bottom"><span>© {name[l]}{items.length>0&&<><br/><T v={['शेवटचे अद्यतन','Last updated']}/> {items.map(r=>r.updatedAt||'').sort().at(-1)?.slice(0,10)}</>}</span><span><T v={['छायाचित्रे: अमित चिप्पा · ','Photography: Amit Chippa · ']}/><a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · <RouteLink id="gallery"/></span><button onClick={()=>window.scrollTo({top:0})} aria-label={l?'Back to top':'वर जा'}><ArrowUp size={18}/></button></div></div></footer>
}
function App(){
 const {pathname,search}=useLocation()
 const segments=pathname.split('/').filter(Boolean), l=segments[0]==='en'?1:0
 const [id='',detail,...rest]=segments.slice(l)
 const [content,setContent]=useState({items:[],error:false,loading:true})
 const [request,setRequest]=useState(0)
 const admin=id==='admin'&&!detail
 useEffect(()=>{
  if(admin)return
  const controller=new AbortController()
  setContent(current=>({...current,loading:true,error:false}))
  async function load(){
   const items=[]
   let page=1
   while(page){
    const response=await fetch('/api/public/content?page='+page,{signal:controller.signal})
    if(!response.ok)throw Error('Public API unavailable')
    if(!response.headers.get('content-type')?.includes('application/json')){
     setContent({items:[],error:false,loading:false})
     return
    }
    const batch=await response.json()
    items.push(...batch.items)
    page=batch.nextPage
   }
   setContent({items,error:false,loading:false})
  }
  load().catch(err=>{if(err.name!=='AbortError')setContent(current=>({...current,error:true,loading:false}))})
  return()=>controller.abort()
 },[admin,request])
 useEffect(()=>{
  i18next.changeLanguage(l?'en':'mr');document.documentElement.lang=l?'en':'mr';localStorage.setItem('language',l?'en':'mr')
  const record=detail&&(content.items.find(r=>(kindMatches(r,id))&&r.slug===detail)||(id==='citizen-services'?services:id==='government-schemes'?schemes:[]).find(r=>r.slug===detail))
  const seo=content.items.find(r=>r.kind==='seo'&&r.slug===(id||'home')&&!detail)
  const criterion=id===campaignPath?criteria.find(r=>r.slug===detail):undefined
  document.title=[seo?.title[l]||criterion?.title[l]||record?.title[l]||pages[id]?.title[l]|| (admin?(l?'Administration':'प्रशासन'):(l?'Page not found':'पृष्ठ सापडले नाही')),name[l]].filter(Boolean).join(' | ')
  document.querySelector('meta[name=description]').content=seo?.body[l]||record?.body[l]||pages[id]?.body[l]||name[l]
  for(const lang of ['mr','en','canonical']){let link=document.querySelector(lang==='canonical'?'link[rel=canonical]':'link[hreflang="'+lang+'"]');if(!link){link=document.createElement('link');link.dataset.locale=lang;document.head.append(link)}link.rel=lang==='canonical'?'canonical':'alternate';if(lang!=='canonical')link.hreflang=lang;link.href=window.location.origin+langPath([id,detail,...rest].filter(Boolean).join('/'),lang==='canonical'?l:Number(lang==='en'))}
 },[pathname,l,id,detail,admin,content])
 useEffect(()=>{
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue
    entry.target.classList.add('revealed')
    observer.unobserve(entry.target)
   }
  },{threshold:.1})
  document.querySelectorAll('.public-reveal:not(.revealed)').forEach(el=>observer.observe(el))
  return ()=>observer.disconnect()
 },[pathname,content.items])
 useEffect(()=>{window.scrollTo(0,0)},[pathname])
 return <Locale.Provider value={l}><Content.Provider value={{...content,retry:()=>setRequest(n=>n+1)}}><MotionConfig reducedMotion="user">
 <Header id={[id,detail,...rest].filter(Boolean).join('/')}/>
 <main id="content" tabIndex={-1}>{admin?<Suspense fallback={<Empty v={['लोड होत आहे','Loading']}/>}><Admin l={l}/></Suspense>:!id?<Home/>:<Inner key={pathname+search} id={rest.length?'__404':id} detail={detail}/>}</main>
 <Footer/>
 </MotionConfig></Content.Provider></Locale.Provider>
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>)

if(import.meta.env.PROD&&'serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))
