import assert from 'node:assert/strict'
import test from 'node:test'
import {randomUUID} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {criteria,questionnaire} from '../src/campaign-data.js'
import {canTransition,record} from '../server/shared.js'

function fixture(){
 return {kind:'notices',slug:'qa-'+randomUUID(),category:'QA',status:'draft',verification:'provisional',source:'',title:['चाचणी नोंद','Test record'],body:['पोर्टल चाचणी','Portal test']}
}

test('publication requires verified source details',()=>{
 const fields=fixture()
 assert.equal(record.safeParse(fields).success,true)
 assert.equal(record.safeParse({...fields,status:'published'}).success,false)
 assert.equal(record.safeParse({...fields,status:'approved',verification:'verified',source:'QA fixture'}).success,true)
 assert.equal(record.safeParse({...fields,url:'javascript:alert(1)'}).success,false)
})
test('permissions follow the publication workflow',()=>{
 assert.equal(canTransition('editor','draft','review'),true)
 assert.equal(canTransition('editor','review','published'),false)
 assert.equal(canTransition('reviewer','review','approved'),true)
 assert.equal(canTransition('administrator','draft','published'),false)
 assert.equal(canTransition('administrator','approved','published'),true)
})

test('revised campaign index and publication validation',()=>{
 assert.equal(criteria.length,55)
 assert.equal(new Set(criteria.map(c=>c.id)).size,55)
 assert.equal(criteria.at(-1).id,'8.2')
 const verified={...fixture(),status:'approved',verification:'verified',source:'QA fixture'}
 const details={criterion:'1.4',version:questionnaire,financialYear:'2026-27',periodStart:'2026-04-01',periodEnd:'2027-03-31'}
 assert.equal(record.safeParse({...verified,kind:'campaign-criteria',details}).success,true)
 assert.equal(record.safeParse({...verified,kind:'campaign-criteria',details:{...details,version:'2025-01-01'}}).success,false)
 assert.equal(record.safeParse({...verified,kind:'internal-evidence',status:'published'}).success,false)
 assert.equal(record.safeParse({...verified,kind:'campaign-evidence'}).success,false)
 assert.equal(record.safeParse({...verified,kind:'projects',beforeMediaId:randomUUID(),afterMediaId:randomUUID()}).success,false)
})

const origin=process.env.TEST_API_ORIGIN
const testUser=process.env.TEST_API_USER
const passwordFile=process.env.TEST_API_PASSWORD_FILE
test('MySQL API login, CSRF, upload, publish, filter, archive and delete', {skip:!origin||!testUser||!passwordFile},async()=>{
 let cookie,csrf,id,mediaId
 const extras=[]
 const fields=fixture()
 const call=(url,opts={})=>{
  const headers={Origin:origin,...opts.headers}
  if(cookie)headers.Cookie=cookie
  if(csrf&&!opts.skipCsrf)headers['X-CSRF-Token']=csrf
  if(typeof opts.body==='string')headers['Content-Type']='application/json'
  return fetch(origin+url,{...opts,headers})
 }
 assert.equal((await (await call('/api/health')).json()).database,'connected')
 assert.equal((await call('/api/admin/dashboard')).status,401)
 const login=await call('/api/admin/login',{method:'POST',body:JSON.stringify({username:testUser,password:(await readFile(passwordFile,'utf8')).trim()})})
 assert.equal(login.status,200)
 assert.match(login.headers.get('set-cookie'),/HttpOnly/i)
 cookie=login.headers.get('set-cookie').split(';')[0]
 csrf=(await login.json()).csrf
 try{
  assert.equal((await call('/api/admin/records',{method:'POST',body:JSON.stringify(fields),skipCsrf:true})).status,403)
  const invalid=await call('/api/admin/records',{method:'POST',body:'{}'})
  assert.equal(invalid.status,400)
  const files=new FormData()
  files.append('file',new Blob([await readFile(new URL('../public/photos/temple-small.webp',import.meta.url))],{type:'image/webp'}),'temple.webp')
  const uploaded=await call('/api/admin/media',{method:'POST',body:files})
  assert.equal(uploaded.status,201)
  mediaId=(await uploaded.json()).id
  fields.mediaId=mediaId
  assert.equal((await call('/media/'+mediaId+'.webp')).status,404)
  const saved=await call('/api/admin/records',{method:'POST',body:JSON.stringify(fields)})
  assert.equal(saved.status,201,await saved.clone().text())
  id=(await saved.json()).id
  const put=status=>call('/api/admin/records/'+id,{method:'PUT',body:JSON.stringify({...fields,status})})
  assert.equal((await put('published')).status,400)
  const get=()=>call('/api/public/content?'+new URLSearchParams({kind:'notices',q:'Portal test'})).then(r=>r.json())
  assert.equal((await get()).items.some(r=>r.slug===fields.slug),false)
  assert.equal((await put('review')).status,200)
  fields.source='Automated test fixture'
  fields.verification='verified'
  assert.equal((await put('approved')).status,200)
  assert.equal((await put('published')).status,200)
  assert.equal((await get()).items.some(r=>r.slug===fields.slug),true)
  assert.equal((await call('/media/'+mediaId+'.webp')).status,200)
  assert.equal((await put('archived')).status,200)
  assert.equal((await call('/media/'+mediaId+'.webp')).status,404)
  assert.equal((await call('/api/admin/records/'+id,{method:'DELETE'})).status,204)
  id=null
  const upload=async(data,type,filename)=>{
   const form=new FormData()
   form.append('file',new Blob([data],{type}),filename)
   const response=await call('/api/admin/media',{method:'POST',body:form})
   assert.equal(response.status,201)
   return (await response.json()).id
  }
  async function draft(values){
   const response=await call('/api/admin/records',{method:'POST',body:JSON.stringify(values)})
   assert.equal(response.status,201,await response.clone().text())
   const {id}=await response.json()
   extras.push({id,values})
   return status=>call('/api/admin/records/'+id,{method:'PUT',body:JSON.stringify({...values,status})})
  }
  const privateId=await upload('%PDF-1.4\n%%EOF','application/pdf','internal.pdf')
  const internal={...fixture(),kind:'internal-evidence',mediaId:privateId,verification:'verified',source:'QA fixture'}
  const changeInternal=await draft(internal)
  assert.equal((await changeInternal('review')).status,200)
  assert.equal((await changeInternal('approved')).status,200)
  assert.equal((await changeInternal('published')).status,400)
  assert.equal((await call('/media/'+privateId+'.pdf?view=1')).status,404)
  assert.equal((await call('/api/admin/attachment/'+privateId)).status,200)
  assert.equal((await fetch(origin+'/api/admin/attachment/'+privateId)).status,401)
  assert.deepEqual((await (await call('/api/public/content?kind=internal-evidence')).json()).items,[])
  const crossReference=await call('/api/admin/records',{method:'POST',body:JSON.stringify({...fixture(),kind:'campaign-evidence',mediaId:privateId})})
  assert.equal(crossReference.status,409)
  const publicId=await upload('%PDF-1.4\n%%EOF','application/pdf','public.pdf')
  const evidence={...fixture(),kind:'campaign-evidence',mediaId:publicId,verification:'verified',source:'QA fixture',details:{criterion:'1.4',documentType:['चाचणी','QA']}}
  const changeEvidence=await draft(evidence)
  for(const status of ['review','approved','published'])assert.equal((await changeEvidence(status)).status,200)
  const download=await call('/media/'+publicId+'.pdf')
  assert.match(download.headers.get('content-disposition'),/^attachment/)
  const preview=await call('/media/'+publicId+'.pdf?view=1')
  assert.equal(preview.status,200)
  assert.match(preview.headers.get('content-type'),/application\/pdf/)
  const afterId=await upload(await readFile(new URL('../public/photos/landscape-small.webp',import.meta.url)),'image/webp','after.webp')
  const project={...fixture(),kind:'projects',beforeMediaId:mediaId,afterMediaId:afterId,verification:'verified',source:'QA fixture',details:{criterion:'1.4',beforeDate:'2026-12-01',afterDate:'2026-12-02'}}
  const changeProject=await draft(project)
  assert.equal((await call('/media/'+afterId+'.webp')).status,404)
  for(const status of ['review','approved','published'])assert.equal((await changeProject(status)).status,200)
  const results=await (await call('/api/public/content?kind=projects')).json()
  const live=results.items.find(r=>r.slug===project.slug)
  assert.equal(live.afterPhoto,'/media/'+afterId+'.webp')
  assert.equal((await call(live.afterPhoto)).status,200)
  assert.equal((await changeProject('archived')).status,200)
  assert.equal((await call(live.afterPhoto)).status,404)
 } finally {
  for(const extra of extras){
   await call('/api/admin/records/'+extra.id,{method:'PUT',body:JSON.stringify({...extra.values,status:'archived'})})
   await call('/api/admin/records/'+extra.id,{method:'DELETE'})
  }

  if(id){
   await call('/api/admin/records/'+id,{method:'PUT',body:JSON.stringify({...fields,status:'archived'})})
   await call('/api/admin/records/'+id,{method:'DELETE'})
  }
  await call('/api/admin/logout',{method:'POST'})
 }
 assert.equal((await call('/api/admin/session')).status,401)
})
