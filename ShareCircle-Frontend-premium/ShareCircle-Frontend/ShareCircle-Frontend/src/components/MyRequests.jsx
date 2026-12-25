import { useEffect,useState } from 'react'
import { CalendarDays, MapPin, X, RotateCcw, Inbox } from 'lucide-react'
import api,{getErrorMessage} from '../api'
const date=v=>v?new Date(v).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'—'
export default function MyRequests(){
 const [rows,setRows]=useState([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [notice,setNotice]=useState('')
 const load=()=>{setLoading(true);api.get('/myrequests').then(r=>setRows(r.data?.data||[])).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false))}
 useEffect(()=>{load()},[])
 const action=async(id,type)=>{try{const r=type==='cancel'?await api.delete(`/cancelrequest/${id}`):await api.put(`/requestreturn/${id}`);setNotice(r.data?.message||'Request updated');load()}catch(e){setError(getErrorMessage(e))}}
 return <div className="page-content"><div className="page-intro"><div><div className="eyebrow">YOUR BORROWING ACTIVITY</div><h2>My borrowings</h2><p>Keep an eye on your requests, borrowing dates and returns.</p></div><div className="intro-icon"><RotateCcw/></div></div>
 {error&&<div className="form-error">{error}</div>}{notice&&<div className="form-success">{notice}</div>}
 {loading?<div className="loading-line">Loading your requests...</div>:rows.length===0?<div className="empty-state"><div className="empty-icon"><Inbox/></div><h3>No borrowing requests yet</h3><p>Explore available items and send a request when you find something useful.</p></div>:
 <div className="request-list">{rows.map(row=><article className="request-card" key={row._id}><div className="request-item-image"><img src={row.item?.image} alt={row.item?.name}/></div><div className="request-main"><div className="card-topline"><span className="category-tag">{row.item?.category||'Shared item'}</span><span className={`status-pill status-${(row.status||'').toLowerCase().replaceAll(' ','-')}`}>{row.status}</span></div><h3>{row.item?.name||'Item'}</h3><p className="request-person">Owner <strong>{row.owner?.name||'Community member'}</strong></p><div className="request-dates"><span><CalendarDays size={14}/> Borrow: {date(row.borrowDate)}</span><span><CalendarDays size={14}/> Return: {date(row.returnDate)}</span></div><p className="request-location"><MapPin size={14}/>{row.owner?.location||'Location not provided'} · {row.owner?.phone||''}</p>
 <div className="request-actions">{row.status==='Pending'&&<button className="btn btn-outline-danger" onClick={()=>action(row._id,'cancel')}><X size={16}/> Cancel request</button>}{['Approved','Borrowed'].includes(row.status)&&<button className="btn btn-primary" onClick={()=>action(row._id,'return')}><RotateCcw size={16}/> Request return</button>}{row.status==='Return Requested'&&<span className="muted small">Waiting for owner to confirm the return.</span>}</div></div></article>)}</div>}</div>
}
