import { useState } from 'react'
import { ArrowRight, HandHeart, LockKeyhole, Mail } from 'lucide-react'
import api, { getErrorMessage } from '../api'

export default function Login({ onLogin, onSwitch }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const update = e => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    try { const res = await api.post('/login', form); onLogin(res.data) }
    catch (err) { setError(getErrorMessage(err)) }
    finally { setLoading(false) }
  }
  return <div className="auth-layout">
    <section className="auth-visual"><div className="auth-brand"><span className="brand-mark"><HandHeart/></span> sharecircle<span>.</span></div>
      <div className="auth-visual-copy"><span className="overline">A LITTLE SHARING GOES A LONG WAY</span><h1>What you have<br/>can help someone.</h1><p>Discover a kinder way to get things done. Share resources, meet your neighbours and make every item count.</p>
        <div className="visual-stats"><div><strong>01</strong><span>Share locally</span></div><div><strong>02</strong><span>Borrow easily</span></div><div><strong>03</strong><span>Give back</span></div></div>
      </div><div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/><div className="auth-bottom">COMMUNITY IS BETTER WHEN WE SHARE.</div>
    </section>
    <section className="auth-panel"><div className="auth-form-wrap"><div className="eyebrow">WELCOME BACK</div><h2>Sign in to your circle</h2><p className="muted">Your community is just a step away.</p>
      <form onSubmit={submit} className="form-stack">
        <label>Email address</label><div className="input-icon"><Mail size={17}/><input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={update} required/></div>
        <label>Password</label><div className="input-icon"><LockKeyhole size={17}/><input type="password" name="password" placeholder="Enter your password" value={form.password} onChange={update} required/></div>
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn-primary btn-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'} <ArrowRight size={17}/></button>
      </form>
      <p className="auth-switch">New to ShareCircle? <button onClick={onSwitch}>Create an account</button></p>
    </div><div className="auth-footnote">By continuing, you agree to be a thoughtful member of your community.</div></section>
  </div>
}
