import { useState } from 'react'
import { ArrowRight, HandHeart, UserRound, Mail, LockKeyhole, MapPin, Phone } from 'lucide-react'
import api, { getErrorMessage } from '../api'

export default function Register({ onSwitch }) {
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', location:'', role:'borrower' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const update = e => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = async e => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true)
    try { const res = await api.post('/register', form); setSuccess(res.data?.message || 'Account created. Please sign in.') }
    catch (err) { setError(getErrorMessage(err)) }
    finally { setLoading(false) }
  }
  return <div className="auth-layout">
    <section className="auth-visual"><div className="auth-brand"><span className="brand-mark"><HandHeart/></span> sharecircle<span>.</span></div>
      <div className="auth-visual-copy"><span className="overline">YOUR NEIGHBOURHOOD, CONNECTED</span><h1>Pass it on.<br/>Make a difference.</h1><p>From books to tools, the things we share can create meaningful connections and reduce waste.</p>
        <div className="visual-quote">“Alone we can do so little; together we can do so much.”</div>
      </div><div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/><div className="auth-bottom">COMMUNITY IS BETTER WHEN WE SHARE.</div>
    </section>
    <section className="auth-panel register-panel"><div className="auth-form-wrap"><div className="eyebrow">JOIN THE COMMUNITY</div><h2>Create your account</h2><p className="muted">A few details and you're in.</p>
      <form onSubmit={submit} className="form-stack">
        <label>Full name</label><div className="input-icon"><UserRound size={17}/><input name="name" placeholder="Your name" value={form.name} onChange={update} minLength="3" required/></div>
        <label>Email address</label><div className="input-icon"><Mail size={17}/><input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={update} required/></div>
        <div className="form-two"><div><label>Password</label><div className="input-icon"><LockKeyhole size={17}/><input type="password" name="password" placeholder="Min. 8 characters" value={form.password} onChange={update} minLength="8" required/></div></div><div><label>Phone number</label><div className="input-icon"><Phone size={17}/><input name="phone" placeholder="Phone number" value={form.phone} onChange={update} required/></div></div></div>
        <label>Your location</label><div className="input-icon"><MapPin size={17}/><input name="location" placeholder="Area, city" value={form.location} onChange={update} required/></div>
        <label>How would you like to participate?</label><div className="role-choice">
          <button type="button" className={form.role==='borrower'?'role-option selected':'role-option'} onClick={()=>setForm({...form,role:'borrower'})}><strong>Borrower</strong><span>Find and borrow items</span></button>
          <button type="button" className={form.role==='owner'?'role-option selected':'role-option'} onClick={()=>setForm({...form,role:'owner'})}><strong>Owner</strong><span>List items to share</span></button>
        </div>
        {error && <div className="form-error">{error}</div>}{success && <div className="form-success">{success}</div>}
        <button className="btn btn-primary btn-full" disabled={loading}>{loading?'Creating account...':'Create account'} <ArrowRight size={17}/></button>
      </form>
      <p className="auth-switch">Already a member? <button onClick={onSwitch}>Sign in</button></p>
    </div></section>
  </div>
}
