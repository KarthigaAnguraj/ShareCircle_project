import { useEffect,useState } from 'react'
import { History, CalendarDays, MapPin } from 'lucide-react'
import api,{getErrorMessage} from '../api'
const date=v=>v?new Date(v).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'—'
export default function HistoryPage({user}){
 const [rows,setRows]=useState([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('')
 useEffect(()=>{api.get('/history').then(r=>setRows(r.data?.data||[])).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false))},[])
 return <div className="page-content"><div className="page-intro"><div><div className="eyebrow">GOOD THINGS COME FULL CIRCLE</div><h2>Borrowing history</h2><p>Your completed exchanges and the people who made them possible.</p></div><div className="intro-icon"><History/></div></div>
 {error&&<div className="form-error">{error}</div>}{loading?<div className="loading-line">Loading history...</div>:rows.length===0?<div className="empty-state"><div className="empty-icon"><History/></div><h3>Your story starts here</h3><p>Completed borrowings will be saved here for you to look back on.</p></div>:
 <div className="history-list">{rows.map(row=><article className="history-card" key={row._id}><div className="history-check">✓</div><div className="history-info"><strong>{row.item?.name||'Shared item'}</strong><span>{user?.role==='owner'?`Borrowed by ${row.borrower?.name||'a member'}`:`Borrowed from ${row.owner?.name||'a member'}`}</span><small><CalendarDays size={13}/> {date(row.borrowDate)} – {date(row.returnDate)}</small></div><span className="status-pill status-completed">Completed</span></article>)}</div>}</div>
}
