import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { ISLANDS, getShipPosition, TEAMS } from '../data.js'

// Ship SVG component
function ShipIcon({ color, size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Hull */}
      <path d="M8 40 C8 40 12 52 32 52 C52 52 56 40 56 40 L8 40Z" fill={color} opacity="0.9"/>
      {/* Deck */}
      <rect x="16" y="36" width="32" height="6" rx="2" fill={color} opacity="0.7"/>
      {/* Mast */}
      <rect x="30" y="10" width="4" height="28" rx="1" fill="#8B6914"/>
      {/* Sail */}
      <path d="M34 12 C34 12 52 18 52 26 L34 28 Z" fill="white" opacity="0.95"/>
      <path d="M30 14 C30 14 16 18 14 24 L30 26 Z" fill="white" opacity="0.8"/>
      {/* Flag */}
      <path d="M32 8 L32 12 L42 10 Z" fill={color}/>
      {/* Jolly Roger on sail */}
      <circle cx="42" cy="20" r="3" fill={color} opacity="0.6"/>
    </svg>
  )
}

function GrandLineMap({ teams, currentTeamId }) {
  // Calculate ship positions
  const maxHours = 300
  const shipPositions = useMemo(() => {
    return teams.map(team => ({
      ...team,
      position: getShipPosition(team.totalHours, maxHours),
      progress: Math.min((team.totalHours / maxHours) * 100, 100),
    }))
  }, [teams])

  // Build the path through islands for the SVG
  const pathPoints = ISLANDS.map(island => `${island.x},${island.y}`)
  const pathD = useMemo(() => {
    if (ISLANDS.length < 2) return ''
    let d = `M ${ISLANDS[0].x} ${ISLANDS[0].y}`
    for (let i = 1; i < ISLANDS.length; i++) {
      const prev = ISLANDS[i - 1]
      const curr = ISLANDS[i]
      const cpx1 = prev.x + (curr.x - prev.x) * 0.5
      const cpy1 = prev.y
      const cpx2 = prev.x + (curr.x - prev.x) * 0.5
      const cpy2 = curr.y
      d += ` C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${curr.x} ${curr.y}`
    }
    return d
  }, [])

  return (
    <div className="glass-card p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2
          className="text-2xl md:text-3xl font-bold"
          style={{ fontFamily: 'var(--font-pirata)', color: 'var(--color-gold-500)' }}
        >
          🗺️ The Grand Line
        </h2>
        <div className="text-ocean-400 text-sm">
          Goal: {maxHours} hours
        </div>
      </div>

      {/* Map Container */}
      <div className="map-container w-full" style={{ aspectRatio: '3/1', minHeight: '280px' }}>
        <svg
          viewBox="0 0 100 80"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Ocean gradient background */}
          <defs>
            <linearGradient id="oceanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0a1628" />
              <stop offset="50%" stopColor="#0d1a2d" />
              <stop offset="100%" stopColor="#0e1f38" />
            </linearGradient>
            <radialGradient id="islandGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(245, 166, 35, 0.3)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Water wave lines */}
          {[...Array(8)].map((_, i) => (
            <motion.path
              key={`wave-${i}`}
              d={`M 0 ${10 + i * 9} Q ${10 + i * 3} ${7 + i * 9} 20 ${10 + i * 9} T 40 ${10 + i * 9} T 60 ${10 + i * 9} T 80 ${10 + i * 9} T 100 ${10 + i * 9}`}
              stroke="rgba(59, 130, 246, 0.07)"
              strokeWidth="0.3"
              fill="none"
              animate={{
                d: [
                  `M 0 ${10 + i * 9} Q ${10 + i * 3} ${7 + i * 9} 20 ${10 + i * 9} T 40 ${10 + i * 9} T 60 ${10 + i * 9} T 80 ${10 + i * 9} T 100 ${10 + i * 9}`,
                  `M 0 ${10 + i * 9} Q ${10 + i * 3} ${13 + i * 9} 20 ${10 + i * 9} T 40 ${10 + i * 9} T 60 ${10 + i * 9} T 80 ${10 + i * 9} T 100 ${10 + i * 9}`,
                  `M 0 ${10 + i * 9} Q ${10 + i * 3} ${7 + i * 9} 20 ${10 + i * 9} T 40 ${10 + i * 9} T 60 ${10 + i * 9} T 80 ${10 + i * 9} T 100 ${10 + i * 9}`,
                ]
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* Grand Line path (dashed) */}
          <path
            d={pathD}
            stroke="rgba(245, 166, 35, 0.15)"
            strokeWidth="0.8"
            strokeDasharray="2 1.5"
            fill="none"
          />
          {/* Glowing version of the path */}
          <path
            d={pathD}
            stroke="rgba(245, 166, 35, 0.06)"
            strokeWidth="3"
            fill="none"
            filter="url(#glow)"
          />

          {/* Islands */}
          {ISLANDS.map((island, i) => (
            <g key={island.name}>
              {/* Island glow */}
              <circle cx={island.x} cy={island.y} r="3" fill="url(#islandGlow)" />
              {/* Island dot */}
              <motion.circle
                cx={island.x}
                cy={island.y}
                r="1.2"
                fill={i === 0 ? '#22c55e' : i === ISLANDS.length - 1 ? '#f5a623' : '#5a7db0'}
                opacity={0.9}
                animate={{ r: [1.2, 1.5, 1.2] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
              />
              {/* Island name */}
              <text
                x={island.x}
                y={island.y + (island.y > 50 ? -3 : 4.5)}
                textAnchor="middle"
                fill="rgba(192, 212, 239, 0.6)"
                fontSize="2"
                fontFamily="var(--font-inter)"
              >
                {island.name}
              </text>
              {/* Hour marker */}
              <text
                x={island.x}
                y={island.y + (island.y > 50 ? -5.5 : 7)}
                textAnchor="middle"
                fill="rgba(245, 166, 35, 0.4)"
                fontSize="1.5"
                fontFamily="var(--font-inter)"
              >
                {island.hours}h
              </text>
            </g>
          ))}

          {/* Ships */}
          {shipPositions
            .sort((a, b) => a.totalHours - b.totalHours) // render leading ships on top
            .map((ship, index) => (
              <motion.g
                key={ship.id}
                initial={{ x: 5, y: 50, opacity: 0 }}
                animate={{
                  x: ship.position.x,
                  y: ship.position.y,
                  opacity: 1,
                }}
                transition={{
                  duration: 1.5,
                  ease: 'easeInOut',
                  delay: index * 0.1,
                }}
              >
                {/* Ship glow ring */}
                <motion.circle
                  cx="0"
                  cy="0"
                  r="2.5"
                  fill="none"
                  stroke={ship.color}
                  strokeWidth="0.3"
                  opacity={ship.id === currentTeamId ? 0.6 : 0.2}
                  animate={{
                    r: [2.5, 3.5, 2.5],
                    opacity: ship.id === currentTeamId ? [0.6, 0.2, 0.6] : [0.2, 0.1, 0.2],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />

                {/* Ship emoji */}
                <motion.text
                  x="0"
                  y="1"
                  textAnchor="middle"
                  fontSize={ship.id === currentTeamId ? '5' : '4'}
                  animate={{
                    y: [1, -0.5, 1],
                    rotate: [-2, 2, -2],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: index * 0.3,
                  }}
                  style={{ filter: `drop-shadow(0 0 1px ${ship.color})` }}
                >
                  ⛵
                </motion.text>

                {/* Ship name label */}
                <rect
                  x="-7"
                  y="-6"
                  width="14"
                  height="3"
                  rx="1"
                  fill={ship.color}
                  opacity="0.85"
                />
                <text
                  x="0"
                  y="-4"
                  textAnchor="middle"
                  fill="white"
                  fontSize="1.6"
                  fontWeight="bold"
                  fontFamily="var(--font-inter)"
                >
                  {ship.name.length > 12 ? ship.name.slice(0, 10) + '..' : ship.name}
                </text>

                {/* Hours label */}
                <text
                  x="0"
                  y="5.5"
                  textAnchor="middle"
                  fill={ship.color}
                  fontSize="1.8"
                  fontWeight="bold"
                  fontFamily="var(--font-inter)"
                >
                  {ship.totalHours.toFixed(1)}h
                </text>
              </motion.g>
            ))}

          {/* Start & End markers */}
          <text x="3" y="46" fill="#22c55e" fontSize="2.5" fontWeight="bold" fontFamily="var(--font-pirata)">
            START
          </text>
          <text x="92" y="46" fill="#f5a623" fontSize="2.5" fontWeight="bold" fontFamily="var(--font-pirata)">
            GOAL
          </text>
        </svg>
      </div>

      {/* Ship Progress Bars (below map) */}
      <div className="mt-6 space-y-3">
        {shipPositions
          .sort((a, b) => b.totalHours - a.totalHours)
          .map((ship, i) => (
            <motion.div
              key={ship.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
              className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${
                ship.id === currentTeamId ? 'bg-ocean-800/40' : ''
              }`}
            >
              <span className="text-lg w-8 text-center">{ship.emoji}</span>
              <span
                className="text-sm font-semibold w-28 truncate"
                style={{ color: ship.color }}
              >
                {ship.name}
              </span>
              <div className="flex-1 progress-track">
                <motion.div
                  className="progress-fill"
                  style={{ background: ship.gradient, width: `${ship.progress}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${ship.progress}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut', delay: 0.1 * i }}
                />
              </div>
              <span className="text-ocean-300 text-sm font-mono w-16 text-right">
                {ship.totalHours.toFixed(1)}h
              </span>
            </motion.div>
          ))}
      </div>
    </div>
  )
}

export default GrandLineMap
