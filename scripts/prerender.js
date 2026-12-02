import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pages,name,services,schemes} from '../src/content.js'
import QRCode from 'qrcode'
import {campaignPath,criteria} from '../src/campaign-data.js'

const source=await readFile('dist/index.html','utf8')
const origin=(process.env.PUBLIC_ORIGIN||'').replace(/\/$/,'')
if(origin&&new URL(origin).origin!==origin)throw Error('PUBLIC_ORIGIN must be an origin without a path')
const escape=value=>value.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const all=[...Object.values(pages),...criteria.map(r=>({id:campaignPath+'/'+r.slug,title:r.title,body:[r.id+' · सुधारित परिशिष्ट अ',r.id+' · Revised Annexure A']})),...services.map(x=>({...x,id:'citizen-services/'+x.slug})),...schemes.map(x=>({...x,id:'government-schemes/'+x.slug}))]
const url=(id,l)=>l?'/en'+(id?'/'+id:''):'/'+id
const urls=[]
for(const {id,title,body} of all){
 for(const l of [0,1]){
  const lang=l?'en':'mr', pathname=url(id,l)
  const heading=escape(id?title[l]+' | '+name[l]:name[l])
  const description=escape(id?(body?.[l]||name[l]):(l?'Citizen services, village information and Shri Bhuleshwar Temple in Malshiras, Purandar, Pune.':'माळशिरस, पुरंदर, पुणे — नागरिक सेवा, गावाची माहिती आणि श्री भुलेश्वर मंदिर.'))
  const metadata=`<meta property="og:type" content="website"><meta property="og:title" content="${heading}"><meta property="og:description" content="${description}"><meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="${escape(origin)}/photos/temple.webp">`
  const links=origin?`<link rel="canonical" href="${escape(origin+pathname)}"><link rel="alternate" hreflang="mr" href="${escape(origin+url(id,0))}"><link rel="alternate" hreflang="en" href="${escape(origin+url(id,1))}">`:''
  const preload=!id?'<link rel="preload" as="image" href="/photos/temple-small.webp" media="(max-width: 690px)"><link rel="preload" as="image" href="/photos/temple.webp" media="(min-width: 691px)">':''
  const html=source.replace('<html lang="mr">',`<html lang="${lang}">`).replace(/<title>.*?<\/title>/,`<title>${heading}</title>`).replace(/<meta name="description"[^>]+>/,`<meta name="description" content="${description}">`).replace('</head>',metadata+links+preload+'</head>')
  const directory='dist'+(pathname==='/'?'':pathname)
  await mkdir(directory,{recursive:true})
  await writeFile(directory+'/index.html',html)
  if(origin&&id!=='search')urls.push('<url><loc>'+escape(origin+pathname)+'</loc></url>')
 }
}
if(origin)await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('')+'</urlset>')

if(origin){
 await QRCode.toFile('dist/portal-qr.png',origin,{width:246,margin:2})
 await QRCode.toFile('dist/campaign-qr.png',origin+'/'+campaignPath,{width:246,margin:2})
}
