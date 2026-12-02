import React from 'react'
import {Link} from 'react-router-dom'
import {Download,FileText} from 'lucide-react'

export default function DocumentTable({records,base,l}){
 if(!records.length)return null
 const columns=l?['Document','Category','Published','Financial year','File type','Actions']:['दस्तऐवज','वर्ग','प्रकाशन','आर्थिक वर्ष','फाइल प्रकार','कृती']
 const unknown=l?'Unavailable':'उपलब्ध नाही'
 return <div className="document-table-wrap"><table className="document-table" role="table">
 <caption>{l?'Published documents':'प्रकाशित दस्तऐवज'}</caption>
 <thead role="rowgroup"><tr role="row">{columns.map(label=><th key={label} scope="col" role="columnheader">{label}</th>)}</tr></thead>
 <tbody role="rowgroup">{records.map(r=>{
  const financialYear=r.details?.financialYear
  const format=r.media?.split('.').at(-1).toUpperCase()
  return <tr role="row" key={r.slug}>
   <th scope="row" role="rowheader"><Link to={(l?'/en/':'/')+base+'/'+r.slug}>{r.title[l]}</Link></th>
   <td role="cell" data-label={columns[1]}>{r.category||unknown}</td>
   <td role="cell" data-label={columns[2]}>{r.date?<time dateTime={r.date}>{r.date}</time>:unknown}</td>
   <td role="cell" data-label={columns[3]}>{(Array.isArray(financialYear)?financialYear[l]:financialYear)||unknown}</td>
   <td role="cell" data-label={columns[4]}>{format||(r.url?(l?'Link':'दुवा'):unknown)}</td>
   <td role="cell" data-label={columns[5]}><div className="document-actions">
    {r.media?.endsWith('.pdf')&&<a className="button subtle" href={r.media+'?view=1'}><FileText size={16}/>{l?'Preview PDF':'PDF पूर्वावलोकन'}</a>}
    {r.media&&<a className="button document" href={r.media} download><Download size={16}/>{l?'Download':'डाउनलोड'}</a>}
    {!r.media&&r.url&&<a className="button subtle" href={r.url.startsWith('/')?(l?'/en':'')+r.url:r.url}>{l?'Open source':'मूळ दुवा'}</a>}
    {!r.media&&!r.url&&<span>{unknown}</span>}
   </div></td>
  </tr>
 })}</tbody>
 </table></div>
}
