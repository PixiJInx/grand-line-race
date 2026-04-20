import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TOPICS, getUserId } from '../data.js'
import { db, doc, addDoc, updateDoc, increment, collection } from '../firebase.js'

function CaptainsLog({ user, currentTeam }) {
  const [topic, setTopic] = useState('')
  const [hours, setHours] = useState('')
  const [minutes, setMinutes] = useState('')
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [recentLogs, setRecentLogs] = useState([])

  const totalMinutes = (parseInt(hours) || 0) * 60 + (parseInt(minutes) || 0)
  const totalHoursValue = totalMinutes / 60

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!topic || totalMinutes <= 0) return

    setIsSubmitting(true)

    const logEntry = {
      userId: getUserId(),
      teamId: user.teamId,
      pirateName: user.pirateName,
      topic,
      duration: totalMinutes,
      note: note.trim(),
      loggedAt: new Date(),
    }

    try {
      // Add study log
      await addDoc(collection(db, 'studyLogs'), logEntry)

      // Increment user hours
      const userRef = doc(db, 'users', getUserId())
      await updateDoc(userRef, {
        totalHours: increment(totalHoursValue),
      })

      // Increment team hours
      const teamRef = doc(db, 'teams', user.teamId)
      await updateDoc(teamRef, {
        totalHours: increment(totalHoursValue),
      })

      // Update local user
      user.totalHours = (user.totalHours || 0) + totalHoursValue
      localStorage.setItem('grandline-user', JSON.stringify(user))
    } catch (err) {
      console.error('Error logging study session:', err)
      // Still show success in demo/offline mode
    }

    // Add to recent logs display
    setRecentLogs(prev => [
      { ...logEntry, id: Date.now(), loggedAt: new Date() },
      ...prev.slice(0, 4),
    ])

    // Reset form
    setTopic('')
    setHours('')
    setMinutes('')
    setNote('')
    setIsSubmitting(false)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* ========== LOG FORM ========== */}
      <div className="lg:col-span-3">
        <div className="glass-card p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">📝</span>
            <div>
              <h2
                className="text-2xl font-bold"
                style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-500)' }}
              >
                Captain's Log
              </h2>
              <p className="text-ocean-400 text-sm">Log your study sessions to move your ship forward!</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Topic Selection */}
            <div>
              <label className="block text-ocean-300 text-sm font-medium mb-2">
                📚 What did you study?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TOPICS.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 border ${
                      topic === t
                        ? 'border-gold-500 bg-gold-500/15 text-gold-400'
                        : 'border-ocean-700 bg-ocean-800/40 text-ocean-300 hover:border-ocean-500 hover:bg-ocean-800'
                    }`}
                    id={`topic-${t.slice(2).trim().toLowerCase().replace(/[^a-z]/g, '-')}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-ocean-300 text-sm font-medium mb-2">
                ⏱️ How long did you study?
              </label>
              <div className="flex gap-3">
                <div className="flex-1">
                  <div className="relative">
                    <input
                      type="number"
                      className="pirate-input text-center pr-12"
                      placeholder="0"
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                      min="0"
                      max="24"
                      id="hours-input"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-ocean-500 text-sm">hrs</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="relative">
                    <input
                      type="number"
                      className="pirate-input text-center pr-14"
                      placeholder="0"
                      value={minutes}
                      onChange={(e) => setMinutes(e.target.value)}
                      min="0"
                      max="59"
                      id="minutes-input"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-ocean-500 text-sm">min</span>
                  </div>
                </div>
              </div>
              {totalMinutes > 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-ocean-400 text-xs mt-2 text-center"
                >
                  Total: <span className="text-gold-400 font-semibold">{totalHoursValue.toFixed(2)} hours</span> 
                  {' '}→ Your ship moves forward!
                </motion.p>
              )}
            </div>

            {/* Optional Note */}
            <div>
              <label className="block text-ocean-300 text-sm font-medium mb-2">
                💬 Notes (optional)
              </label>
              <input
                type="text"
                className="pirate-input"
                placeholder="What did you learn today?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={100}
                id="note-input"
              />
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              className="btn-gold w-full text-lg"
              disabled={!topic || totalMinutes <= 0 || isSubmitting}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              id="log-session-btn"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="inline-block"
                  >⚓</motion.span>
                  Logging...
                </span>
              ) : (
                `Log Session for ${currentTeam?.name || 'your crew'} ⛵`
              )}
            </motion.button>
          </form>

          {/* Success Message */}
          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.9 }}
                className="mt-4 p-4 rounded-xl text-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(34, 197, 94, 0.05) 100%)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                }}
              >
                <span className="text-3xl block mb-1">🎉</span>
                <p className="text-green-400 font-semibold">Session Logged!</p>
                <p className="text-green-400/60 text-sm">
                  +{totalHoursValue.toFixed(2)}h added to {currentTeam?.name}!
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ========== RECENT LOGS SIDEBAR ========== */}
      <div className="lg:col-span-2">
        <div className="glass-card p-6">
          <h3
            className="text-xl font-bold mb-4"
            style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-400)' }}
          >
            📜 Recent Entries
          </h3>

          {recentLogs.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3 opacity-30">📖</div>
              <p className="text-ocean-500 text-sm">No entries yet today.</p>
              <p className="text-ocean-600 text-xs mt-1">Log your first session to get started!</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {recentLogs.map((log, i) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ delay: 0.05 * i }}
                    className="p-3 rounded-xl bg-ocean-800/30 border border-ocean-700/30"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-white">{log.topic}</span>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-full"
                        style={{
                          background: currentTeam?.colorLight,
                          color: currentTeam?.color,
                        }}
                      >
                        +{(log.duration / 60).toFixed(1)}h
                      </span>
                    </div>
                    {log.note && (
                      <p className="text-ocean-400 text-xs italic">"{log.note}"</p>
                    )}
                    <p className="text-ocean-600 text-xs mt-1">
                      {new Date(log.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Motivational Quotes */}
          <div className="mt-6 p-4 rounded-xl bg-ocean-900/50 border border-ocean-800/50">
            <p className="text-ocean-300 text-xs italic text-center leading-relaxed">
              "When do you think people die? It's when they are forgotten."
            </p>
            <p className="text-ocean-500 text-xs text-center mt-1">— Dr. Hiluluk</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CaptainsLog
