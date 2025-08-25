import { useEffect, useMemo, useRef, useState } from 'react'
import '../FirstScreen/OpenScreen.css'   // רקע דינמי + משתני --mx/--my/--tiltX/--tiltY
import './HomePage.css'
// @ts-ignore
import logo from '../assets/logo.png'

type AuthPayload = {
  token?: string
  user?: { name?: string; email?: string }
  email?: string
}

function readAuth(): AuthPayload | null {
  const raw = localStorage.getItem('auth') || sessionStorage.getItem('auth')
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}

export default function HomePage() {
  const auth = useMemo(() => readAuth(), [])
  // ✨ מאיפה להביא את השם המוצג
  const name = useMemo(() => {
    const n = auth?.user?.name?.trim()
    if (n) return n
    const e = auth?.user?.email || auth?.email
    return (typeof e === 'string' && e.includes('@')) ? e.split('@')[0] : 'Welcome'
  }, [auth])

  // סטייטים לאנימציה
  const [panelOpen, setPanelOpen] = useState(false)      // פתיחת הפאנל (ריבוע → מלא)
  const [panelNameVisible, setPanelNameVisible] = useState(false) // פייד־אין של שם בפאנל
  const [showIntro, setShowIntro] = useState(true)       // הטקסט במרכז המסך

  // רפרנס ל"טקסט מרכז"
  const introRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // ⏱ תיזמונים — אם תשנה כאן, עדכן גם את המשתנים ב-CSS שמתייחסים אליהם בהערות
    const OPEN_DELAY_MS      = 550   // המתנה לפני פתיחת הפאנל
    const OPEN_DURATION_MS   = 750   // משך פתיחת הפאנל (צריך להתאים לאנימציה ב-CSS)
    const INTRO_IN_MS        = 450   // משך כניסת ה"Welcome"
    const INTRO_HOLD_MS      = 250   // כמה זמן ה"Welcome" נשאר על המסך לפני היציאה
    const INTRO_OUT_MS       = 420   // משך יציאת ה"Welcome" (פייד־אאוט למטה)

    // 1) פותחים את הפאנל (ריבוע קטן → מלא)
    const t1 = setTimeout(() => setPanelOpen(true), OPEN_DELAY_MS)

    // 2) אחרי פתיחת הפאנל והצגת ה־Welcome, מתחילים "יציאה" ומראים את השם בפאנל
    const t2 = setTimeout(() => {
      introRef.current?.classList.add('out')   // מפעיל את אנימציית היציאה למטה
      setPanelNameVisible(true)                // במקביל—שם הפאנל עולה בפייד־אין קל
    }, OPEN_DELAY_MS + OPEN_DURATION_MS + INTRO_IN_MS + INTRO_HOLD_MS)

    // 3) בסיום היציאה — מסתירים את ה־Welcome
    const t3 = setTimeout(() => setShowIntro(false),
      OPEN_DELAY_MS + OPEN_DURATION_MS + INTRO_IN_MS + INTRO_HOLD_MS + INTRO_OUT_MS
    )

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  return (
    <div className="hero">
      {/* שכבות הרקע הדינמיות */}
      <div className="bg layer gradient" aria-hidden />
      <div className="bg layer blobs" aria-hidden />
      <div className="bg layer grain" aria-hidden />

      {/* טופ־בר נקי – לא מציגים שם כאן */}
      <header className="topbar">
        <div className="container row-between">
          <div className="brand-row">
            <img className="logo-sm" src={logo} width={28} height={28} alt="NoteApp logo" />
            <span className="brand-name">NoteApp</span>
          </div>
          <div />
        </div>
      </header>

      {/* Welcome במרכז: פייד־אין מלמטה → המתנה קצרה → פייד־אאוט למטה */}
      {showIntro && (
        <div ref={introRef} className="intro-name">
          Welcome, {name}
        </div>
      )}

      <main className="stage">
        {/* ⚠ הקונטיינר פה נדרס ב-CSS של HomePage בלבד */}
        <section className="container">
          <div className={`panel home-panel ${panelOpen ? 'open' : ''}`}>
            <div className="panel-header">
              {/* יעד סופי: פייד־אין מהתחתית אל הפינה השמאלית־עליונה */}
              <span className={`panel-user-name ${panelNameVisible ? 'show' : ''}`}>
                {name}
              </span>
            </div>

            <div className="panel-body">
              {/* פה יבואו תכני הבית שלך */}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
