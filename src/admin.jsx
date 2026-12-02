import React,{useEffect,useState} from 'react'
import {recordFields} from './record-fields'

const modules={
 'campaign-settings':['अभियान माहिती','Campaign settings'],'campaign-criteria':['अभियान निकष व प्रगती','Campaign criteria and progress'],
 'campaign-evidence':['सार्वजनिक अभियान पुरावे','Public campaign evidence'],'internal-evidence':['अंतर्गत पुरावे','Internal evidence'],
 initiatives:['नाविन्यपूर्ण उपक्रम','Village initiatives'],participation:['लोकसहभाग व श्रमदान','Participation and Shramdaan'],
 infrastructure:['ग्राम सुविधा नोंदवही','Infrastructure register'],awards:['पुरस्कार','Awards'],'official-visits':['अधिकृत भेटी','Official visits'],press:['माध्यम वृत्तांकन','Press coverage'],
 banners:['मुखपृष्ठ बॅनर','Homepage banners'],pages:['गावाची माहिती','Village information'],statistics:['गावाची आकडेवारी','Village statistics'],
 representatives:['लोकप्रतिनिधी','Representatives'],'sarpanch-message':['सरपंच संदेश','Sarpanch message'],services:['नागरिक सेवा','Citizen services'],
 schemes:['शासकीय योजना','Government schemes'],projects:['विकासकामे','Development works'],meetings:['ग्रामसभा','Gram Sabha'],resolutions:['ठराव','Resolutions'],
 notices:['सूचना','Notices'],events:['कार्यक्रम','Events'],finances:['आर्थिक पारदर्शकता','Financial transparency'],rti:['माहितीचा अधिकार','RTI'],
 facilities:['सुविधा','Village facilities'],education:['शिक्षण','Education'],healthcare:['आरोग्य','Healthcare'],agriculture:['शेती','Agriculture'],
 tourism:['पर्यटन','Tourism'],gallery:['दालन','Gallery'],documents:['दस्तऐवज','Documents'],'government-links':['शासकीय दुवे','Government links'],
 seo:['शोध सेटिंग्ज','SEO settings'],settings:['संकेतस्थळ सेटिंग्ज','Website settings']
}
const statuses=['draft','review','approved','published','archived']
const statusText={draft:'मसुदा',review:'पुनरावलोकन',approved:'मंजूर',published:'प्रसिद्ध',archived:'संग्रहित'}
const roles=['administrator','editor','reviewer']
const verification={provisional:['प्राथमिक','Provisional'],proposed:['प्रस्तावित','Proposed'],verified:['पडताळलेले','Verified']}
const initial=kind=>({kind,slug:'',category:'',status:'draft',verification:'provisional',source:'',referenceYear:null,date:null,url:null,mediaId:null,details:{},title:['',''],body:['','']})
async function call(path,options={},session){
 const headers={...options.headers}
 if(typeof options.body==='string')headers['Content-Type']='application/json'
 if(session)headers['X-CSRF-Token']=session.csrf
 const r=await fetch('/api/admin'+path,{...options,headers})
 if(r.status===204||r.status===201&&r.headers.get('content-length')==='0')return
 const result=(r.headers.get('content-type')||'').includes('application/json')?await r.json():null
 if(!r.ok)throw Object.assign(new Error(result?.error||'Request unavailable.'),{status:r.status})
 return result
}
export default function Admin({l}){
 const t=(m,e)=>l?e:m
 const [session,setSession]=useState(null),[checking,setChecking]=useState(true),[unconfigured,setUnconfigured]=useState(false)
 const [module,setModule]=useState('dashboard'),[data,setData]=useState(null),[error,setError]=useState(''),[edit,setEdit]=useState(null)
 const [query,setQuery]=useState(''),[page,setPage]=useState(1),[revision,setRevision]=useState(0),[busy,setBusy]=useState(false),[preview,setPreview]=useState(false)
 const clean=()=>{setError('');setEdit(null);setPreview(false)}
 useEffect(()=>{call('/session').then(setSession).catch(e=>{if(e.status!==401)setUnconfigured(true)}).finally(()=>setChecking(false))},[])
 useEffect(()=>{
  if(!session)return
  let current=true
  const path=module==='dashboard'?'/dashboard':module==='users'?'/users':module==='audit'?'/audit':'/records?'+new URLSearchParams({kind:module,q:query,page})
  call(path).then(value=>{if(current)setData(value)}).catch(e=>{if(current){if(e.status===401)setSession(null);else setError(e.message)}})
  return()=>{current=false}
 },[session,module,query,page,revision])
 function navigate(v){clean();setData(null);setQuery('');setPage(1);setModule(v)}
 async function run(fn){
  setError('');setBusy(true)
  try{await fn()}catch(e){setError(l?e.message:t('विनंती पूर्ण झाली नाही. तपशील आणि परवानगी तपासा.','Request failed.'));if(e.status===401&&session)setSession(null)}
  finally{setBusy(false)}
 }
 function submit(e){e.preventDefault();const form=new FormData(e.currentTarget);run(async()=>{setSession(await call('/login',{method:'POST',body:JSON.stringify(Object.fromEntries(form))}));navigate('dashboard')})}
 function save(e){e.preventDefault();run(async()=>{
  const {id,...record}=edit
  await call('/records'+(id?'/'+id:''),{method:id?'PUT':'POST',body:JSON.stringify(record)},session)
  clean();setRevision(n=>n+1)
 })}
 function update(k,v){setEdit(record=>({...record,[k]:v}))}
 function updateDetail(key,value){
  setEdit(record=>{
   const details={...record.details}
   if(value===undefined)delete details[key]
   else details[key]=value
   return {...record,details}
  })
 }
 function updateTranslation(key,index,value){setEdit(record=>({...record,[key]:record[key].map((v,i)=>i===index?value:v)}))}
 function remove(){
  if(!window.confirm(t('ही नोंद कायमची हटवायची आहे का?','Permanently delete this record?')))return
  run(async()=>{await call('/records/'+edit.id,{method:'DELETE'},session);clean();setRevision(n=>n+1)})
 }
 function upload(e,key='mediaId'){const file=e.target.files[0];if(!file)return;run(async()=>{const body=new FormData();body.append('file',file);const result=await call('/media',{method:'POST',body},session);update(key,result.id)})}
 function invite(e){e.preventDefault();const form=e.currentTarget;const v=Object.fromEntries(new FormData(form));run(async()=>{await call('/users',{method:'POST',body:JSON.stringify(v)},session);form.reset();setRevision(n=>n+1)})}
 function field(label,key,type='text',required=false){return <label>{label}<input type={type} value={edit[key]??''} required={required} readOnly={!!edit.id&&key==='slug'} pattern={key==='slug'?'[a-z0-9]+(-[a-z0-9]+)*':undefined} onChange={e=>update(key,type==='number'?(e.target.value?Number(e.target.value):null):e.target.value||(['date','url'].includes(key)?null:''))}/></label>}
 const manager=session?.role==='administrator'
 const allowed={
  draft:manager?['draft','review','archived']:['draft','review'],
  review:session?.role==='editor'?['review']:['review','draft','approved',...(manager?['archived']:[])],
  approved:manager?['approved','review','published','archived']:['approved'],
  published:manager?['published','archived']:['published'],
  archived:manager?['archived','draft']:['archived']
 }
 const startingStatus=data?.items?.find(r=>r.id===edit?.id)?.status
 return <section className="section wrap"><h1>{t('प्रशासन पोर्टल','Administration')}</h1>
 {error&&<p role="alert" className="empty">{error}</p>}
 {checking?<p>{t('लोड होत आहे','Loading')}</p>:unconfigured?<p>{t('डेटाबेससह सर्व्हर सुरू झाल्यावर प्रशासक प्रवेश उपलब्ध होईल.','Administrator access requires a running server configured with MySQL.')}</p>:!session?
 <form className="admin-form" onSubmit={submit}><label>{t('वापरकर्ता नाव','Username')}<input name="username" autoComplete="username" required/></label><label>{t('संकेतशब्द','Password')}<input name="password" type="password" autoComplete="current-password" required/></label><button disabled={busy} className="button primary">{t('प्रवेश करा','Sign in')}</button></form>:
 <div className="admin-layout"><aside aria-label={t('व्यवस्थापन विभाग','Management modules')}>
 <button className="button subtle" onClick={()=>navigate('dashboard')}>{t('डॅशबोर्ड','Dashboard')}</button>
 {Object.entries(modules).map(([key,names])=><button key={key} aria-pressed={module===key} className={'button '+(module===key?'primary':'subtle')} onClick={()=>navigate(key)}>{names[l]}</button>)}
 {manager&&<><button className="button subtle" onClick={()=>navigate('users')}>{t('वापरकर्ते व भूमिका','Users & roles')}</button><button className="button subtle" onClick={()=>navigate('audit')}>{t('बदल नोंदी','Audit log')}</button></>}
 <button disabled={busy} className="button subtle" onClick={()=>run(async()=>{await call('/logout',{method:'POST'},session);setSession(null);navigate('dashboard')})}>{t('बाहेर पडा','Sign out')}</button>
 </aside><div>
 {module==='dashboard'?<><h2>{t('डॅशबोर्ड','Dashboard')}</h2><p>{session.username} · {session.role}</p>{data&&<div className="cards">{statuses.map(s=><div key={s} className="card"><h3>{l?s:statusText[s]}</h3>{data.counts?.find(it=>it.status===s)?.count||0}</div>)}</div>}<p>{t('तक्रार आणि चौकशी फॉर्म बंद आहेत.','Grievance and enquiry forms are disabled.')}</p></>:
 module==='users'?<><h2>{t('वापरकर्ते व भूमिका','Users & roles')}</h2><ul>{data?.users?.map(u=><li key={u.id}>{u.username} · {u.role}</li>)}</ul><form className="admin-form" onSubmit={invite}><label>{t('वापरकर्ता नाव','Username')}<input name="username" required/></label><label>{t('संकेतशब्द (किमान १४ अक्षरे)','Password (14 characters minimum)')}<input name="password" type="password" minLength={14} autoComplete="new-password" required/></label><label>{t('भूमिका','Role')}<select name="role" defaultValue="editor">{roles.map(role=><option key={role}>{role}</option>)}</select></label><button className="button primary" disabled={busy}>{t('वापरकर्ता तयार करा','Create user')}</button></form></>:
 module==='audit'?<><h2>{t('बदल नोंदी','Audit log')}</h2><ul>{data?.items?.map(r=><li key={r.id}>{r.created_at} · {r.username} · {r.action} · {r.target}</li>)}</ul></>:
 <><h2>{modules[module][l]}</h2>
 {edit?<><div className="admin-actions"><button className="button subtle" onClick={()=>setPreview(!preview)}>{preview?t('संपादन','Edit'):t('पूर्वावलोकन','Preview')}</button><button className="button subtle" onClick={clean}>{t('रद्द करा','Cancel')}</button></div>
 {preview?<div className="cards">{edit.title.map((v,i)=><article className="card" key={i} lang={i?'en':'mr'}><h3>{v}</h3><p>{edit.body[i]}</p></article>)}</div>:
 <form className="admin-form" onSubmit={save}>
 {field(t('URL ओळख','URL slug'),'slug','text',true)}
 {field(t('वर्ग','Category'),'category')}
 {field(t('संदर्भ','Source reference'),'source')}
 {field(t('संदर्भ वर्ष','Reference year'),'referenceYear','number')}
 {field(t('सार्वजनिक तारीख','Public date'),'date','date')}
 {field(t('दुवा','Link'),'url')}
 {(recordFields[module]||[]).map(([key,label,type,bilingual])=>bilingual?
  <fieldset key={key}><legend>{label[l]}</legend>{[0,1].map(i=><label key={i}>{i?'English':'मराठी'}<input value={edit.details?.[key]?.[i]||''} onChange={e=>{const pair=[...(edit.details?.[key]||['',''])];pair[i]=e.target.value;updateDetail(key,pair)}}/></label>)}</fieldset>:
  <label key={key}>{label[l]}<input type={type==='coordinate'?'number':type} min={type==='number'?0:undefined} max={key==='progress'?100:undefined} step={['number','coordinate'].includes(type)?'any':undefined} value={edit.details?.[key]??''} onChange={e=>updateDetail(key,e.target.value?(['number','coordinate'].includes(type)?Number(e.target.value):e.target.value):undefined)}/></label>)}
 <label>{t('पडताळणी','Verification')}<select value={edit.verification} onChange={e=>update('verification',e.target.value)}>{Object.entries(verification).map(([key,names])=><option value={key} key={key}>{names[l]}</option>)}</select></label>
 <label>{t('स्थिती','Status')}<select value={edit.status} onChange={e=>update('status',e.target.value)}>{(allowed[startingStatus]||['draft']).filter(s=>module!=='internal-evidence'||s!=='published').map(s=><option value={s} key={s}>{l?s:statusText[s]}</option>)}</select></label>
 {[0,1].map(i=><React.Fragment key={i}><label>{i?'Title (English)':'शीर्षक (मराठी)'}<input value={edit.title[i]} lang={i?'en':'mr'} maxLength={200} required onChange={e=>updateTranslation('title',i,e.target.value)}/></label><label>{i?'Body (English)':'मजकूर (मराठी)'}<textarea value={edit.body[i]} lang={i?'en':'mr'} maxLength={12000} required onChange={e=>updateTranslation('body',i,e.target.value)}/></label></React.Fragment>)}
 {session.role!=='reviewer'&&<label>{t('फोटो किंवा PDF','Image or PDF')}<input type="file" accept=".png,.jpeg,.jpg,.webp,.pdf" onChange={e=>upload(e)} disabled={busy}/></label>}
 {module==='projects'&&session.role!=='reviewer'&&[['beforeMediaId','पूर्वीचे छायाचित्र','Before photo'],['afterMediaId','नंतरचे छायाचित्र','After photo']].map(([key,m,e])=><div key={key}><label>{t(m,e)}<input type="file" accept=".png,.jpeg,.jpg,.webp" onChange={event=>upload(event,key)} disabled={busy}/></label>{edit[key]&&<button type="button" onClick={()=>update(key,null)}>{t('छायाचित्र काढा','Remove photo')}</button>}</div>)}
 {module==='internal-evidence'&&<p>{t('ही नोंद प्रशासकीय प्रवेशापुरती आहे.','This record is restricted to administrative access.')}</p>}
 {edit.mediaId&&<a className="button subtle" href={'/api/admin/attachment/'+edit.mediaId}>{t('संलग्नक डाउनलोड करा','Download attachment')}</a>}
 {edit.mediaId&&<button type="button" className="button subtle" onClick={()=>update('mediaId',null)}>{t('संलग्नक काढा','Remove attachment')}</button>}
 <div className="admin-actions"><button className="button primary" disabled={busy}>{t('जतन करा','Save')}</button>{manager&&edit.id&&['draft','archived'].includes(startingStatus)&&<button className="button subtle" type="button" disabled={busy} onClick={remove}>{t('कायमचे हटवा','Delete permanently')}</button>}</div>
 </form>}</>:
 <><div className="filters">{session.role!=='reviewer'&&<button className="button primary" onClick={()=>setEdit(initial(module))}>{t('नवीन नोंद','New record')}</button>}<input type="search" aria-label={t('शोध','Search')} placeholder={t('नोंद शोधा','Find records')} value={query} onChange={e=>{setPage(1);setQuery(e.target.value)}}/></div>
 <div className="record-list">{data?.items?.map(r=><article key={r.id}><div><h3>{r.title[l]}</h3><span>{l?r.status:statusText[r.status]} · {r.slug}</span></div><button className="button subtle" onClick={()=>setEdit(r)}>{t('उघडा','Open')}</button></article>)}</div>
 {data?.items?.length===0&&<p>{t('नोंदी नाहीत.','No records.')}</p>}
 {page>1&&<button className="button subtle" onClick={()=>setPage(n=>n-1)}>{t('मागील','Previous')}</button>}
 {data?.nextPage&&<button className="button subtle" onClick={()=>setPage(n=>n+1)}>{t('पुढील','Next')}</button>}</>}
 </>}
 </div></div>}
 </section>
}
