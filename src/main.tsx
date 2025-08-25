// main.tsx
import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { createHashRouter, RouterProvider } from 'react-router-dom'
import OpenScreen from './FirstScreen/OpenScreen'
import LogIn from './Forms/LogIn/LogIn'
import Register from './Forms/Register/Register'
import HomePage from './HomePage/HomePage'

const router = createHashRouter([
  { path: '/', element: <OpenScreen/> },
  { path: '/login', element: <LogIn/> },
  { path: '/register', element: <Register/> },
  { path: '/HomePage', element: <HomePage/> },
])

function GlobalFx() {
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
  return null
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GlobalFx />                 {/* מאזין אחד לכל האפליקציה */}
    <RouterProvider router={router} />
  </React.StrictMode>
)
