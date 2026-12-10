import { auth } from '../firebase'

const API_URL = (import.meta.env.VITE_API_URL || 'https://unihelp-backend-dg0o.onrender.com').replace(/\/$/, '')

async function authorizedRequest(path) {
  const user = auth.currentUser
  if (!user) throw new Error('Please sign in again.')
  const token = await user.getIdToken()
  const response = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || data.message || 'Unable to load UniHelp data.')
  return data
}

export async function fetchPartnerData() {
  const [dashboard, marketplace] = await Promise.all([
    authorizedRequest('/api/partners/dashboard').catch(() => ({ totalStudents: 0, locations: [] })),
    authorizedRequest(`/api/marketplace?limit=100&sellerId=${encodeURIComponent(auth.currentUser.uid)}`).catch(() => ({ items: [] })),
  ])

  return {
    totalStudents: dashboard.totalStudents || 0,
    locations: Array.isArray(dashboard.locations) ? dashboard.locations : [],
    marketplace: Array.isArray(marketplace.items) ? marketplace.items : [],
  }
}
