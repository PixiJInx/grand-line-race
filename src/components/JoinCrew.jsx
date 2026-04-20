import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TEAMS, getUserId } from '../data.js'
import { db, doc, setDoc, updateDoc, increment, getDoc, collection } from '../firebase.js'

function JoinCrew({ onJoin }) {
  const [pirateName, setPirateName] = useState('')
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [step, setStep] = useState(1) // 1 = name, 2 = ship
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleNameSubmit = (e) => {
    e.preventDefault()
    if (pirateName.trim().length < 2) {
      setError('Your pirate name must be at least 2 characters!')
      return
    }
    setError('')
    setStep(2)
  }

  const handleJoin = async () => {
    if (!selectedTeam || !pirateName.trim()) return
    setIsSubmitting(true)

    try {
      const userId = getUserId()
      const team = TEAMS.find(t => t.id === selectedTeam)

      // Save user to Firestore
      await setDoc(doc(db, 'users', userId), {
        pirateName: pirateName.trim(),
        odocId: userId,
        teamId: selectedTeam,
        totalHours: 0,
        joinedAt: new Date(),
        avatarSeed: pirateName.trim().toLowerCase(),
      })

      // Check if team doc exists, create or update
      const teamRef = doc(db, 'teams', selectedTeam)
      const teamSnap = await getDoc(teamRef)

      if (teamSnap.exists()) {
        await updateDoc(teamRef, {
          memberCount: increment(1),
        })
      } else {
        await setDoc(teamRef, {
          name: team.name,
          emoji: team.emoji,
          color: team.color,
          totalHours: 0,
          memberCount: 1,
          createdAt: new Date(),
        })
      }

      onJoin({
        pirateName: pirateName.trim(),
        teamId: selectedTeam,
        totalHours: 0,
      })
    } catch (err) {
      console.error('Error joining crew:', err)
      // Still allow joining in offline/demo mode
      onJoin({
        pirateName: pirateName.trim(),
        teamId: selectedTeam,
        totalHours: 0,
      })
    }

    setIsSubmitting(false)
  }

  return (
    <div className="ocean-bg min-h-screen flex items-center justify-center p-4">
      {/* Floating background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-10"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.5,
            }}
          >
            {['⚓', '🧭', '⛵', '🌊', '💀', '🗺️'][i]}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-5xl"
      >
        {/* Header */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h1
            className="text-6xl md:text-7xl font-bold mb-3"
            style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-500)' }}
          >
            Grand Line Race
          </h1>
          <p className="text-ocean-300 text-lg md:text-xl">
            Join a crew. Study hard. Conquer the seas.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            /* ========== STEP 1: PIRATE NAME ========== */
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.4 }}
              className="glass-card p-8 md:p-12 max-w-lg mx-auto"
            >
              <div className="text-center mb-8">
                <div className="text-5xl mb-4">🏴‍☠️</div>
                <h2
                  className="text-2xl md:text-3xl font-bold mb-2"
                  style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-400)' }}
                >
                  Choose Your Pirate Name
                </h2>
                <p className="text-ocean-300 text-sm">
                  Every legend needs a name. What will the world know you by?
                </p>
              </div>

              <form onSubmit={handleNameSubmit}>
                <div className="mb-6">
                  <input
                    type="text"
                    className="pirate-input text-center text-xl"
                    placeholder="Enter your pirate name..."
                    value={pirateName}
                    onChange={(e) => setPirateName(e.target.value)}
                    maxLength={24}
                    autoFocus
                    id="pirate-name-input"
                  />
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-crimson text-sm mt-2 text-center"
                    >
                      {error}
                    </motion.p>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn-gold w-full text-lg"
                  disabled={!pirateName.trim()}
                  id="continue-to-ships"
                >
                  Set Sail →
                </button>
              </form>
            </motion.div>
          ) : (
            /* ========== STEP 2: SHIP SELECTION ========== */
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-center mb-8">
                <motion.button
                  onClick={() => setStep(1)}
                  className="text-ocean-400 hover:text-ocean-200 text-sm mb-4 inline-flex items-center gap-1 transition-colors"
                  whileHover={{ x: -3 }}
                >
                  ← Back to name
                </motion.button>
                <h2
                  className="text-2xl md:text-3xl font-bold mb-1"
                  style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-400)' }}
                >
                  Welcome aboard, {pirateName}!
                </h2>
                <p className="text-ocean-300">Choose your ship wisely, nakama.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
                {TEAMS.map((team, index) => (
                  <motion.div
                    key={team.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index, duration: 0.4 }}
                    className={`ship-select-card glass-card p-6 cursor-pointer ${
                      selectedTeam === team.id ? 'selected' : ''
                    }`}
                    style={{
                      borderColor: selectedTeam === team.id ? team.color : undefined,
                      borderWidth: selectedTeam === team.id ? '2px' : undefined,
                      background: selectedTeam === team.id
                        ? `linear-gradient(135deg, ${team.colorLight} 0%, rgba(13, 19, 33, 0.8) 100%)`
                        : undefined,
                    }}
                    onClick={() => setSelectedTeam(team.id)}
                    id={`ship-${team.id}`}
                  >
                    <div className="text-center">
                      <motion.div
                        className="text-4xl mb-3"
                        animate={selectedTeam === team.id ? {
                          scale: [1, 1.2, 1],
                          rotate: [0, 10, -10, 0],
                        } : {}}
                        transition={{ duration: 0.6 }}
                      >
                        {team.emoji}
                      </motion.div>
                      <h3
                        className="text-lg font-bold mb-1"
                        style={{
                          fontFamily: 'var(--font-pirata)',
                          color: selectedTeam === team.id ? team.color : '#e2e8f0'
                        }}
                      >
                        {team.name}
                      </h3>
                      <p className="text-ocean-400 text-xs mb-2">{team.captain}</p>
                      <p className="text-ocean-300 text-xs leading-relaxed">{team.description}</p>

                      {selectedTeam === team.id && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="mt-3 text-sm font-bold"
                          style={{ color: team.color }}
                        >
                          ✓ Selected
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center">
                <motion.button
                  className="btn-gold text-lg px-12"
                  disabled={!selectedTeam || isSubmitting}
                  onClick={handleJoin}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  id="join-crew-btn"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="inline-block"
                      >
                        ⚓
                      </motion.span>
                      Boarding...
                    </span>
                  ) : (
                    'Join This Crew! 🏴‍☠️'
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

export default JoinCrew
