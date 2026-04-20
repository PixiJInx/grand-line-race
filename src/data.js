// Team/Ship data for the Grand Line Race
export const TEAMS = [
  {
    id: 'thousand-sunny',
    name: 'Thousand Sunny',
    captain: 'Straw Hat Crew',
    emoji: '☀️',
    color: '#F5A623',
    colorLight: 'rgba(245, 166, 35, 0.15)',
    gradient: 'linear-gradient(135deg, #F5A623 0%, #E8941E 100%)',
    description: 'The ship of dreams! Sail with the future Pirate King!',
    shipSvg: 'sunny',
  },
  {
    id: 'red-force',
    name: 'Red Force',
    captain: 'Red Hair Pirates',
    emoji: '🔴',
    color: '#DC2626',
    colorLight: 'rgba(220, 38, 38, 0.15)',
    gradient: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
    description: 'The emperor\'s flagship. Conquer the seas with style!',
    shipSvg: 'redforce',
  },
  {
    id: 'moby-dick',
    name: 'Moby Dick',
    captain: 'Whitebeard Pirates',
    emoji: '🐋',
    color: '#3B82F6',
    colorLight: 'rgba(59, 130, 246, 0.15)',
    gradient: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    description: 'The mightiest whale ship! Family is everything!',
    shipSvg: 'moby',
  },
  {
    id: 'polar-tang',
    name: 'Polar Tang',
    captain: 'Heart Pirates',
    emoji: '💛',
    color: '#F97316',
    colorLight: 'rgba(249, 115, 22, 0.15)',
    gradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    description: 'The submarine of the Surgeon of Death. Dive deep!',
    shipSvg: 'polar',
  },
  {
    id: 'victoria-punk',
    name: 'Victoria Punk',
    captain: 'Kid Pirates',
    emoji: '💜',
    color: '#8B5CF6',
    colorLight: 'rgba(139, 92, 246, 0.15)',
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
    description: 'The punk rebels! Crush all who stand in your way!',
    shipSvg: 'victoria',
  },
]

// Island milestones along the Grand Line
export const ISLANDS = [
  { name: 'Reverse Mountain', hours: 0, x: 5, y: 50 },
  { name: 'Whiskey Peak', hours: 10, x: 15, y: 35 },
  { name: 'Little Garden', hours: 25, x: 25, y: 60 },
  { name: 'Drum Island', hours: 40, x: 35, y: 25 },
  { name: 'Alabasta', hours: 60, x: 45, y: 55 },
  { name: 'Skypiea', hours: 80, x: 52, y: 20 },
  { name: 'Water 7', hours: 100, x: 60, y: 50 },
  { name: 'Thriller Bark', hours: 130, x: 68, y: 70 },
  { name: 'Sabaody', hours: 160, x: 75, y: 40 },
  { name: 'Fish-Man Island', hours: 200, x: 82, y: 60 },
  { name: 'Dressrosa', hours: 250, x: 88, y: 30 },
  { name: 'Laugh Tale', hours: 300, x: 95, y: 50 },
]

// Study topics
export const TOPICS = [
  '📐 Mathematics',
  '🔬 Physics',
  '🧪 Chemistry',
  '🧬 Biology',
  '💻 Computer Science',
  '📖 Literature',
  '🌍 History',
  '🗣️ Languages',
  '📊 Economics',
  '🎨 Art & Design',
  '⚖️ Law',
  '📝 General Study',
  '🧠 Problem Solving',
  '📚 Reading',
  '✍️ Writing',
]

// Generate a bounty value from hours
export function formatBounty(hours) {
  const bounty = Math.floor(hours * 10_000_000)
  if (bounty >= 1_000_000_000) return `${(bounty / 1_000_000_000).toFixed(1)}B`
  if (bounty >= 1_000_000) return `${(bounty / 1_000_000).toFixed(0)}M`
  if (bounty >= 1_000) return `${(bounty / 1_000).toFixed(0)}K`
  return bounty.toLocaleString()
}

// Generate unique ID
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

// Get or create user ID from localStorage
export function getUserId() {
  let id = localStorage.getItem('grandline-user-id')
  if (!id) {
    id = generateId()
    localStorage.setItem('grandline-user-id', id)
  }
  return id
}

// Get progress percentage for a team
export function getTeamProgress(totalHours, maxHours = 300) {
  return Math.min((totalHours / maxHours) * 100, 100)
}

// Interpolate position on the Grand Line path
export function getShipPosition(totalHours, maxHours = 300) {
  const progress = Math.min(totalHours / maxHours, 1)

  // Find which segment we're on
  for (let i = 0; i < ISLANDS.length - 1; i++) {
    const start = ISLANDS[i]
    const end = ISLANDS[i + 1]
    const startPct = start.hours / maxHours
    const endPct = end.hours / maxHours

    if (progress >= startPct && progress <= endPct) {
      const segmentProgress = (progress - startPct) / (endPct - startPct)
      return {
        x: start.x + (end.x - start.x) * segmentProgress,
        y: start.y + (end.y - start.y) * segmentProgress,
      }
    }
  }

  // Past all islands
  const last = ISLANDS[ISLANDS.length - 1]
  return { x: last.x, y: last.y }
}
