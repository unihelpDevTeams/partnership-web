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
  if (!response.ok) throw new Error(data.error || data.message || 'Partner service is unavailable.')
  return data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isPartner, setIsPartner] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => onAuthStateChanged(auth, async (nextUser) => {
    setLoading(true)
    setUser(nextUser)
    if (!nextUser) {
      setIsPartner(false)
      setLoading(false)
      return
    }
    try {
      const access = await partnerRequest(nextUser, '/api/partners/access')
      setIsPartner(access.authorized === true)
    } catch {
      setIsPartner(false)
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
    } catch (error) {
      await signOut(auth)
      throw error
    }
    return credential.user
  }

  const signUp = async ({ name, email, password, organization, phone, location, website }) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await updateProfile(credential.user, { displayName: name.trim() })
    await sendEmailVerification(credential.user)
    await partnerRequest(credential.user, '/api/partners/applications', {
      method: 'POST',
      body: JSON.stringify({ name, organization, phone, location, website }),
    })
    setUser(null)
    setIsPartner(false)
    await signOut(auth)
    return credential.user
  }

  const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim())
  const logout = () => signOut(auth)

  const value = useMemo(() => ({ user, loading, isPartner, signIn, signUp, resetPassword, logout }), [user, loading, isPartner])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

