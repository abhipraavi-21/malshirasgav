import React,{useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {ArrowRight,Download,ExternalLink,FileText,Printer} from 'lucide-react'
import {campaignPath,campaignTitle,campaignEnd,campaignSource,components,criteria,programmeKinds,questionnaire,resolution} from './campaign-data'
import DocumentTable from './document-table'
import {pages} from './content'
import {about,figures} from './village-data'
import {recordFields} from './record-fields'

const path=(id,l)=>(l?'/en/':'/')+id
const date=(value,l)=>new Intl.DateTimeFormat(l?'en-IN':'mr-IN',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value))
const recordEntries=(items,id)=>items.filter(r=>programmeKinds[id]?.includes(r.kind))
const eligible=(r)=>r.kind==='campaign-criteria'&&r.details?.version===questionnaire
const statusNames={'in-progress':['प्रगतीपथावर','In progress'],completed:['पूर्ण','Completed']}
const related={
 'media-centre':['notices','events','gallery'],'village-initiatives':['development-works','public-participation'],
 'public-participation':['gram-sabha','events'],'infrastructure-register':['village-facilities','development-works'],
 'awards-visits':['media-centre','campaign-evidence'],'social-development':['government-schemes','education','healthcare']
}
function Links({ids,l}){
 return <div className="link-grid info-block">{ids.map(id=><Link key={id} to={path(id,l)}>{pages[id].title[l]} <ArrowRight size={16}/></Link>)}</div>
}
function SourceButtons({l}){
 return <div className="actions"><a className="button primary" href={resolution}><FileText size={17}/>{l?'Revised government resolution and Annexure A':'सुधारित शासन निर्णय आणि परिशिष्ट अ'}</a><a className="button subtle" href={campaignSource}><ExternalLink size={17}/>{l?'Official campaign page':'अभियानाचे अधिकृत पृष्ठ'}</a></div>
}
function RecordAttachments({record,l}){
 return <div className="actions">
 {record.media?.endsWith('.pdf')&&<a href={record.media+'?view=1'} className="button subtle"><FileText size={17}/>{l?'Preview PDF':'PDF पूर्वावलोकन'}</a>}
 {record.media&&<a href={record.media} download className="button document"><Download size={17}/>{l?'Download attachment':'संलग्नक डाउनलोड करा'}</a>}
 {record.url&&<a href={record.url.startsWith('/')?path(record.url.slice(1),l):record.url} className="button subtle"><ExternalLink size={17}/>{l?'Open source':'मूळ संदर्भ पहा'}</a>}
 </div>
}
function CampaignRecords({records,l,detailLinks=null}){
 const editorial=['village-initiatives','public-participation','media-centre'].includes(detailLinks)
 return <div className={'record-list'+(editorial?' records-editorial':'')}>{records.map(r=><article key={r.kind+'/'+r.slug}>
  {editorial&&r.media?.endsWith('.webp')&&<img className="record-photo" src={r.media} alt={r.title[l]} loading="lazy"/>}
  <div className="record-copy">
  <h3>{detailLinks?<Link to={path(detailLinks+'/'+r.slug,l)}>{r.title[l]}</Link>:r.title[l]}</h3>
  <p>{r.body[l]}</p>
  <dl className="compact-record">{(recordFields[r.kind]||[]).map(([key,label])=>{
   const value=r.details?.[key]
   const shown=key==='activityStatus'?statusNames[value]?.[l]:Array.isArray(value)?value[l]:value
   return shown===undefined||shown===''?null:<div key={key}><dt>{label[l]}</dt><dd>{shown}</dd></div>
  })}</dl>
  {r.date&&<p><time dateTime={r.date}>{date(r.date,l)}</time></p>}
  {r.source&&<p className="record-source">{l?'Reference':'संदर्भ'} · {r.source}</p>}
  {r.updatedAt&&<small>{l?'Updated':'अद्यतन'} · {date(r.updatedAt.slice(0,10),l)}</small>}
  {!editorial&&r.media?.endsWith('.webp')&&<img className="record-photo" src={r.media} alt={r.title[l]} loading="lazy"/>}
  {r.kind==='infrastructure'&&Number.isFinite(r.details?.latitude)&&Number.isFinite(r.details?.longitude)&&<a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(r.details.latitude+','+r.details.longitude)}>{l?'Show verified asset location':'पडताळलेले मालमत्ता ठिकाण पहा'} <ExternalLink size={15}/></a>}
  <RecordAttachments record={r} l={l}/>
 </div></article>)}</div>
}
function CampaignStatus({l,items}){
 const settings=items.find(r=>r.kind==='campaign-settings'&&r.slug==='2026-27')
 const values=settings?.details
 return <section className="campaign-facts">
 <div><span>{l?'Campaign deadline':'अभियानाची अंतिम तारीख'}</span><strong>{date(values?.end||campaignEnd,l)}</strong></div>
 <div><span>{l?'Questionnaire version':'प्रश्नावली आवृत्ती'}</span><strong>{date(values?.version||questionnaire,l)}</strong></div>
 <div><span>{l?'Malshiras participation':'माळशिरसचा सहभाग'}</span><strong>{values?.participation?.[l]||(l?'Awaiting confirmation':'मंजुरीची प्रतीक्षा')}</strong></div>
 {values?.populationGroup?.[l]&&<div><span>{l?'Approved population group':'मंजूर लोकसंख्या गट'}</span><strong>{values.populationGroup[l]}</strong></div>}
 {values?.start&&<div><span>{l?'Campaign start':'अभियान प्रारंभ'}</span><strong>{date(values.start,l)}</strong></div>}
 </section>
}
export function ProjectComparison({record,l}){
 const [position,setPosition]=useState(50)
 if(!record.beforePhoto||!record.afterPhoto||!record.details?.beforeDate||!record.details?.afterDate)return null
 const title=record.title[l]
 return <figure className="project-comparison">
 <div className="comparison-images" style={{'--comparison-position':position+'%'}}>
 <img loading="lazy" src={record.afterPhoto} alt={(l?'After · ':'नंतर · ')+title}/>
 <img loading="lazy" src={record.beforePhoto} alt={(l?'Before · ':'पूर्वी · ')+title}/>
 </div>
 <div className="comparison-labels" aria-hidden="true"><span>{l?'Before':'पूर्वी'}</span><span>{l?'After':'नंतर'}</span></div>
 <figcaption><strong>{title}</strong><span>{l?'Before':'पूर्वी'} · {date(record.details.beforeDate,l)} | {l?'After':'नंतर'} · {date(record.details.afterDate,l)}</span>
 {record.details.location?.[l]&&<span>{record.details.location[l]}</span>}
 {record.details.outcome?.[l]&&<span>{record.details.outcome[l]}</span>}
 </figcaption>
 <label>{l?'Adjust before and after comparison':'पूर्वीचे आणि नंतरचे दृश्य तुलना करा'}<input type="range" min="0" max="100" value={position} onChange={e=>setPosition(Number(e.target.value))}/></label>
 </figure>
}
function Dashboard({l,items}){
 const {search}=useLocation()
 const [group,setGroup]=useState(()=>new URLSearchParams(search).get('component')||''),[year,setYear]=useState(''),[status,setStatus]=useState('')
 const records=items.filter(eligible)
 const years=[...new Set(records.map(r=>r.details.financialYear).filter(Boolean))].sort().reverse()
 const result=criteria.filter(c=>(!group||String(c.group)===group)&&(!year&&!status||records.some(r=>r.details.criterion===c.id&&(!year||r.details.financialYear===year)&&(!status||status==='verified'||r.details.activityStatus===status))))
 return <>
 <CampaignStatus l={l} items={items}/>
 <SourceButtons l={l}/>
 <Links ids={['campaign-evidence','campaign-summary']} l={l}/>
 <section className="info-block"><h2>{l?'Annexure A criterion index':'परिशिष्ट अ · निकष सूची'}</h2>
 <p>{l?'Select a criterion to find its official reference and any approved Malshiras records. This index does not report official scores.':'अधिकृत संदर्भ आणि माळशिरसच्या मंजूर नोंदी पाहण्यासाठी निकष निवडा. या सूचीत अधिकृत गुणांकन दिलेले नाही.'}</p>
 <div className="filters">
 <label>{l?'Component':'घटक'} <select aria-label={l?'Component':'घटक'} value={group} onChange={e=>setGroup(e.target.value)}><option value="">{l?'All components':'सर्व घटक'}</option>{components.map((c,i)=><option key={c[1]} value={i+1}>{c[l]}</option>)}</select></label>
 <label>{l?'Financial year':'आर्थिक वर्ष'} <select aria-label={l?'Financial year':'आर्थिक वर्ष'} value={year} onChange={e=>setYear(e.target.value)}><option value="">{l?'All years':'सर्व वर्षे'}</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
 <label>{l?'Record status':'नोंदीची स्थिती'} <select aria-label={l?'Record status':'नोंदीची स्थिती'} value={status} onChange={e=>setStatus(e.target.value)}><option value="">{l?'All criteria':'सर्व निकष'}</option><option value="verified">{l?'Verified records only':'केवळ पडताळलेली नोंद'}</option>{Object.entries(statusNames).map(([k,v])=><option value={k} key={k}>{v[l]}</option>)}</select></label>
 </div>
 {result.length>0&&<p className="criteria-count" aria-live="polite">{l?result.length+' of '+criteria.length+' criteria':criteria.length+' पैकी '+result.length+' निकष'}</p>}
 {!result.length&&<p role="status" className="info-note">{l?'No approved records match these filters.':'या निवडीसाठी मंजूर नोंदी उपलब्ध नाहीत.'}</p>}
 {components.map((c,i)=>{
  const subset=result.filter(row=>row.group===i+1)
  return subset.length>0&&<section key={c[1]} className="campaign-component"><h3>{i+1}. {c[l]}</h3>
   <ul>{subset.map(row=><li key={row.id}><Link to={path(campaignPath+'/'+row.slug,l)}><strong>{row.id}</strong> {row.title[l]}</Link></li>)}</ul></section>
 })}
 </section>
 </>
}
export function CampaignPage({id,detail,l,items}){
 if(id===campaignPath&&detail){
  const criterion=criteria.find(row=>row.slug===detail)
  if(!criterion)return null
  const records=items.filter(r=>eligible(r)&&r.details.criterion===criterion.id)
  const evidence=recordEntries(items,'campaign-evidence').filter(r=>r.details?.criterion===criterion.id)
  const projects=items.filter(r=>r.kind==='projects'&&r.details?.criterion===criterion.id)
  const siblings=criteria.filter(r=>r.group===criterion.group&&r.id!==criterion.id)
  return <>
   <p>{components[criterion.group-1][l]} · {l?'Revised Annexure A':'सुधारित परिशिष्ट अ'}</p>
   <a href={resolution+'#page='+criterion.page} className="button subtle"><FileText size={17}/>{l?'Read the official criterion and applicable targets':'अधिकृत निकष आणि लागू लक्ष्ये पहा'}</a>
   <section className="info-block"><h2>{l?'Approved local progress':'मंजूर स्थानिक प्रगती'}</h2>
   {records.length?<CampaignRecords records={records} l={l}/>:<p className="info-note">{l?'No approved local progress records are published for this criterion.':'या निकषासाठी मंजूर स्थानिक प्रगती नोंदी प्रकाशित झालेल्या नाहीत.'}</p>}
   {records.filter(r=>r.details.target>0&&Number.isFinite(r.details.achieved)).map(r=>{
    const fraction=r.details.achieved/r.details.target
    return <div className="record-progress" key={r.slug}>
     <p>{r.title[l]} · {new Intl.NumberFormat(l?'en-IN':'mr-IN',{style:'percent',maximumFractionDigits:1}).format(fraction)} {l?'of the recorded target':'नोंदवलेल्या लक्ष्यापैकी'}</p>
     <progress aria-label={r.title[l]} max={r.details.target} value={Math.min(r.details.achieved,r.details.target)}/>
    </div>
   })}</section>
   {evidence.length>0&&<section className="info-block"><h2>{l?'Supporting evidence':'पूरक पुरावे'}</h2><CampaignRecords records={evidence} l={l} detailLinks="campaign-evidence"/></section>}
   {projects.length>0&&<section className="info-block"><h2>{l?'Related development works':'संबंधित विकासकामे'}</h2><CampaignRecords records={projects} l={l} detailLinks="development-works"/></section>}
   <details className="faq"><summary>{l?'Related criteria in this component':'या घटकातील इतर निकष'}</summary><ul>{siblings.map(r=><li key={r.id}><Link to={path(campaignPath+'/'+r.slug,l)}>{r.id} · {r.title[l]}</Link></li>)}</ul></details>
  </>
 }
 if(id===campaignPath)return <Dashboard l={l} items={items}/>
 if(id==='campaign-summary'){
  const records=items.filter(r=>['projects','campaign-evidence','awards'].includes(r.kind)||(eligible(r)&&r.details.activityStatus==='completed'))
  return <>
   <button type="button" className="button primary" onClick={()=>window.print()}><Printer size={17}/>{l?'Print or save as PDF':'छापा किंवा PDF म्हणून जतन करा'}</button>
   <p className="info-note">{l?'Public review summary for Malshiras.':'माळशिरसचा सार्वजनिक आढावा.'}</p>
   <p>{about[0][l]}</p><CampaignStatus l={l} items={items}/>
   <h2>{l?'Village indicators · Census 2011':'गावाचे निर्देशक · जनगणना २०११'}</h2>
   <dl className="compact-record">{['population','households','literacy','workers'].map(k=><div key={k}><dt>{figures[k][l]}</dt><dd>{figures[k][2].toLocaleString(l?'en-IN':'mr-IN')}</dd></div>)}</dl>
   <section className="info-block"><h2>{l?'Evaluation components':'मूल्यांकन घटक'}</h2><ol>{components.map(c=><li key={c[1]}>{c[l]}</li>)}</ol></section>
   <section className="info-block"><h2>{l?'Approved records and evidence':'मंजूर नोंदी आणि पुरावे'}</h2>{records.length?<CampaignRecords records={records} l={l}/>:<p>{l?'Local achievements and supporting records will appear after approval.':'मंजुरीनंतर स्थानिक कामगिरी व पूरक नोंदी येथे दिसतील.'}</p>}</section>
   <SourceButtons l={l}/>{import.meta.env.VITE_SHOW_PORTAL_QR==='true'&&<img src="/campaign-qr.png" alt={l?'QR code for the campaign dashboard':'अभियान आढाव्याचा QR कोड'} width="123" height="123" loading="lazy"/>}
  </>
 }
 if(id==='social-development')return <><p>{l?'For women’s livelihood and SHG support, consult UMED. Students can check MahaDBT scholarships. Confirm welfare eligibility for older people and persons with disabilities with the relevant department.':'महिलांच्या उपजीविका व बचत गटांसाठी उमेदचा संदर्भ घ्या. विद्यार्थ्यांनी महाडीबीटी शिष्यवृत्ती तपासावी. ज्येष्ठ नागरिक आणि दिव्यांगांसाठी पात्रता संबंधित विभागाकडे तपासावी.'}</p><Links ids={related[id]} l={l}/></>
 return <DocumentDirectory id={id} detail={detail} l={l} items={items}/>
}
function DocumentDirectory({id,detail,l,items}){
 const [category,setCategory]=useState(''),[query,setQuery]=useState('')
 const records=recordEntries(items,id)
 const categories=[...new Set(records.map(r=>r.category).filter(Boolean))]
 const shown=detail?records.filter(r=>r.slug===detail):records.filter(r=>(!category||r.category===category)&&[r.title[l],r.body[l],r.category,r.details?.financialYear].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
 return <>
 {id==='campaign-evidence'&&<SourceButtons l={l}/>}
 {related[id]&&!detail&&<Links ids={related[id]} l={l}/>}
 {!detail&&records.length>0&&<div className="filters"><input type="search" aria-label={l?'Search records':'नोंदी शोधा'} placeholder={l?'Search records':'नोंदी शोधा'} value={query} onChange={e=>setQuery(e.target.value)}/><label>{l?'Category':'वर्ग'} <select aria-label={l?'Category':'वर्ग'} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{l?'All categories':'सर्व वर्ग'}</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>}
 {shown.length?(!detail&&id==='campaign-evidence'?<DocumentTable records={shown} base={id} l={l}/>:<CampaignRecords records={shown} l={l} detailLinks={detail?null:id}/>):<p className="info-note">{records.length?(l?'No records match these filters.':'या निवडीसाठी नोंदी आढळल्या नाहीत.'):(l?'No approved local records have been published in this section.':'या विभागात मंजूर स्थानिक नोंदी अद्याप प्रकाशित झालेल्या नाहीत.')}</p>}
 {detail&&<Links ids={[id]} l={l}/>}
 </>
}
