import express from 'express'
import helmet from 'helmet'
import compression from 'compression'
import {rateLimit} from 'express-rate-limit'
import multer from 'multer'
import {fileTypeFromBuffer} from 'file-type'
import sharp from 'sharp'
import bcrypt from 'bcryptjs'
import {createHash,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto'
import {mkdir,writeFile,unlink} from 'node:fs/promises'
import path from 'node:path'
import {z} from 'zod'
import {record,kinds,username,password,roles,createPool,transaction,canTransition} from './shared.js'

const app=express(), pool=createPool()
const production=process.env.NODE_ENV==='production', origin=process.env.PUBLIC_ORIGIN
if(production&&(!origin||!origin.startsWith('https://')||!pool))throw Error('Production requires HTTPS PUBLIC_ORIGIN and DATABASE_URL')
const mediaDir=path.resolve(process.env.MEDIA_DIR||'./media')
const dist=path.resolve('dist')
const cookieName=production?'__Host-malshiras':'malshiras'
const cookieOptions={httpOnly:true,secure:production,sameSite:'strict',path:'/'}
const hashes=v=>createHash('sha256').update(v).digest('hex')
const random=()=>randomBytes(32).toString('hex')
const issue=(code,message)=>Object.assign(new Error(message),{status:code})
const fallbackHash=await bcrypt.hash(random().slice(0,48),12)
const baseSelect=`SELECT r.*, m.extension, mr.title title_mr, en.title title_en, mr.body body_mr,en.body body_en
 FROM records r JOIN translations mr ON mr.record_id=r.id AND mr.locale='mr'
 JOIN translations en ON en.record_id=r.id AND en.locale='en' LEFT JOIN media m ON m.id=r.media_id`
const wire=(r,admin=false)=>({
 kind:r.kind,slug:r.slug,category:r.category,title:[r.title_mr,r.title_en],body:[r.body_mr,r.body_en],
 date:r.public_date,url:r.url,media:r.media_id?'/media/'+r.media_id+'.'+r.extension:null,
 verification:r.verification,source:r.source,referenceYear:r.reference_year,updatedAt:r.updated_at,details:r.details||{},
 beforePhoto:r.before_media_id?'/media/'+r.before_media_id+'.webp':null,afterPhoto:r.after_media_id?'/media/'+r.after_media_id+'.webp':null,
 ...(admin?{id:r.id,status:r.status,mediaId:r.media_id,beforeMediaId:r.before_media_id,afterMediaId:r.after_media_id}:{})
})
app.disable('x-powered-by')
if(production)app.set('trust proxy',1)
app.use(helmet({strictTransportSecurity:production,contentSecurityPolicy:{directives:{
 defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'",'https://fonts.googleapis.com'],
 fontSrc:["'self'",'https://fonts.gstatic.com'],imgSrc:["'self'",'data:'],connectSrc:["'self'"],frameAncestors:["'none'"],
 ...(production?{}:{upgradeInsecureRequests:null})
}}}))
app.use(compression(),express.json({limit:'80kb'}))
app.use((_req,res,next)=>{res.set('X-Robots-Tag','noindex, nofollow');next()})
app.get('/api/health',async(_req,res)=>{
 if(!pool)return res.json({status:'demo',database:'unconfigured'})
 try{await pool.query('SELECT 1');res.json({status:'ok',database:'connected'})}
 catch{res.status(503).json({status:'unavailable',database:'unreachable'})}
})
app.get('/api/public/content',async(req,res)=>{
 const pagination=z.object({kind:z.enum(kinds).optional(),q:z.string().max(120).optional(),page:z.coerce.number().int().min(1).max(10000).default(1),limit:z.coerce.number().int().min(1).max(100).default(100)}).parse(req.query)
 if(!pool)return res.json({items:[],nextPage:null,mode:'demo'})
 const {kind,q,page,limit}=pagination
 const terms=["r.status='published'","r.kind<>'internal-evidence'","(r.kind<>'settings' OR r.slug='branding')"]
 const args=[]
 if(kind){terms.push('r.kind=?');args.push(kind)}
 if(q){
  terms.push('LOCATE(?, CONCAT_WS(\' \',mr.title,en.title,mr.body,en.body,r.category))>0')
  args.push(q)
 }
 const [rows]=await pool.execute(baseSelect+' WHERE '+terms.join(' AND ')+' ORDER BY r.public_date DESC,r.updated_at DESC,r.id DESC LIMIT ? OFFSET ?',[...args,limit+1,(page-1)*limit])
 res.set('Cache-Control','public,max-age=60').json({items:rows.slice(0,limit).map(r=>wire(r)),nextPage:rows.length>limit?page+1:null})
})
const admin=express.Router()
app.use('/api/admin',admin)
admin.use((req,res,next)=>{
 res.set('Cache-Control','no-store')
 if(!pool)throw issue(503,'Database is unconfigured.')
 if(!['GET','HEAD'].includes(req.method)){
  const allowed=origin?[origin]:['http://localhost:5173','http://127.0.0.1:5173','http://localhost:3000','http://127.0.0.1:3000']
  if(!allowed.includes(req.get('Origin')))throw issue(403,'Origin is not allowed.')
 }
 next()
})
admin.post('/login',rateLimit({windowMs:15*60e3,limit:12,standardHeaders:'draft-7',legacyHeaders:false}),async(req,res)=>{
 const input=z.object({username,password:z.string().min(1).refine(v=>Buffer.byteLength(v)<=72)}).parse(req.body)
 const [rows]=await pool.execute('SELECT id,password_hash,role FROM users WHERE username=? AND active=TRUE',[input.username])
 const user=rows[0]
 if(!await bcrypt.compare(input.password,user?.password_hash||fallbackHash)||!user)throw issue(401,'Invalid username or password.')
 const token=random(),csrf=random()
 await pool.execute('DELETE FROM sessions WHERE expires_at<=UTC_TIMESTAMP()')
 await pool.execute('INSERT INTO sessions(token_hash,user_id,csrf,expires_at) VALUES (?,?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 8 HOUR))',[hashes(token),user.id,csrf])
 res.cookie(cookieName,token,{...cookieOptions,maxAge:8*60*60e3}).json({username:input.username,role:user.role,csrf})
})
admin.use(async(req,_res,next)=>{
 const cookie=req.get('Cookie')?.split(';').map(item=>item.trim()).find(item=>item.startsWith(cookieName+'='))?.split('=')[1]
 if(!cookie||!/^[a-f0-9]{64}$/.test(cookie))throw issue(401,'Sign in required.')
 req.token=hashes(cookie)
 const [rows]=await pool.execute('SELECT u.id,u.username,u.role,s.csrf FROM sessions s JOIN users u ON u.id=s.user_id WHERE token_hash=? AND expires_at>UTC_TIMESTAMP() AND u.active=TRUE',[req.token])
 req.user=rows[0]
 if(!req.user)throw issue(401,'Sign in required.')
 if(!['GET','HEAD'].includes(req.method)){
  const provided=Buffer.from(req.get('X-CSRF-Token')||'')
  if(provided.length!==64||!timingSafeEqual(provided,Buffer.from(req.user.csrf)))throw issue(403,'Invalid CSRF token.')
 }
 next()
})
admin.get('/session',(req,res)=>res.json({username:req.user.username,role:req.user.role,csrf:req.user.csrf}))
admin.get('/attachment/:id',async(req,res)=>{
 const id=z.uuid().parse(req.params.id)
 const [rows]=await pool.execute('SELECT extension FROM media WHERE id=?',[id])
 if(!rows.length)throw issue(404,'Attachment not found.')
 res.download(path.join(mediaDir,id+'.'+rows[0].extension))
})
admin.post('/logout',async(req,res)=>{
 await pool.execute('DELETE FROM sessions WHERE token_hash=?',[req.token])
 res.clearCookie(cookieName,cookieOptions).sendStatus(204)
})
admin.get('/dashboard',async(_req,res)=>{
 const [counts]=await pool.query('SELECT status,COUNT(*) count FROM records GROUP BY status')
 res.json({counts,kinds})
})
admin.get('/records',async(req,res)=>{
 const {kind,q,page}=z.object({kind:z.enum(kinds),q:z.string().max(120).default(''),page:z.coerce.number().int().min(1).max(10000).default(1)}).parse(req.query)
 const [rows]=await pool.execute(baseSelect+" WHERE r.kind=? AND LOCATE(?,CONCAT_WS(' ',r.slug,mr.title,en.title))>0 ORDER BY r.id DESC LIMIT 51 OFFSET ?",[kind,q,(page-1)*50])
 res.json({items:rows.slice(0,50).map(r=>wire(r,true)),nextPage:rows.length>50?page+1:null})
})
const audit=(db,uid,action,target)=>db.execute('INSERT INTO audit_logs(user_id,action,target) VALUES (?,?,?)',[uid,action,target])
async function save(req,res){
 const input=record.parse(req.body)
 const id=req.params.id?z.coerce.number().int().positive().parse(req.params.id):null
 const result=await transaction(pool,async db=>{
  const [rows]=id?await db.execute(baseSelect+' WHERE r.id=? FOR UPDATE',[id]):[[]]
  const previous=rows[0]
  if(id&&!previous)throw issue(404,'Record not found.')
  if(previous&&(previous.kind!==input.kind||previous.slug!==input.slug))throw issue(409,'Kind and slug are immutable.')
  if(!canTransition(req.user.role,previous?.status??null,input.status)||(!previous&&req.user.role==='reviewer'))throw issue(403,'Workflow transition is not allowed.')
  if(previous?.status==='published'&&input.status==='published')throw issue(409,'Archive the record before editing.')
  if(previous&&['approved','published'].includes(previous.status)&&['approved','published','archived'].includes(input.status)){
   const current=wire(previous,true)
   const comparable=r=>JSON.stringify([r.title,r.body,r.category,r.verification,r.source,r.referenceYear,r.date,r.url,r.mediaId,r.beforeMediaId,r.afterMediaId,Object.entries(r.details).sort(([a],[b])=>a.localeCompare(b))])
   if(comparable(current)!==comparable(input))throw issue(409,'Return approved content to review before editing.')
  }
  const photoIds=[input.beforeMediaId,input.afterMediaId].filter(Boolean)
  const attachmentIds=[...new Set([input.mediaId,...photoIds].filter(Boolean))].sort()
  for(const mediaId of attachmentIds){
   const [attachments]=await db.execute('SELECT extension FROM media WHERE id=? FOR UPDATE',[mediaId])
   if(!attachments.length||photoIds.includes(mediaId)&&attachments[0].extension!=='webp')throw issue(400,'Check attachment availability and image format.')
  }
  for(const mediaId of attachmentIds){
   const opposingKind=input.kind==='internal-evidence'?"kind<>'internal-evidence'":"kind='internal-evidence'"
   const [conflicts]=await db.execute('SELECT id FROM records WHERE '+opposingKind+' AND ? IN (media_id,before_media_id,after_media_id) LIMIT 1',[mediaId])
   if(conflicts.length)throw issue(409,'Internal evidence and public records require separate uploads.')
  }
  const values=[input.category,input.status,input.verification,input.source,input.referenceYear,input.date,input.url,input.mediaId,input.beforeMediaId,input.afterMediaId,JSON.stringify(input.details)]
  const [change]=id?await db.execute('UPDATE records SET category=?,status=?,verification=?,source=?,reference_year=?,public_date=?,url=?,media_id=?,before_media_id=?,after_media_id=?,details=? WHERE id=?',[...values,id]):await db.execute('INSERT INTO records(kind,slug,category,status,verification,source,reference_year,public_date,url,media_id,before_media_id,after_media_id,details) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',[input.kind,input.slug,...values])
  const recordId=id||change.insertId
  for(const [i,locale] of ['mr','en'].entries()){
   await db.execute('INSERT INTO translations(record_id,locale,title,body) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE title=?,body=?',[recordId,locale,input.title[i],input.body[i],input.title[i],input.body[i]])
  }
  await audit(db,req.user.id,id?'update:'+input.status:'create',input.kind+'/'+input.slug)
  return recordId
 })
 res.status(id?200:201).json({id:result})
}
admin.post('/records',save)
admin.put('/records/:id',save)
admin.delete('/records/:id',async(req,res)=>{
 if(req.user.role!=='administrator')throw issue(403,'Administrator role required.')
 const id=z.coerce.number().int().positive().parse(req.params.id)
 await transaction(pool,async db=>{
  const [rows]=await db.execute('SELECT status,kind,slug FROM records WHERE id=? FOR UPDATE',[id])
  if(!rows.length)throw issue(404,'Record not found.')
  if(!['draft','archived'].includes(rows[0].status))throw issue(409,'Only draft or archived records can be deleted.')
  await db.execute('DELETE FROM records WHERE id=?',[id])
  await audit(db,req.user.id,'delete',rows[0].kind+'/'+rows[0].slug)
 })
 res.sendStatus(204)
})
admin.get('/users',async(req,res)=>{
 if(req.user.role!=='administrator')throw issue(403,'Administrator role required.')
 const [users]=await pool.query('SELECT id,username,role,active FROM users ORDER BY username LIMIT 100')
 res.json({users})
})
admin.post('/users',async(req,res)=>{
 if(req.user.role!=='administrator')throw issue(403,'Administrator role required.')
 const input=z.object({username,password,role:z.enum(roles)}).parse(req.body)
 await transaction(pool,async db=>{
  await db.execute('INSERT INTO users(username,password_hash,role) VALUES (?,?,?)',[input.username,await bcrypt.hash(input.password,12),input.role])
  await audit(db,req.user.id,'create-user',input.username)
 })
 res.sendStatus(201)
})
admin.get('/audit',async(req,res)=>{
 if(req.user.role!=='administrator')throw issue(403,'Administrator role required.')
 const [items]=await pool.query('SELECT a.id,u.username,a.action,a.target,a.created_at FROM audit_logs a JOIN users u ON a.user_id=u.id ORDER BY a.id DESC LIMIT 100')
 res.json({items})
})
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:8*1024*1024,files:1,fields:0}})
admin.post('/media',rateLimit({windowMs:60e3,limit:10}),upload.single('file'),async(req,res)=>{
 if(req.user.role==='reviewer')throw issue(403,'Upload permission required.')
 if(!req.file)throw issue(400,'Attachment required.')
 const file=req.file.buffer
 const detected=await fileTypeFromBuffer(file)
 const imageTypes=['image/jpeg','image/png','image/webp']
 const isImage=imageTypes.includes(detected?.mime)
 if(!isImage&&detected?.mime!=='application/pdf')throw issue(400,'Upload a JPEG, PNG, WebP or PDF.')
 let data=file
 if(isImage){
  try{data=await sharp(file,{limitInputPixels:25e6}).rotate().resize({width:2200,height:2200,fit:'inside',withoutEnlargement:true}).webp().toBuffer()}
  catch{throw issue(400,'Invalid or oversized image.')}
 }
 const id=randomUUID(),extension=isImage?'webp':'pdf'
 const filename=path.join(mediaDir,id+'.'+extension)
 await mkdir(mediaDir,{recursive:true,mode:0o750})
 await writeFile(filename,data,{flag:'wx',mode:0o640})
 try{await transaction(pool,async db=>{await db.execute('INSERT INTO media(id,extension,created_by) VALUES (?,?,?)',[id,extension,req.user.id]);await audit(db,req.user.id,'upload',id)})}
 catch(error){await unlink(filename);throw error}
 res.status(201).json({id})
})
app.get('/media/:name',async(req,res)=>{
 const match=/^([a-f0-9-]{36})\.(pdf|webp)$/.exec(req.params.name)
 if(!match||!pool)throw issue(404,'Attachment not found.')
 const [rows]=await pool.execute("SELECT 1 FROM records r JOIN media m ON m.id IN (r.media_id,r.before_media_id,r.after_media_id) WHERE m.id=? AND m.extension=? AND r.status='published' AND r.kind<>'internal-evidence' AND (r.kind<>'settings' OR r.slug='branding') LIMIT 1",[match[1],match[2]])
 if(!rows.length)throw issue(404,'Attachment not found.')
 if(match[2]==='pdf'&&req.query.view!=='1')return res.download(path.join(mediaDir,req.params.name))
 res.sendFile(path.join(mediaDir,req.params.name))
})
app.use('/api',(_req,res)=>res.status(404).json({error:'Endpoint not found.'}))
app.use(express.static(dist,{setHeaders(res,file){if(file.includes(path.sep+'assets'+path.sep))res.set('Cache-Control','public,max-age=31536000,immutable')}}))
app.get('/{*path}',(_req,res)=>res.sendFile(path.join(dist,'index.html')))
app.use((error,_req,res,_next)=>{
 if(error instanceof z.ZodError)return res.status(400).json({error:'Invalid input.',fields:error.issues.map(({path,message})=>({path,message}))})
 if(error instanceof multer.MulterError)return res.status(400).json({error:'Invalid upload or file exceeds 8 MB.'})
 if(error.code==='ER_DUP_ENTRY')return res.status(409).json({error:'This identifier is already in use.'})
 if(error.code==='ER_NO_REFERENCED_ROW_2')return res.status(400).json({error:'Referenced record is invalid.'})
 if(!error.status||error.status>=500)console.error(error.code||error.message)
 res.status(error.status||500).json({error:error.status&&error.status<500?error.message:(!pool&&error.status===503?'Database is unconfigured.':'Server unavailable.')})
})
const port=Number(process.env.PORT||3000)
app.listen(port,process.env.BIND_HOST||'127.0.0.1',()=>console.log('Malshiras API listening on port '+port))
