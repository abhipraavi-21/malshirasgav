import React,{useState} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'

export default function Calendar({records,l,selected,onSelect}){
 const lang=l?'en-IN':'mr-IN'
 const [view,setView]=useState(()=>{const now=new Date();return new Date(now.getFullYear(),now.getMonth(),1)})
 const year=view.getFullYear(),month=view.getMonth()
 const prefix=year+'-'+String(month+1).padStart(2,'0')+'-'
 const days=new Date(year,month+1,0).getDate()
 const eventDays=new Set(records.map(r=>r.date))
 const formatted=new Intl.DateTimeFormat(lang,{year:'numeric',month:'long'})
 const dayName=new Intl.DateTimeFormat(lang,{weekday:'short',timeZone:'UTC'})
 const fullDate=new Intl.DateTimeFormat(lang,{dateStyle:'long'})
 return <div className="calendar">
  <div className="calendar-head">
   <button type="button" aria-label={l?'Previous month':'मागील महिना'} onClick={()=>setView(new Date(year,month-1,1))}><ChevronLeft/></button>
   <strong aria-live="polite">{formatted.format(view)}</strong>
   <button type="button" aria-label={l?'Next month':'पुढील महिना'} onClick={()=>setView(new Date(year,month+1,1))}><ChevronRight/></button>
  </div>
  <div className="calendar-grid">
   {Array.from({length:7},(_,i)=><span key={'weekday-'+i}>{dayName.format(new Date(Date.UTC(2024,0,7+i)))}</span>)}
   {Array.from({length:view.getDay()},(_,i)=><span key={'blank-'+i}/>)}
   {Array.from({length:days},(_,i)=>{
    const key=prefix+String(i+1).padStart(2,'0')
    return <button type="button" key={key} disabled={!eventDays.has(key)} aria-pressed={selected===key} aria-label={fullDate.format(new Date(year,month,i+1))} onClick={()=>onSelect(selected===key?'':key)}>{i+1}</button>
   })}
  </div>
  <button type="button" className="button subtle calendar-reset" onClick={()=>onSelect('')}>{l?'Show all dates':'सर्व तारखा पहा'}</button>
 </div>
}
