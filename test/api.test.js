import assert from 'node:assert/strict'
import test from 'node:test'
import {randomUUID} from 'node:crypto'
import {readFile} from 'node:fs/promises'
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

const origin=process.env.TEST_API_ORIGIN
const testUser=process.env.TEST_API_USER
const passwordFile=process.env.TEST_API_PASSWORD_FILE
test('MySQL API login, CSRF, upload, publish, filter, archive and delete', {skip:!origin||!testUser||!passwordFile},async()=>{
 let cookie,csrf,id,mediaId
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
 } finally {
  if(id){
   await call('/api/admin/records/'+id,{method:'PUT',body:JSON.stringify({...fields,status:'archived'})})
   await call('/api/admin/records/'+id,{method:'DELETE'})
  }
  await call('/api/admin/logout',{method:'POST'})
 }
 assert.equal((await call('/api/admin/session')).status,401)
})
