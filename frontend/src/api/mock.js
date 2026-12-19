import { mockTopics } from '../data/mockTrainee.js'
import { mockWeek, mockRecommendations } from '../data/mockPlan.js'
import { mockTeam } from '../data/mockTeam.js'
import { mockUsers } from '../data/mockUsers.js'

const DELAY_MS = 600

// Dev helper: localStorage.setItem('mock', 'error' | 'empty') to test those states
function getMockMode() {
  try {
    return localStorage.getItem('mock')
  } catch {
    return null
  }
}

function simulate(data, empty) {
  const mode = getMockMode()
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (mode === 'error') reject(new Error('Mock failure'))
      else if (mode === 'empty') resolve(empty)
      else resolve(data)
    }, DELAY_MS)
  })
}

const mockStats = (() => {
  const solved = mockTopics.reduce((sum, t) => sum + t.solved, 0)
  const attempts = mockTopics.reduce((sum, t) => sum + t.attempted, 0)
  return { solved, attempts, successRate: attempts ? Math.round((solved / attempts) * 1000) / 10 : 0 }
})()

export const getTopics = () =>
  simulate(
    { stats: mockStats, topics: mockTopics },
    { stats: { solved: 0, attempts: 0, successRate: 0 }, topics: [] },
  )
export const getPlan = () =>
  simulate(
    { week: mockWeek, recommendations: mockRecommendations },
    { week: [], recommendations: [] },
  )
export const getTeam = () => simulate(mockTeam, [])
export const getUsers = () => simulate(mockUsers, [])
