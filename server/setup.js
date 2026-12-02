import {readFile,readdir} from 'node:fs/promises'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'
import {username,password,roles} from './shared.js'
const url=process.env.DATABASE_URL
if (!url) throw Error('Set DATABASE_URL before running setup.')
const db=await mysql.createConnection({uri:url,multipleStatements:process.argv[2]!=='admin'})
try {
 if(process.argv[2]==='admin'){
  const chunks=[]
  for await(const chunk of process.stdin)chunks.push(chunk)
  const pass=password.parse(Buffer.concat(chunks).toString().replace(/\r?\n$/,''))
  const user=username.parse(process.argv[3])
  const role=process.argv[4]||'administrator'
  if(!roles.includes(role))throw Error('Unknown role')
  await db.execute('INSERT INTO users(username,password_hash,role) VALUES (?,?,?)',[user,await bcrypt.hash(pass,12),role])
  console.log('Created '+role+' '+user)
 } else {
  await db.query('CREATE TABLE IF NOT EXISTS migrations (name VARCHAR(120) PRIMARY KEY, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)')
  const folder=new URL('./migrations/',import.meta.url)
  for(const file of (await readdir(folder)).filter(f=>f.endsWith('.sql')).sort()){
   const [rows]=await db.execute('SELECT name FROM migrations WHERE name=?',[file])
   if(rows.length)continue
   await db.query(await readFile(new URL(file,folder),'utf8'))
   await db.execute('INSERT INTO migrations(name) VALUES (?)',[file])
   console.log('Applied '+file)
  }
 }
} finally {await db.end()}
