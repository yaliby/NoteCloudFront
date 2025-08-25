import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'


// @ts-ignore
import logo from '../assets/logo.png'

export default function App() {
  // גובה אמיתי + פרלקסה/תאורה עדינה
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

  return (
    <div className="hero">
      {/* רקע דינמי */}
      <div className="bg layer gradient" aria-hidden />
      <div className="bg layer blobs" aria-hidden />
      <div className="bg layer grain" aria-hidden />

      {/* עליון */}
      <header className="topbar">
        <div className="container row-between">
          <div className="brand-row">
            <img className="logo-sm" src={logo} width={28} height={28} alt="NoteApp logo" />
            <span className="brand-name">NoteApp</span>
          </div>
        </div>
      </header>

      {/* תוכן מרכזי */}
      <main className="stage">
        <section className="container">
          <div className="panel">
            <div className="brand-stack">
              <img className="logo-lg" src={logo} width={84} height={84} alt="NoteApp logo" />
              <p className="badge">Easy • Simple • Smart</p>
            </div>

            <h1 className="title">כל הרעיונות במקום נקי אחד</h1>

            <div className="cta">
              <Link className="btn ghost" to="Register">Register</Link>
              <Link className="btn primary" to="/login">Log-In</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container center">© {new Date().getFullYear()} NoteApp • Electron + Vite</div>
      </footer>
    </div>
  )
}
