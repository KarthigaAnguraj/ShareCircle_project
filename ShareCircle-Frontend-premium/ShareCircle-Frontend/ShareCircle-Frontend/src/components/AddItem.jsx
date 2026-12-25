import { useState } from 'react'
import { ArrowLeft, ImagePlus, MapPin, PackagePlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api,{getErrorMessage} from '../api'

const categories=['Education','Tools','Electronics','Sports','Kitchen','Travel','Furniture']
export default function AddItem(){
 const navigate=useNavigate();const [form,setForm]=useState({name:'',category:'Education',description:'',image:'',location:''});const [error,setError]=useState('');const [success,setSuccess]=useState('');const [loading,setLoading]=useState(false)
 const update=e=>setForm({...form,[e.target.name]:e.target.value})
 const submit=async e=>{e.preventDefault();setError('');setSuccess('');setLoading(true);try{const r=await api.post('/additem',form);setSuccess(r.data?.message||'Item added successfully');setForm({name:'',category:'Education',description:'',image:'',location:''})}catch(e){setError(getErrorMessage(e))}finally{setLoading(false)}}
 return <div className="page-content narrow-page"><div className="page-intro"><div><div className="eyebrow">GIVE YOUR ITEM A NEW PURPOSE</div><h2>Add something to share</h2><p>Tell your neighbours what you can lend. Clear details help the right person find it.</p></div><div className="intro-icon"><PackagePlus/></div></div>
 <form className="surface-card form-stack" onSubmit={submit}><div className="form-section-title"><span className="step-number">01</span><div><strong>Item details</strong><p>What would you like to share?</p></div></div>
 <label>Item name</label><input className="plain-input" name="name" minLength="3" placeholder="e.g. Engineering mathematics textbook" value={form.name} onChange={update} required/>
 <label>Category</label><select className="plain-input" name="category" value={form.category} onChange={update}>{categories.map(c=><option key={c}>{c}</option>)}</select>
 <label>Description</label><textarea className="plain-input textarea" name="description" placeholder="Add condition, details and anything a borrower should know..." value={form.description} onChange={update} required/>
 <div className="form-section-title spaced"><span className="step-number">02</span><div><strong>Photo and location</strong><p>Help people recognise and find your item.</p></div></div>
 <label>Image URL</label><div className="input-icon"><ImagePlus size={17}/><input type="url" name="image" placeholder="https://example.com/item-photo.jpg" value={form.image} onChange={update} required/></div>
 {form.image&&<img className="image-preview" src={form.image} alt="Item preview" onError={e=>e.currentTarget.style.display='none'}/>}
 <label>Pickup location</label><div className="input-icon"><MapPin size={17}/><input name="location" placeholder="Area, city" value={form.location} onChange={update} required/></div>
 {error&&<div className="form-error">{error}</div>}{success&&<div className="form-success">{success}</div>}
 <div className="form-actions"><button type="button" className="btn btn-ghost" onClick={()=>navigate('/my-items')}><ArrowLeft size={16}/> My listings</button><button className="btn btn-primary" disabled={loading}>{loading?'Publishing...':'Publish item'} <PackagePlus size={16}/></button></div></form></div>
}
