import { useEffect,useState } from 'react'
import { MapPin, Trash2, Package, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api,{getErrorMessage} from '../api'
export default function MyItems(){
 const [items,setItems]=useState([]);const [error,setError]=useState('');const [loading,setLoading]=useState(true);const navigate=useNavigate()
 const load=()=>{setLoading(true);api.get('/myitems').then(r=>setItems(r.data?.data||[])).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false))}
 useEffect(()=>{load()},[])
 const remove=async id=>{if(!window.confirm('Delete this item listing?'))return;try{await api.delete(`/deleteitem/${id}`);load()}catch(e){setError(getErrorMessage(e))}}
 return <div className="page-content"><div className="page-intro"><div><div className="eyebrow">YOUR SHARED COLLECTION</div><h2>My listings</h2><p>Manage the items you have made available to your community.</p></div><button className="btn btn-primary" onClick={()=>navigate('/add-item')}><Plus size={17}/> Add item</button></div>
 {error&&<div className="form-error">{error}</div>}{loading?<div className="loading-line">Loading your listings...</div>:items.length===0?<div className="empty-state"><div className="empty-icon"><Package/></div><h3>No listings yet</h3><p>Share your first useful item with your neighbours.</p><button className="btn btn-primary" onClick={()=>navigate('/add-item')}>Add your first item</button></div>:
 <div className="item-grid">{items.map(item=><article className="item-card" key={item._id}><img src={item.image} alt={item.name}/><div className="item-card-body"><div className="card-topline"><span className="category-tag">{item.category}</span><span className={item.availability?'available-dot':'unavailable-dot'}>{item.availability?'Available':'Borrowed'}</span></div><h3>{item.name}</h3><p><MapPin size={14}/>{item.location}</p><button className="btn btn-danger btn-full" onClick={()=>remove(item._id)}><Trash2 size={15}/> Delete listing</button></div></article>)}</div>}</div>
}
