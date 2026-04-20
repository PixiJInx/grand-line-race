import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import JoinCrew from './components/JoinCrew.jsx'
import Dashboard from './components/Dashboard.jsx'
import { getUserId } from './data.js'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check localStorage for existing user
    const stored = localStorage.getItem('grandline-user')
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch (e) {
        localStorage.removeItem('grandline-user')
      }
    }
    setLoading(false)
  }, [])

  const handleJoin = (userData) => {
    const fullUser = { ...userData, odocId: getUserId() }
    localStorage.setItem('grandline-user', JSON.stringify(fullUser))
    setUser(fullUser)
  }

  const handleLogout = () => {
    localStorage.removeItem('grandline-user')
    setUser(null)
  }

  if (loading) {
    return (
      <div className="ocean-bg flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-wave inline-block">🏴‍☠️</div>
          <p className="text-ocean-300 text-lg font-medium">Setting sail...</p>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            user
              ? <Navigate to="/dashboard" replace />
              : <JoinCrew onJoin={handleJoin} />
          }
        />
        <Route
          path="/dashboard"
          element={
            user
              ? <Dashboard user={user} onLogout={handleLogout} />
              : <Navigate to="/" replace />
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
