import { motion } from 'framer-motion'
import { TEAMS, formatBounty } from '../data.js'
import WantedPoster from './WantedPoster.jsx'

function Leaderboard({ teams, topUsers, currentTeamId }) {
  const sortedTeams = [...teams].sort((a, b) => b.totalHours - a.totalHours)
  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣']

  return (
    <div className="space-y-6">
      {/* ========== SHIP RANKINGS ========== */}
      <div className="glass-card p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">🏆</span>
          <div>
            <h2
              className="text-2xl md:text-3xl font-bold"
              style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-500)' }}
            >
              Race Rankings
            </h2>
            <p className="text-ocean-400 text-sm">Which crew will reach Laugh Tale first?</p>
          </div>
        </div>

        <div className="space-y-4">
          {sortedTeams.map((team, i) => {
            const isCurrentTeam = team.id === currentTeamId
            const maxHours = Math.max(...sortedTeams.map(t => t.totalHours), 1)
            const barWidth = (team.totalHours / maxHours) * 100

            return (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
                className={`relative p-4 md:p-5 rounded-2xl transition-all ${
                  isCurrentTeam
                    ? 'bg-ocean-800/50 ring-1'
                    : 'bg-ocean-900/30'
                }`}
                style={{
                  ringColor: isCurrentTeam ? team.color + '44' : undefined,
                }}
              >
                {/* Rank badge */}
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 text-center">
                    <span className="text-2xl">{medals[i]}</span>
                    {i === 0 && team.totalHours > 0 && (
                      <motion.div
                        className="text-xs text-gold-400 font-bold mt-0.5"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        LEAD
                      </motion.div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{team.emoji}</span>
                        <h3
                          className="font-bold text-lg"
                          style={{
                            fontFamily: 'var(--font-pirata)',
                            color: team.color,
                          }}
                        >
                          {team.name}
                        </h3>
                        {isCurrentTeam && (
                          <span className="text-xs bg-gold-500/20 text-gold-400 px-2 py-0.5 rounded-full font-medium">
                            YOUR CREW
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-white font-mono">
                          {team.totalHours.toFixed(1)}h
                        </div>
                        <div className="text-xs text-ocean-500">
                          {team.memberCount || 0} crew
                        </div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="progress-track">
                      <motion.div
                        className="progress-fill"
                        style={{ background: team.gradient }}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(barWidth, 2)}%` }}
                        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.15 * i }}
                      />
                    </div>

                    {/* Per member average */}
                    {team.memberCount > 0 && (
                      <div className="text-xs text-ocean-500 mt-1">
                        Avg: {(team.totalHours / team.memberCount).toFixed(1)}h per member
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* ========== WANTED POSTERS (MVP Section) ========== */}
      <div className="glass-card p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">💀</span>
          <div>
            <h2
              className="text-2xl md:text-3xl font-bold"
              style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-500)' }}
            >
              Most Wanted
            </h2>
            <p className="text-ocean-400 text-sm">Top pirates with the highest bounties!</p>
          </div>
        </div>

        {topUsers.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3 opacity-30">🏴‍☠️</div>
            <p className="text-ocean-500">No bounties posted yet.</p>
            <p className="text-ocean-600 text-sm mt-1">Study to get your wanted poster!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {topUsers.slice(0, 6).map((pirate, i) => {
              const team = TEAMS.find(t => t.id === pirate.teamId)
              return (
                <motion.div
                  key={pirate.id}
                  initial={{ opacity: 0, y: 30, rotate: -2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{ delay: 0.1 * i, duration: 0.5 }}
                >
                  <WantedPoster
                    pirateName={pirate.pirateName}
                    bounty={formatBounty(pirate.totalHours)}
                    hours={pirate.totalHours}
                    team={team}
                    rank={i + 1}
                  />
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Leaderboard
