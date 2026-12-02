import React from 'react'
import {ExternalLink, Landmark, Leaf, Droplets, ShieldCheck, Users, BookOpen, HeartPulse, Bus, Zap, Mail, Wifi, ShoppingBasket, HandCoins, Building, FileText, MapPin} from 'lucide-react'
import {figures,censusStatus,censusYear,sources,editorialUpdate,schoolAmenities,healthAmenities,schoolDirectory,villageFacts} from './village-data'
import {editorial,facilities,roles,heritage} from './editorial'
import {serviceGuide,schemeGuide,notifiedServices} from './guidance'

const facilityIcons=[Droplets,Droplets,MapPin,Zap,BookOpen,HeartPulse,Mail,Bus,Wifi,BookOpen,Building,ShoppingBasket,ShoppingBasket,HandCoins,Users]
export const sourcePages={
 'about-village':['pune','census','lgd','village','panchayat'],
 'village-statistics':['census','directory','village'],history:['ncf','asi'],tourism:['ncf','asi'],
 education:['amenities','report','scholarship','diksha'],healthcare:['amenities','report'],
 agriculture:['census','directory','soil','enam'],'village-facilities':['amenities','report','pune'],
 'gram-panchayat':['pune','lgd','egram'],representatives:['pune','lgd'],'gram-sabha':['egram','pune'],
 transparency:['egram','rti'],rti:['rti'],grievances:['rts','aaple'],downloads:['aaple','egram','rti'],
 'citizen-services':['aaple','rts'],'government-portals':['pune','lgd','census'],contact:['pune']
}
export function SourceLinks({ids,l}){
 return <aside className="info-sources" aria-label={l?'References':'संदर्भ'}><h2>{l?'References':'संदर्भ'}</h2><ul>{ids.map(id=><li key={id}><a href={sources[id][2]}>{sources[id][l]} <ExternalLink size={14}/></a></li>)}</ul>
 <small>{l?'Editorial update':'मजकूर अद्यतन'} · <time dateTime={editorialUpdate}>{new Intl.DateTimeFormat(l?'en-IN':'mr-IN',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(editorialUpdate))}</time></small></aside>
}
export function DataTable({heading,rows,l,census=false}){
 return <table className="fact-table"><caption>{heading}</caption><tbody>{rows.map(([mr,en,value])=><tr key={en}><th scope="row">{l?en:mr}</th><td>{Array.isArray(value)?value[l]:typeof value==='number'?value.toLocaleString(l?'en-IN':'mr-IN'):value}</td></tr>)}</tbody>{census&&<tfoot><tr><td colSpan={2}>{censusStatus[l]}</td></tr></tfoot>}</table>
}
function Cards({rows,l,icons=[]}){
 return <div className="info-cards">{rows.map(([mr,en,mrBody,enBody],i)=>{const Icon=icons[i];return <article key={en}>{Icon&&<Icon size={21} aria-hidden="true"/>}<h3>{l?en:mr}</h3><p>{l?enBody:mrBody}</p></article>})}</div>
}
export function EditorialSections({id,l}){
 if(id==='history'||id==='tourism')return <section className="info-block"><h2>{l?'Temple history and conservation':'मंदिराचा इतिहास आणि संवर्धन'}</h2><ol className="heritage-timeline">{heritage.map(([m,e,mb,eb])=><li key={e}><h3>{l?e:m}</h3><p>{l?eb:mb}</p></li>)}</ol></section>
 if(id==='gram-panchayat'||id==='representatives')return <section className="info-block"><h2>{l?'Local governance and responsibilities':'स्थानिक प्रशासन आणि जबाबदाऱ्या'}</h2>{id==='gram-panchayat'&&<ol className="admin-chain">{(l?['Government of Maharashtra','Pune Zilla Parishad','Purandar Panchayat Samiti','Gram Panchayat Malshiras']:['महाराष्ट्र शासन','पुणे जिल्हा परिषद','पुरंदर पंचायत समिती','ग्रामपंचायत माळशिरस']).map(name=><li key={name}>{name}</li>)}</ol>}<Cards rows={roles} l={l} icons={[Landmark,ShieldCheck,FileText,Users,Users]}/></section>
 if(id==='village-facilities')return <section className="info-block"><h2>{l?'Facilities and where to enquire':'सुविधा आणि चौकशीचे मार्ग'}</h2><p>{l?'The Census village directory is a historical reference. Confirm which facilities currently operate and how to reach them.':'जनगणनेची ग्राम निर्देशिका ऐतिहासिक संदर्भ आहे. सध्या कोणत्या सुविधा कार्यरत आहेत आणि तिथे कसे पोहोचावे ते तपासा.'}</p><Cards rows={facilities} l={l} icons={facilityIcons}/></section>
 const rows=editorial[id]
 if(!rows)return null
 const heading={'about-village':['गावाचा परिसर व प्रशासन','Landscape and local governance'],'vision-mission':['प्रस्तावित प्राधान्यक्रम','Proposed priorities'],'development-works':['प्रस्तावित विकास क्षेत्रे','Proposed development focus areas'],'gram-sabha':['ग्रामसभेत सहभाग','Taking part in the Gram Sabha'],transparency:['सार्वजनिक नोंदी कशा वाचाव्यात','How to read public records'],rti:['माहितीचा अर्ज कसा करावा','How to request records']}
 return <section className="info-block">
 {heading[id]&&<h2>{heading[id][l]}</h2>}
 {heading[id]?<Cards rows={rows} l={l} icons={id==='development-works'?[Bus,Droplets,HeartPulse,Zap,Leaf,BookOpen,Users,FileText]:[]}/>:<div className="info-prose">{rows.map(([m,e,mb,eb])=><article key={e}><h2>{l?e:m}</h2><p>{l?eb:mb}</p></article>)}</div>}
 </section>
}
export function HistoricalPanels({id,l}){
 if(id==='about-village'||id==='village-statistics')return <section className="info-block"><DataTable heading={l?'Village identifiers and location':'गावाची ओळख आणि स्थान'} rows={villageFacts} l={l}/><p className="info-note">{l?'Administrative identifiers and estimated distances are provisional. Distances depend on the route.':'प्रशासकीय ओळख क्रमांक आणि अंदाजित अंतरे प्राथमिक आहेत. प्रवासाचे अंतर मार्गानुसार बदलते.'}</p></section>
 if(id==='healthcare')return <section className="info-block"><DataTable heading={l?'Health amenities reported in 2011':'२०११ मध्ये नोंदलेल्या आरोग्य सुविधा'} rows={healthAmenities} l={l} census/><p className="info-note">{l?'Check current opening hours and availability with district health authorities.':'सध्याच्या वेळा आणि सुविधा जिल्हा आरोग्य यंत्रणेकडून तपासा.'}</p></section>
 if(id==='education')return <section className="info-block info-columns"><div><h2>{l?'Provisional school directory':'प्राथमिक शाळा निर्देशिका'}</h2><p>{l?'Confirm the current status and admissions directly with the school or block office.':'शाळेची सद्यस्थिती व प्रवेश शाळेकडून किंवा गट कार्यालयातून तपासा.'}</p><ul className="school-list">{schoolDirectory.map(s=><li key={s[1]}><BookOpen size={17}/>{s[l]}</li>)}</ul></div><div><DataTable heading={l?'Education amenities reported in 2011':'२०११ मध्ये नोंदलेल्या शैक्षणिक सुविधा'} rows={schoolAmenities} l={l} census/><LiteracyBars l={l}/></div></section>
 return null
}
export function LiteracyBars({l}){
 return <section className="info-block literacy"><h2>{l?'Literacy by group · 2011':'गटनिहाय साक्षरता · २०११'}</h2>{['literacy','maleLiteracy','femaleLiteracy'].map(key=>{const row=figures[key];return <div key={key} className="literacy-row"><span>{row[l]}</span><strong>{row[2]}</strong><div className="literacy-track" aria-hidden="true"><span style={{width:row[2]}}/></div></div>})}</section>
}
const schemeLabels=[['लाभ','Benefits'],['पात्रता','Eligibility'],['अर्जासाठी कागदपत्रे','Application documents'],['अर्ज प्रक्रिया','How to apply']]
const serviceLabels=[['पात्रता','Who can apply'],['अर्जासाठी कागदपत्रे','Application documents'],['अर्ज प्रक्रिया','How to apply'],['जबाबदार प्राधिकरण','Responsible authority']]
export function DetailGuidance({item,scheme,l}){
 if(item.kind)return null
 const guide=(scheme?schemeGuide:serviceGuide)[item.slug]
 if(!guide)return null
 const notified=notifiedServices.includes(item.slug)
 const timingVaries=['birth-certificate','death-certificate','marriage-registration','bpl-certificate'].includes(item.slug)
 const timing=timingVaries
  ?['आपले सरकारच्या यादीत ५ कामकाजाचे दिवस आहेत. काही शासकीय याद्यांत ७ दिवस दिले आहेत. लागू अधिसूचना आणि अर्ज प्रकार कार्यालयात तपासा.','Aaple Sarkar lists five working days. Some government listings specify seven. Confirm the applicable notification and application type with the office.']
  :['आपले सरकारच्या ग्रामविकास सेवा यादीत ५ कामकाजाचे दिवस दिले आहेत. अर्जाच्या प्रकारासाठी लागू अट कार्यालयात तपासा.','The Aaple Sarkar Rural Development listing gives five working days. Confirm the applicable tier and submission channel with the office.']
 return <section className="info-guidance"><dl className="detail-fields">{(scheme?schemeLabels:serviceLabels).map((label,i)=><div key={label[1]}><dt>{label[l]}</dt><dd>{guide[i][l]}</dd></div>)}
 {!scheme&&<div><dt>{l?'Processing time':'प्रक्रियेचा कालावधी'}</dt><dd>{notified?timing[l]:(l?'Confirm the applicable service timeline with the responsible office.':'लागू सेवा कालावधी संबंधित कार्यालयात तपासा.')}</dd></div>}</dl>
 {!scheme&&<details className="faq"><summary>{guide[4][l]}</summary><p>{guide[4][2+l]}</p></details>}
 {!scheme&&<SourceLinks ids={['aaple','rts']} l={l}/>}
 {scheme&&<p className="info-note">{l?'Confirm the latest notice and application window on the official scheme website.':'अधिकृत योजनेच्या संकेतस्थळावर नवीन अधिसूचना आणि अर्जाचा कालावधी तपासा.'}</p>}
 </section>
}
export function CensusTables({l}){
 return <div className="info-columns info-block"><DataTable heading={l?'Population and households · '+censusYear:'लोकसंख्या आणि कुटुंबे · २०११'} rows={['population','male','female','households','children','sexRatio','householdSize','density'].map(key=>figures[key])} l={l} census/><DataTable heading={l?'Work and livelihoods · '+censusYear:'काम आणि उपजीविका · २०११'} rows={['workers','mainWorkers','marginalWorkers','cultivators','labourers'].map(key=>figures[key])} l={l} census/></div>
}
