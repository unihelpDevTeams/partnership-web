import { auth } from '../firebase'

const API_URL = (import.meta.env.VITE_API_URL || 'https://unihelp-backend-dg0o.onrender.com').replace(/\/$/, '')
const CLOUDINARY_CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dv7obvblo'
const CLOUDINARY_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'Unihelp'

export async function partnerApi(path, { method = 'GET', body, signal } = {}) {
  const user = auth.currentUser
  if (!user) throw new Error('Your session expired. Please sign in again.')
  const token = await user.getIdToken()
  const response = await fetch(`${API_URL}${path}`, {
    method,
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error || data.message || 'UniHelp could not complete this request.')
    error.status = response.status
    error.responseData = data
    throw error
  }
  return data
}

// Uploads go to Cloudinary, the same service the UniHelp app uses.
// Firebase Storage is not set up for this project, so it is not used here.
export async function uploadPartnerImage(kind, file) {
  const user = auth.currentUser
  if (!user) throw new Error('Sign in before uploading partner images.')
  if (!file?.type?.startsWith('image/')) throw new Error('Choose an image file.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Images must be 5 MB or smaller.')

  const form = new FormData()
  form.append('upload_preset', CLOUDINARY_PRESET)
  form.append('folder', `partner-media/${user.uid}`)
  form.append('file', file)

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, {
    method: 'POST',
    body: form,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message || 'The image could not be uploaded. Try again.')
  }
  return data.secure_url
}

export const getPartnerAccess = () => partnerApi('/api/partners/access')
export const getPartnerDashboard = () => partnerApi('/api/partners/dashboard')
export const getPartnerAudience = () => partnerApi('/api/partners/audience')
export const getPartnerPayments = () => partnerApi('/api/partners/payments')
export const getPartnerReferral = () => partnerApi('/api/partners/referral')
export const getPartnerAnalytics = ({ from, to } = {}) => {
  const params = new URLSearchParams()
  if (from) params.set('from', from)
  if (to) params.set('to', to)
  return partnerApi(`/api/partners/analytics${params.size ? `?${params}` : ''}`)
}
export const getPartnerAchievements = () => partnerApi('/api/partners/achievements')
export const getPartnerCampaigns = () => partnerApi('/api/partners/campaigns')
export const joinPartnerCampaign = (campaignId) => partnerApi(`/api/partners/campaigns/${encodeURIComponent(campaignId)}/join`, { method: 'POST', body: {} })
export const getPartnerMaterials = () => partnerApi('/api/partners/materials')
export const getPartnerNotifications = () => partnerApi('/api/partners/notifications')
export const markPartnerNotificationRead = (id) => partnerApi(`/api/partners/notifications/${encodeURIComponent(id)}/read`, { method: 'POST', body: {} })
export const getPartnerSupport = () => partnerApi('/api/partners/support')
export const createPartnerSupport = (body) => partnerApi('/api/partners/support', { method: 'POST', body })
export const getMyApplication = () => partnerApi('/api/partners/applications/mine')
export async function checkReferralCodeAvailability(referralCode) {
  const response = await fetch(`${API_URL}/api/partners/applications/check-referral-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ referralCode }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Unable to verify referral code availability.')
  return data
}
export const respondToInformationRequest = (response) => partnerApi('/api/partners/applications/mine/respond', { method: 'PATCH', body: { response } })
export const updatePartnerMedia = (body) => partnerApi('/api/partners/profile/media', { method: 'PATCH', body })

export const getAdminOverview = () => partnerApi('/api/partners/admin/overview')
export const getAdminApplications = (status = '') => partnerApi(`/api/partners/admin/applications${status ? `?status=${encodeURIComponent(status)}` : ''}`)
export const reviewPartnerApplication = (id, body) => partnerApi(`/api/partners/admin/applications/${encodeURIComponent(id)}`, { method: 'PATCH', body })
export const getAdminPartners = (status = '') => partnerApi(`/api/partners/admin/partners${status ? `?status=${encodeURIComponent(status)}` : ''}`)
export const updateAdminPartner = (id, body) => partnerApi(`/api/partners/admin/partners/${encodeURIComponent(id)}`, { method: 'PATCH', body })
export const getAdminCampaigns = () => partnerApi('/api/partners/admin/campaigns')
export const createAdminCampaign = (body) => partnerApi('/api/partners/admin/campaigns', { method: 'POST', body })
export const updateAdminCampaign = (id, body) => partnerApi(`/api/partners/admin/campaigns/${encodeURIComponent(id)}`, { method: 'PATCH', body })
export const reviewCampaignParticipant = (campaignId, partnerId, status) => partnerApi(`/api/partners/admin/campaigns/${encodeURIComponent(campaignId)}/partners/${encodeURIComponent(partnerId)}`, { method: 'PATCH', body: { status } })
export const createAdminMaterial = (body) => partnerApi('/api/partners/admin/materials', { method: 'POST', body })
export const createAdminAnnouncement = (body) => partnerApi('/api/partners/admin/announcements', { method: 'POST', body })
