import { auth } from '../firebase'
import { partnerApi } from './partnerApi'

export async function fetchPartnerData() {
  if (!auth.currentUser) throw new Error('Please sign in again.')
  const [dashboard, audience, marketplace] = await Promise.all([
    partnerApi('/api/partners/dashboard'),
    partnerApi('/api/partners/audience'),
    partnerApi(`/api/marketplace?limit=100&sellerId=${encodeURIComponent(auth.currentUser.uid)}`),
  ])

  return {
    metrics: dashboard.data || {},
    audience: Array.isArray(audience.audience) ? audience.audience : [],
    marketplace: Array.isArray(marketplace.items) ? marketplace.items : [],
  }
}
