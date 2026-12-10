import { useState } from 'react'
import { ArrowRight, Building2, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import logo from '../assets/images/icon-square.png'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '', organization: '', phone: '', location: '', website: '' })
  const { isPartner, loading: authLoading, signIn, signUp, resetPassword } = useAuth()
  const location = useLocation()

  if (!authLoading && isPartner) return <Navigate to={location.state?.from || '/overview'} replace />

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setNotice('')
    try {
      if (mode === 'login') {
        await signIn(form.email, form.password)
      } else {
        await signUp(form)
        setMode('login')
        setNotice('Application received. Your account is pending partner approval.')
      }
    } catch (caught) {
      const messages = {
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/user-not-found': 'No account exists with this email.',
        'auth/email-already-in-use': 'An account already exists with this email.',
        'auth/weak-password': 'Use a password with at least 6 characters.',
      }
      setError(messages[caught.code] || caught.message || 'Unable to complete the request.')
    } finally {
      setLoading(false)
    }
  }

  const recover = async () => {
    if (!form.email.trim()) return setError('Enter your email to reset your password.')
    try {
      await resetPassword(form.email)
      setNotice('Password reset instructions have been sent to your email.')
      setError('')
    } catch (caught) {
      setError(caught.message || 'Unable to send reset email.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[1.05fr_.95fr]">
      <section className="hidden bg-slate-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-center gap-3">
            <img src={logo} alt="" className="h-9 w-9" /><div>
        <p className="text-sm font-bold">UniHelp</p><p className="mt-1 text-[10px] text-slate-400">Partner Portal</p></div></div>
        <div className="max-w-lg"><p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-violet-300">Grow with the campus network</p><h1 className="text-5xl leading-[1.05] font-bold">Reach students where study becomes community.</h1><p className="mt-6 max-w-md text-sm leading-6 text-slate-400">Manage campaigns, understand student activity, and build stronger partnerships across UniHelp.</p></div>
        <p className="text-[10px] text-slate-500">© 2026 UniHelp. Partner services.</p>
      </section>

      <main className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><div className="grid h-9 w-9 place-items-center rounded-lg bg-violet-600 font-serif font-bold text-white">U</div><div><p className="text-sm font-bold">UniHelp</p><p className="text-[10px] text-slate-400">Partner Portal</p></div></div>
          <div className="mb-7"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-600">{mode === 'login' ? 'Secure access' : 'Partner application'}</p><h2 className="mt-2 text-3xl font-bold text-slate-950">{mode === 'login' ? 'Welcome back' : 'Join the partner network'}</h2><p className="mt-2 text-sm text-slate-500">{mode === 'login' ? 'Sign in to manage your UniHelp workspace.' : 'Tell us about your organization.'}</p></div>

          {error ? <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
          {notice ? <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">{notice}</div> : null}

          <form onSubmit={submit} className="space-y-3">
            {mode === 'signup' ? <div className="grid gap-3 sm:grid-cols-2"><Input icon={UserRound} label="Full name" name="name" value={form.name} onChange={update} required /><Input icon={Building2} label="Organization" name="organization" value={form.organization} onChange={update} required /><Input icon={Mail} label="Phone" name="phone" value={form.phone} onChange={update} /><Input icon={Building2} label="Location" name="location" value={form.location} onChange={update} required /><div className="sm:col-span-2"><Input icon={Building2} label="Website (optional)" name="website" value={form.website} onChange={update} /></div></div> : null}
            <Input icon={Mail} label="Email address" name="email" type="email" value={form.email} onChange={update} required />
            <div className="relative"><Input icon={LockKeyhole} label="Password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-8 text-slate-400">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            {mode === 'login' ? <button type="button" onClick={recover} className="ml-auto block text-[11px] font-bold text-violet-600">Forgot password?</button> : null}
            <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-violet-600 text-sm font-bold text-white shadow-lg shadow-violet-100 disabled:opacity-60">{loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Submit application'}<ArrowRight size={16} /></button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">{mode === 'login' ? 'New partner?' : 'Already approved?'} <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setNotice('') }} className="font-bold text-violet-600">{mode === 'login' ? 'Apply for access' : 'Sign in'}</button></p>
        </div>
      </main>
    </div>
  )
}

function Input({ icon: Icon, label, name, type = 'text', value, onChange, required }) {
  return (
    <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">{label}</span><span className="relative block"><Icon size={16} className="absolute left-3 top-3 text-slate-400" /><input name={name} type={type} value={value} onChange={onChange} required={required} className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-3 focus:ring-violet-100" /></span></label>
  )
}
