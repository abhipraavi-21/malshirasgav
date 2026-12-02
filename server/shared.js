import mysql from 'mysql2/promise'
import {z} from 'zod'
import {recordFields} from '../src/record-fields.js'
export const kinds=['banners','pages','statistics','representatives','sarpanch-message','services','schemes','projects','meetings','resolutions','notices','events','finances','rti','facilities','education','healthcare','agriculture','tourism','gallery','documents','government-links','seo','settings']
export const statuses=['draft','review','approved','published','archived']
export const roles=['administrator','editor','reviewer']
export const username=z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,80}$/)
export const password=z.string().min(14).refine(v=>Buffer.byteLength(v)<=72)
const detailSchemas=Object.fromEntries(Object.entries(recordFields).map(([kind,fields])=>[
 kind,z.strictObject(Object.fromEntries(fields.map(([key,,type,bilingual])=>{
  const text=z.string().trim().max(2000)
  const value=bilingual?z.tuple([text,text]):type==='number'?z.number().min(0).max(key==='progress'?100:1e12):type==='date'?z.iso.date():text
  return [key,value.optional()]
 })))
]))
export const record=z.object({
 kind:z.enum(kinds),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),
 category:z.string().trim().max(80).default(''),status:z.enum(statuses),
 verification:z.enum(['provisional','proposed','verified']),source:z.string().trim().max(500),
 referenceYear:z.number().int().min(1800).max(2200).nullable().default(null),
 date:z.iso.date().nullable().default(null),
 url:z.string().max(500).refine(s=>/^\/(?!\/)[a-z0-9/-]+$/.test(s)||/^https:\/\/[^\s\\]+$/i.test(s)).nullable().default(null),
 mediaId:z.uuid().nullable().default(null),
 details:z.record(z.string(),z.unknown()).default({}),
 title:z.tuple([z.string().trim().min(1).max(200),z.string().trim().min(1).max(200)]),
 body:z.tuple([z.string().trim().min(1).max(12000),z.string().trim().min(1).max(12000)])
}).refine(r=>!['approved','published'].includes(r.status)||(r.verification==='verified'&&!!r.source),'Approval requires verification and a source.').refine(r=>(detailSchemas[r.kind]||z.strictObject({})).safeParse(r.details).success,'Record details are invalid.')
export function createPool(){
 return process.env.DATABASE_URL?mysql.createPool({uri:process.env.DATABASE_URL,connectionLimit:8,dateStrings:true}):null
}
export async function transaction(pool,fn){
 const conn=await pool.getConnection()
 try{await conn.beginTransaction();const result=await fn(conn);await conn.commit();return result}
 catch(error){await conn.rollback();throw error}
 finally{conn.release()}
}
export function canTransition(role,from,to){
 if(from===null)return to==='draft'
 if(role==='administrator')return from===to||({draft:['review','archived'],review:['draft','approved','archived'],approved:['review','published','archived'],published:['archived'],archived:['draft']}[from]||[]).includes(to)
 if(role==='editor')return from==='draft'&&['draft','review'].includes(to)
 return role==='reviewer'&&from==='review'&&['draft','approved'].includes(to)
}
