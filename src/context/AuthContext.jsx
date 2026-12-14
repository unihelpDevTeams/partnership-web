import { useEffect, useMemo, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../firebase'
import { AuthContext } from './contextStore'
import { uploadPartnerImage } from '../services/partnerApi'

const API_URL = (import.meta.env.VITE_API_URL || 'https://unihelp-backend-dg0o.onrender.com').replace(/\/$/, '')

async function partnerRequest(user, path, options = {}) {
  const token = await user.getIdToken()
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error || data.message || 'Partner service is unavailable.')
    error.status = response.status
    error.responseData = data
    throw error
  }
  return data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isPartner, setIsPartner] = useState(false)
  const [role, setRole] = useState(null)
  const [partnerProfile, setPartnerProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => onAuthStateChanged(auth, async (nextUser) => {
    setLoading(true)
    setUser(nextUser)
    if (!nextUser) {
      setIsPartner(false)
      setRole(null)
      setPartnerProfile(null)
      setLoading(false)
      return
    }
    try {
      const access = await partnerRequest(nextUser, '/api/partners/access')
      setIsPartner(access.authorized === true)
      setRole(access.role || null)
      setPartnerProfile(access.profile || null)
    } catch (error) {
      setIsPartner(false)
      setRole(error?.responseData?.role || 'mobile_user')
      setPartnerProfile(error?.responseData?.profile || null)
    } finally {
      setLoading(false)
    }
  }), [])

  const signIn = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
    try {
      if (!credential.user.emailVerified) throw new Error('Verify your email address before signing in.')
      const access = await partnerRequest(credential.user, '/api/partners/access')
      if (access.authorized !== true) throw new Error('Your partner account is awaiting approval.')
      setIsPartner(true)
      setRole(access.role || null)
      setPartnerProfile(access.profile || null)
    } catch (error) {
      if (error.status === 403 && error.responseData?.role === 'suspended_partner') {
        setUser(credential.user)
        setIsPartner(false)
        setRole('suspended_partner')
        setPartnerProfile(error.responseData.profile || null)
        return { user: credential.user, suspended: true }
      }
      if (error.status === 403 && ['mobile_user', 'rejected_applicant'].includes(error.responseData?.role)) {
        setUser(credential.user)
        setIsPartner(false)
        setRole(error.responseData.role)
        setPartnerProfile(null)
        return { user: credential.user, needsApplication: true }
      }
      await signOut(auth)
      throw error
    }
    return credential.user
  }

  const signUp = async (application) => {
    const { fullName, name, email, password, logoFile, bannerFile, ...applicationDetails } = application
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await updateProfile(credential.user, { displayName: String(fullName || name || '').trim() })
    await sendEmailVerification(credential.user)
    const [logoUrl, bannerUrl] = await Promise.all([
      logoFile ? uploadPartnerImage('logo', logoFile) : null,
      bannerFile ? uploadPartnerImage('banner', bannerFile) : null,
    ])
    await partnerRequest(credential.user, '/api/partners/applications', {
      method: 'POST',
      body: JSON.stringify({ ...applicationDetails, fullName: fullName || name, logoUrl, bannerUrl }),
    })
    setUser(null)
    setIsPartner(false)
    setRole(null)
    setPartnerProfile(null)
    await signOut(auth)
    return credential.user
  }

  const applyForPartnership = async (application) => {
    const currentUser = auth.currentUser
    if (!currentUser) throw new Error('Sign in with your UniHelp account before submitting an application.')
    if (!currentUser.emailVerified) {
      await sendEmailVerification(currentUser)
      throw new Error('Verify your UniHelp email first. We sent a verification link to your inbox.')
    }
    const { logoFile, bannerFile, ...applicationDetails } = application
    const [logoUrl, bannerUrl] = await Promise.all([
      logoFile ? uploadPartnerImage('logo', logoFile) : null,
      bannerFile ? uploadPartnerImage('banner', bannerFile) : null,
    ])
    await partnerRequest(currentUser, '/api/partners/applications', {
      method: 'POST',
      body: JSON.stringify({ ...applicationDetails, logoUrl, bannerUrl }),
    })
    const access = await partnerRequest(currentUser, '/api/partners/access')
    setUser(currentUser)
    setIsPartner(access.authorized === true)
    setRole(access.role || 'applicant')
    setPartnerProfile(access.profile || null)
    return access
  }

  const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim())
  const logout = () => signOut(auth)

  const value = useMemo(() => ({ user, loading, isPartner, role, partnerProfile, signIn, signUp, applyForPartnership, resetPassword, logout }), [user, loading, isPartner, role, partnerProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

