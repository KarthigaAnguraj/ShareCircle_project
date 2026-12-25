import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, Compass, HandHeart, MapPin, Package, Sparkles, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Dashboard({ user }) {
  const navigate = useNavigate()
  const [items,setItems] = useState([])
  const [loading,setLoading] = useState(true)
  useEffect(()=>{ api.get('/items').then(r=>setItems(Array.isArray(r.data?.data)?r.data.data:[])).catch(()=>{}).finally(()=>setLoading(false)) },[])
  const firstName = user?.name?.split(' ')[0] || 'there'
  return <div className="page-content">
    <section className="welcome-banner"><div className="welcome-copy"><div className="eyebrow light">YOUR COMMUNITY STARTS HERE</div><h2>Hello, {firstName} <span>✳</span></h2><p>{user?.role==='owner'?'Your things can make someone’s day. Add an item and let your community benefit.':'Find what you need nearby, borrow thoughtfully and return with care.'}</p><button className="btn btn-light" onClick={()=>navigate(user?.role==='owner'?'/add-item':'/explore')}>{user?.role==='owner'?'Share an item':'Explore items'} <ArrowRight size={16}/></button></div><div className="welcome-illustration"><div className="illustration-circle"><HandHeart size={72}/></div><span className="float-tag tag-a">Share</span><span className="float-tag tag-b">Care</span><span className="float-tag tag-c">Repeat</span></div></section>
    <div className="section-heading"><div><div className="eyebrow">A BETTER WAY TO GET THINGS DONE</div><h2>Your sharing space</h2></div></div>
    <div className="feature-grid">
      <button className="feature-card" onClick={()=>navigate('/explore')}><span className="feature-icon mint"><Compass/></span><strong>Explore items</strong><p>Discover useful things shared by people around you.</p><span className="feature-link">Browse community <ArrowRight size={15}/></span></button>
      {user?.role==='owner' ? <button className="feature-card" onClick={()=>navigate('/add-item')}><span className="feature-icon peach"><Package/></span><strong>List something</strong><p>Give your unused items a new purpose in someone else's hands.</p><span className="feature-link">Add a listing <ArrowRight size={15}/></span></button>
      : <button className="feature-card" onClick={()=>navigate('/my-requests')}><span className="feature-icon lavender"><HandHeart/></span><strong>My borrowings</strong><p>Keep track of your requests and return dates in one place.</p><span className="feature-link">View requests <ArrowRight size={15}/></span></button>}
      <button className="feature-card" onClick={()=>navigate('/history')}><span className="feature-icon yellow"><Users/></span><strong>Sharing history</strong><p>See the completed exchanges that keep your circle moving.</p><span className="feature-link">View history <ArrowRight size={15}/></span></button>
    </div>
    <div className="section-heading section-heading-row"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>Recently available</h2></div><button className="text-button" onClick={()=>navigate('/explore')}>View all <ArrowRight size={15}/></button></div>
    {loading?<div className="loading-line">Finding items in your circle...</div>:items.length===0?<div className="empty-state"><div className="empty-icon"><Package/></div><h3>Your community is getting started</h3><p>New shared items will appear here when members add them.</p><button className="btn btn-outline" onClick={()=>navigate('/explore')}>Explore items</button></div>:
      <div className="item-grid">{items.slice(0,3).map(item=><article className="item-card" key={item._id}><img src={item.image} alt={item.name} onError={e=>{e.currentTarget.src='https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=800'}}/><div className="item-card-body"><span className="category-tag">{item.category}</span><h3>{item.name}</h3><p><MapPin size={14}/> {item.location}</p><button className="text-button" onClick={()=>navigate('/explore')}>View details <ArrowRight size={14}/></button></div></article>)}</div>}
    <div className="kindness-strip"><Sparkles size={20}/><span><strong>Share a little. Change a lot.</strong> Every borrowed item is one less thing someone needs to buy.</span></div>
  </div>
}
