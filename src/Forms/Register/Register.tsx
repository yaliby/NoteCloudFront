import { useEffect, useState, FormEvent } from 'react'
import '../../FirstScreen/OpenScreen.css'
import './Register.css'

// @ts-ignore – asset import without types
import logo from '../../assets/logo.png'

import { useNavigate } from 'react-router-dom'

const AUTH_KEY = 'auth'
const API_BASE: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE) || '/api'

// ---- helpers ----
async function readBody(res: Response): Promise<any> {
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  const txt = await res.text()
  try { return txt ? JSON.parse(txt) : {} } catch { return { message: txt } }
}
function pickError(res: Response, data: any, fallback: string) {
  const serverMsg = data?.error || data?.message || null
  let fieldMsg = ''
  if (data?.errors) {
    const arr = Array.isArray(data.errors) ? data.errors : Object.values(data.errors).flat()
    fieldMsg = (arr as any[]).filter(Boolean).join(' • ')
  }
  let msg = serverMsg || fieldMsg || fallback
  switch (res.status) {
    case 400:
    case 422: msg = serverMsg || fieldMsg || 'Please check the highlighted fields'; break
    case 401:
    case 403: msg = serverMsg || 'Not authorized to register'; break
    case 404: msg = serverMsg || 'Endpoint not found'; break
    case 409: msg = serverMsg || 'Email already exists'; break
    case 429: msg = serverMsg || 'Too many attempts. Try again later'; break
    default:
      if (res.status >= 500) msg = serverMsg || 'Server error. Please try again'
  }
  return msg
}

// ---- NEW: נרמול תשובת השרת למבנה קבוע לשמירה ב-storage ----
function normalizeAuth(data: any, fallbackEmail?: string) {
  const user = {
    name:
      data?.user?.name ??
      data?.name ??
      data?.username ??
      data?.profile?.name ??
      '',
    email:
      data?.user?.email ??
      data?.email ??
      fallbackEmail ??
      '',
  }
  const token = data?.token ?? data?.access_token ?? data?.jwt ?? ''
  return { token, user, email: user.email }
}

export default function Register() {
  useEffect(() => {
    const setVH = () =>
      document.documentElement.style.setProperty('--vh', `${window.innerHeight}px`)
    setVH()
    const onResize = () => setVH()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [remember, setRemember] = useState(true)
  const [show, setShow] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  function validate(): string | null {
    if (!name.trim()) return 'Please enter your name'
    if (!email.includes('@')) return 'Invalid email address'
    if (password.length < 6) return 'Password must be at least 6 characters'
    if (password !== confirm) return 'Passwords do not match'
    return null
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErr(null); setOk(null)
    const v = validate()
    if (v) { setErr(v); return }
    setLoading(true)
    try {
      const emailNorm = email.trim().toLowerCase()

      // 1) רישום
      const res = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email: emailNorm, password }),
      })
      const body = await readBody(res)
      if (!res.ok) throw new Error(pickError(res, body, 'Registration failed'))

      // 2) התחברות אוטומטית (אם השרת לא מחזיר token ברישום)
      let payloadAny: any = body
      if (!payloadAny?.token) {
        const r2 = await fetch(`${API_BASE}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailNorm, password }),
        })
        const body2 = await readBody(r2)
        if (!r2.ok) throw new Error(pickError(r2, body2, 'Auto login failed'))
        payloadAny = body2
      }

      // 3) שמירה לפי “Remember me” (על בסיס מבנה מנורמל)
      const normalized = normalizeAuth(payloadAny, emailNorm)
      const raw = JSON.stringify(normalized)

      if (remember) { localStorage.setItem(AUTH_KEY, raw); sessionStorage.removeItem(AUTH_KEY) }
      else { sessionStorage.setItem(AUTH_KEY, raw); localStorage.removeItem(AUTH_KEY) }

      setOk('Account created ✔')

      nav('/HomePage')   

      console.log('register →', { email: emailNorm, remember, payload: normalized })
      // window.location.hash = '#/'
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="hero">
      <div className="bg layer gradient" aria-hidden />
      <div className="bg layer blobs" aria-hidden />
      <div className="bg layer grain" aria-hidden />

      <header className="topbar">
        <div className="container row-between">
          <div className="brand-row">
            <img className="logo-sm" src={logo} width={28} height={28} alt="NoteApp logo" />
            <span className="brand-name">NoteApp</span>
          </div>
        </div>
      </header>

      <main className="stage">
        <section className="container">
          {/* שומרים אותו card: panel + login-panel */}
          <div className="panel login-panel">
            <div className="brand-stack">
              <img className="logo-lg" src={logo} width={84} height={84} alt="NoteApp logo" />
              <p className="badge">Create your account</p>
            </div>

            <h1 className="title">Register</h1>

            <form className="register-form" onSubmit={onSubmit} noValidate>
              <div className="field">
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" className="input" type="text" placeholder="John Doe"
                       value={name} onChange={e=>setName(e.target.value)} required />
              </div>

              <div className="field">
                <label className="label" htmlFor="email">Email</label>
                <input id="email" className="input" type="email" placeholder="name@example.com"
                       value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required dir="ltr" />
              </div>

              <div className="field">
                <label className="label" htmlFor="password">Password</label>
                <div className="input-wrap">
                  <input id="password" className="input" type={show ? 'text' : 'password'}
                         placeholder="••••••••" value={password}
                         onChange={e=>setPassword(e.target.value)} autoComplete="new-password" required dir="ltr" />
                  <button type="button" className="show" onClick={()=>setShow(s=>!s)}>{show ? 'Hide' : 'Show'}</button>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="confirm">Confirm password</label>
                <input id="confirm" className="input" type={show ? 'text' : 'password'}
                       placeholder="••••••••" value={confirm}
                       onChange={e=>setConfirm(e.target.value)} autoComplete="new-password" required dir="ltr" />
              </div>

              <div className="row-help">
                <label className="remember">
                  <input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} />
                  Remember me
                </label>
                <a className="link" href="#/login">Have an account? Sign in</a>
              </div>

              {err && <p className="error">{err}</p>}
              {ok && <p className="ok">{ok}</p>}

              <div className="cta">
                <button className="btn primary" type="submit" disabled={loading}>
                  {loading ? 'Creating…' : 'Create account'}
                </button>
                <a className="btn ghost" href="" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>Back</a>
              </div>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container center">© {new Date().getFullYear()} NoteApp • Electron + Vite</div>
      </footer>
    </div>
  )
}
