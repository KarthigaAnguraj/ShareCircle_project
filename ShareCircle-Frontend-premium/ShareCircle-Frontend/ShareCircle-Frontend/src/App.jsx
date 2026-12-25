import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Bell, BookOpen, CheckCircle2, ChevronRight, CircleHelp,
  Compass, HandHeart, History, LayoutDashboard, LogOut, Menu, Package,
  Plus, Search, ShieldCheck, Sparkles, Users, X
} from 'lucide-react'
import api, { getErrorMessage } from './api'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import BrowseItems from './components/BrowseItems'
import AddItem from './components/AddItem'
import MyItems from './components/MyItems'
import Requests from './components/Requests'
import MyRequests from './components/MyRequests'
import HistoryPage from './components/HistoryPage'

const navFor = (role) => [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Explore items', path: '/explore', icon: Compass },
  ...(role === 'owner' ? [
    { label: 'Add an item', path: '/add-item', icon: Plus },
    { label: 'My listings', path: '/my-items', icon: Package },
    { label: 'Requests received', path: '/requests', icon: Bell },
    { label: 'Returns', path: '/returns', icon: CheckCircle2 }
  ] : [{ label: 'My borrowings', path: '/my-requests', icon: HandHeart }]),
  { label: 'Borrowing history', path: '/history', icon: History }
]

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login')
  return mode === 'login'
    ? <Login onLogin={onLogin} onSwitch={() => setMode('register')} />
    : <Register onSwitch={() => setMode('login')} />
}

function ProtectedApp({ token, user, onLogout }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const navItems = navFor(user?.role)
  const title = navItems.find(item => item.path === location.pathname)?.label || 'Your community space'

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand" onClick={() => navigate('/')} role="button" tabIndex={0} aria-label="ShareCircle home">
          <span className="brand-mark"><HandHeart size={23} /></span>
          <span className="brand-name">sharecircle<span>.</span><small>COMMUNITY SHARING</small></span>
          <button className="mobile-close" onClick={(e) => { e.stopPropagation(); setMobileOpen(false) }} aria-label="Close"><X size={19}/></button>
        </div>
        <div className="side-label">YOUR WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map(({ label, path, icon: Icon }) => (
            <button key={path} className={`nav-link ${location.pathname === path ? 'active' : ''}`}
              onClick={() => navigate(path)}>
              <Icon size={18} /><span>{label}</span>
              {location.pathname === path && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-promo">
          <div className="promo-icon"><Sparkles size={19}/></div>
          <strong>Good things<br/>go further together.</strong>
          <p>Share what you have. Borrow what you need. Build a stronger community.</p>
          <div className="promo-art">✳</div>
        </div>
        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'S'}</div>
            <div className="profile-copy"><strong>{user?.name || 'Member'}</strong><span>{user?.role || 'community member'}</span></div>
            <button className="icon-button" onClick={onLogout} title="Log out"><LogOut size={17}/></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu/></button>
          <div><div className="eyebrow">SHARE MORE. WASTE LESS.</div><h1>{title}</h1></div>
          <div className="topbar-right">
            <div className="member-pill"><ShieldCheck size={15}/> {user?.role === 'owner' ? 'Owner account' : 'Borrower account'}</div>
            <div className="top-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'S'}</div>
          </div>
        </header>
        {notice && <div className="notice notice-error"><CircleHelp size={17}/>{notice}<button onClick={() => setNotice('')}>×</button></div>}
        <Routes>
          <Route path="/" element={<Dashboard user={user}/>}/>
          <Route path="/explore" element={<BrowseItems user={user}/>}/>
          <Route path="/add-item" element={user?.role === 'owner' ? <AddItem/> : <Navigate to="/"/>}/>
          <Route path="/my-items" element={user?.role === 'owner' ? <MyItems/> : <Navigate to="/"/>}/>
          <Route path="/requests" element={user?.role === 'owner' ? <Requests mode="received"/> : <Navigate to="/"/>}/>
          <Route path="/returns" element={user?.role === 'owner' ? <Requests mode="returns"/> : <Navigate to="/"/>}/>
          <Route path="/my-requests" element={user?.role === 'borrower' ? <MyRequests/> : <Navigate to="/"/>}/>
          <Route path="/history" element={<HistoryPage user={user}/>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
        <footer className="footer">Made for neighbours, powered by sharing <span>♥</span></footer>
      </main>
    </div>
  )
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('sharecircle_token'))
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sharecircle_user') || 'null') } catch { return null }
  })
  const navigate = useNavigate()

  useEffect(() => {
    if (!token) return
    api.get('/profile').then(res => {
      const profile = res.data?.data
      if (profile) {
        const nextUser = { id: profile._id, name: profile.name, email: profile.email, role: profile.role, location: profile.location }
        setUser(nextUser)
        localStorage.setItem('sharecircle_user', JSON.stringify(nextUser))
      }
    }).catch(() => {
      localStorage.removeItem('sharecircle_token')
      localStorage.removeItem('sharecircle_user')
      setToken(null); setUser(null)
    })
  }, [token])

  const handleLogin = (data) => {
    localStorage.setItem('sharecircle_token', data.token)
    const nextUser = data.user
    setToken(data.token); setUser(nextUser)
    localStorage.setItem('sharecircle_user', JSON.stringify(nextUser))
    navigate('/')
  }
  const handleLogout = () => {
    localStorage.removeItem('sharecircle_token')
    localStorage.removeItem('sharecircle_user')
    setToken(null); setUser(null); navigate('/')
  }

  return token && user
    ? <ProtectedApp token={token} user={user} onLogout={handleLogout}/>
    : <AuthPage onLogin={handleLogin}/>
}
