import { motion } from 'framer-motion'

function WantedPoster({ pirateName, bounty, hours, team, rank }) {
  // Generate a deterministic avatar from the pirate name
  const avatarColors = ['#DC2626', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899']
  const colorIndex = pirateName.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % avatarColors.length
  const avatarBg = avatarColors[colorIndex]

  const initial = pirateName.charAt(0).toUpperCase()

  return (
    <motion.div
      className="wanted-poster p-5 text-center"
      whileHover={{
        rotate: [0, -1, 1, 0],
        scale: 1.03,
        transition: { duration: 0.3 },
      }}
    >
      {/* WANTED header */}
      <div
        className="text-3xl font-bold mb-1 tracking-widest"
        style={{
          fontFamily: 'var(--font-pirata)',
          color: '#5a1a00',
          textShadow: '1px 1px 0 rgba(139, 105, 20, 0.2)',
        }}
      >
        WANTED
      </div>

      <div
        className="text-xs mb-3 tracking-wide"
        style={{ color: '#8b6914' }}
      >
        DEAD OR ALIVE
      </div>

      {/* Avatar */}
      <div className="flex justify-center mb-3">
        <div
          className="w-20 h-20 rounded-lg flex items-center justify-center shadow-inner relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${avatarBg}33 0%, ${avatarBg}22 100%)`,
            border: `2px solid ${avatarBg}44`,
          }}
        >
          <span
            className="text-3xl font-bold"
            style={{ color: avatarBg, fontFamily: 'var(--font-pirata)' }}
          >
            {initial}
          </span>

          {/* Rank badge */}
          {rank <= 3 && (
            <div
              className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-lg"
              style={{
                background: rank === 1 ? '#F5A623' : rank === 2 ? '#94a3b8' : '#CD7F32',
                color: '#1a0a00',
              }}
            >
              {rank}
            </div>
          )}
        </div>
      </div>

      {/* Pirate Name */}
      <h3
        className="text-xl font-bold mb-1 truncate"
        style={{
          fontFamily: 'var(--font-pirata)',
          color: '#2d1500',
        }}
      >
        "{pirateName}"
      </h3>

      {/* Team */}
      {team && (
        <div
          className="text-xs mb-3 flex items-center justify-center gap-1"
          style={{ color: '#6b4423' }}
        >
          <span>{team.emoji}</span>
          <span>{team.name}</span>
        </div>
      )}

      {/* Bounty */}
      <div
        className="border-t-2 border-b-2 py-2 mt-2"
        style={{ borderColor: '#8b691444' }}
      >
        <div className="text-xs tracking-wider mb-0.5" style={{ color: '#8b6914' }}>
          BOUNTY
        </div>
        <div
          className="text-2xl font-bold"
          style={{
            fontFamily: 'var(--font-pirata)',
            color: '#5a1a00',
          }}
        >
          <motion.span
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            ₿ {bounty}
          </motion.span>
        </div>
        <div className="text-xs mt-1" style={{ color: '#8b6914aa' }}>
          ({hours?.toFixed(1) || 0} hours studied)
        </div>
      </div>

      {/* Footer decoration */}
      <div className="mt-2 flex justify-center gap-1">
        {['💀', '☠️', '🏴‍☠️', '☠️', '💀'].map((e, i) => (
          <span key={i} className="text-xs opacity-40">{e}</span>
        ))}
      </div>
    </motion.div>
  )
}

export default WantedPoster
