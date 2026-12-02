import React from 'react'
import {ResponsiveContainer,BarChart,Bar,XAxis,YAxis,Tooltip,CartesianGrid} from 'recharts'
export default function StatsChart({l}){
 const data=[{group:l?'Male':'पुरुष',population:1820},{group:l?'Female':'महिला',population:1751}]
 return <figure><h2>{l?'Population by sex':'स्त्री आणि पुरुष लोकसंख्या'}</h2><div style={{height:235}}><ResponsiveContainer><BarChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="group"/><YAxis/><Tooltip/><Bar name={l?'Population':'लोकसंख्या'} dataKey="population" fill="#236451" isAnimationActive={false}/></BarChart></ResponsiveContainer></div><figcaption>{data.map(r=>r.group+' '+r.population.toLocaleString()).join(' · ')}</figcaption></figure>
}
