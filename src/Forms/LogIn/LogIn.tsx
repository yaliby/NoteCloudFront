import { useEffect, useState, FormEvent } from 'react'
import '../../FirstScreen/OpenScreen.css'
import './LogIn.css'

// @ts-ignore – asset import without types
import logo from '../../assets/logo.png'

import { useNavigate } from 'react-router-dom'


const AUTH_KEY = 'auth' // key for storage
const API_BASE: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE) ||
  '/api' // ← ברירת מחדל לפרוקסי של Vite

// ---- helpers: קריאה בטוחה והמרת שגיאות ל הודעה ידידותית ----
async function readBody(res: Response): Promise<any> {
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  const txt = await res.text()
  try { return txt ? JSON.parse(txt) : {} } catch { return { message: txt } }
}
function pickError(res: Response, data: any, fallback: string) {
  const serverMsg = data?.error || data?.message || null
  // errors יכול להגיע כמערך או אובייקט שדות
  let fieldMsg = ''
  if (data?.errors) {
    const arr = Array.isArray(data.errors)
      ? data.errors
      : Object.values(data.errors).flat()
    fieldMsg = (arr as any[]).filter(Boolean).join(' • ')
  }
  let msg = serverMsg || fieldMsg || fallback
  switch (res.status) {
    case 400:
    case 422: msg = serverMsg || fieldMsg || 'Some fields are invalid'; break
    case 401: msg = serverMsg || 'Wrong email or password'; break
    case 403: msg = serverMsg || 'You do not have permission'; break
    case 404: msg = serverMsg || 'User not found'; break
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

export default function LogIn() {
  useEffect(() => {
    const setVH = () =>
      document.documentElement.style.setProperty('--vh', `${window.innerHeight}px`)
    setVH()
    const onResize = () => setVH()
    const onMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth
      const y = e.clientY / window.innerHeight
      document.documentElement.style.setProperty('--mx', x.toFixed(4))
      document.documentElement.style.setProperty('--my', y.toFixed(4))
      document.documentElement.style.setProperty('--tiltX', ((y - 0.5) * -8).toFixed(3))
      document.documentElement.style.setProperty('--tiltY', ((x - 0.5) * 10).toFixed(3))
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('mousemove', onMove)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [show, setShow] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErr(null)
    if (!email || !password) { setErr('Please enter email and password'); return }
    setLoading(true)
    try {
      const emailNorm = email.trim().toLowerCase()
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailNorm, password }),
      })
      const data = await readBody(res)
      if (!res.ok) throw new Error(pickError(res, data, 'Login failed'))

      // --- שינוי יחיד: שמירת מבנה מנורמל ל-storage ---
      const normalized = normalizeAuth(data, emailNorm)
      const payload = JSON.stringify(normalized)

      if (remember) {
        localStorage.setItem(AUTH_KEY, payload)
        sessionStorage.removeItem(AUTH_KEY)
      } else {
        sessionStorage.setItem(AUTH_KEY, payload)
        localStorage.removeItem(AUTH_KEY)
      }

      nav('/HomePage')

      console.log('login →', { email: emailNorm, remember, data })
      // ניווט אחרי התחברות (אם תרצה):
      // window.location.hash = '#/'
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Login failed'
      setErr(msg)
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
          <div className="panel login-panel">
            <div className="brand-stack">
              <img className="logo-lg" src={logo} width={84} height={84} alt="NoteApp logo" />
              <p className="badge">Welcome back</p>
            </div>

            <h1 className="title">Log-in</h1>

            <form className="login-form" onSubmit={onSubmit} noValidate>
              <div className="field">
                <label className="label" htmlFor="email">Email</label>
                <input
                  id="email" className="input" type="email" placeholder="name@example.com"
                  autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}
                  required dir="ltr"
                />
              </div>

              <div className="field">
                <label className="label" htmlFor="password">Password</label>
                <div className="input-wrap">
                  <input
                    id="password" className="input" type={show ? 'text' : 'password'}
                    placeholder="••••••••" autoComplete="current-password"
                    value={password} onChange={e=>setPassword(e.target.value)}
                    required dir="ltr"
                  />
                  <button type="button" className="show" onClick={()=>setShow(s=>!s)}>
                    {show ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="row-help">
                  <label className="remember">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    Remember me
                  </label>
                  <a className="link" href="#">Forgot password?</a>
                </div>
              </div>

              {err && <p className="error">{err}</p>}

              <div className="cta">
                <button className="btn primary" type="submit" disabled={loading}>
                  {loading ? 'Logging in…' : 'Log-in'}
                </button>
                <button className="btn ghost" type="button" onClick={() => nav('/')}>
                  Back
                </button>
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
