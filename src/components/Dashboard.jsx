import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import GrandLineMap from './GrandLineMap.jsx'
import CaptainsLog from './CaptainsLog.jsx'
import Leaderboard from './Leaderboard.jsx'
import { TEAMS } from '../data.js'
import { db, collection, onSnapshot, query, orderBy, limit } from '../firebase.js'

function Dashboard({ user, onLogout }) {
  const [teams, setTeams] = useState(() =>
    TEAMS.map(t => ({ ...t, totalHours: 0, memberCount: 0 }))
  )
  const [topUsers, setTopUsers] = useState([])
  const [activeTab, setActiveTab] = useState('map') // map, log, leaderboard
  const [showMobileNav, setShowMobileNav] = useState(false)

  const currentTeam = TEAMS.find(t => t.id === user.teamId)

  useEffect(() => {
    // Listen to team updates
    let unsubTeams
    let unsubUsers
    try {
      unsubTeams = onSnapshot(collection(db, 'teams'), (snapshot) => {
        const teamData = {}
        snapshot.forEach(doc => {
          teamData[doc.id] = doc.data()
        })

        setTeams(TEAMS.map(t => ({
          ...t,
          totalHours: teamData[t.id]?.totalHours || 0,
          memberCount: teamData[t.id]?.memberCount || 0,
        })))
      })

      // Listen to top users
      const usersQuery = query(
        collection(db, 'users'),
        orderBy('totalHours', 'desc'),
        limit(12)
      )
      unsubUsers = onSnapshot(usersQuery, (snapshot) => {
        const users = []
        snapshot.forEach(doc => {
          users.push({ id: doc.id, ...doc.data() })
        })
        setTopUsers(users)
      })
    } catch (err) {
      console.error('Firestore listener error:', err)
    }

    return () => {
      unsubTeams?.()
      unsubUsers?.()
    }
  }, [])

  const tabs = [
    { id: 'map', label: '🗺️ Grand Line', title: 'Map' },
    { id: 'log', label: '📝 Captain\'s Log', title: 'Log' },
    { id: 'leaderboard', label: '🏆 Rankings', title: 'Rankings' },
  ]

  return (
    <div className="ocean-bg min-h-screen">
      {/* ========== TOP NAV ========== */}
      <nav className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0"
        style={{ borderRadius: 0 }}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1
              className="text-xl md:text-2xl font-bold"
              style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-500)' }}
            >
              Grand Line Race
            </h1>
            {currentTeam && (
              <span
                className="hidden sm:inline-flex items-center gap-1 text-sm px-3 py-1 rounded-full"
                style={{
                  background: currentTeam.colorLight,
                  color: currentTeam.color,
                  border: `1px solid ${currentTeam.color}33`,
                }}
              >
                {currentTeam.emoji} {currentTeam.name}
              </span>
            )}
          </div>

          {/* Desktop Tabs */}
          <div className="hidden md:flex items-center gap-1 bg-ocean-900/50 rounded-xl p-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-ocean-700 text-white shadow-lg'
                    : 'text-ocean-400 hover:text-ocean-200 hover:bg-ocean-800/50'
                }`}
                id={`tab-${tab.id}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-ocean-300 text-sm">
              Ahoy, <span className="font-semibold text-gold-400">{user.pirateName}</span>!
            </span>
            <button
              onClick={onLogout}
              className="text-ocean-500 hover:text-crimson text-sm transition-colors"
              id="logout-btn"
            >
              🚪 Leave
            </button>
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="md:hidden flex border-t border-ocean-800">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-xs font-medium transition-all ${
                activeTab === tab.id
                  ? 'text-gold-400 border-b-2 border-gold-500 bg-ocean-900/30'
                  : 'text-ocean-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* ========== MAIN CONTENT ========== */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Quick Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Your Crew', value: currentTeam?.name || '—', icon: currentTeam?.emoji || '⛵' },
            { label: 'Your Hours', value: `${(user.totalHours || 0).toFixed(1)}h`, icon: '⏱️' },
            { label: 'Lead Ship', value: teams.sort((a,b) => b.totalHours - a.totalHours)[0]?.name || '—', icon: '🥇' },
            { label: 'Total Fleet Hours', value: `${teams.reduce((s, t) => s + t.totalHours, 0).toFixed(1)}h`, icon: '🌊' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="glass-card p-4 text-center"
            >
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-sm font-semibold text-white truncate">{stat.value}</div>
              <div className="text-xs text-ocean-400 mt-0.5">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'map' && (
            <GrandLineMap teams={teams} currentTeamId={user.teamId} />
          )}
          {activeTab === 'log' && (
            <CaptainsLog user={user} currentTeam={currentTeam} />
          )}
          {activeTab === 'leaderboard' && (
            <Leaderboard teams={teams} topUsers={topUsers} currentTeamId={user.teamId} />
          )}
        </motion.div>
      </main>
    </div>
  )
}

export default Dashboard
