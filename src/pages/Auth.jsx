import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Building2, Eye, EyeOff, Link2, LockKeyhole, LogOut, Mail, ShieldAlert, UserRound, UsersRound } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import logo from '../assets/images/icon-square.png'
import ImageUploadField from '../components/ImageUploadField'
import { checkReferralCodeAvailability } from '../services/partnerApi'

const draftKey = 'unihelp-partner-application-draft-v1'
const categories = [
  ['campus_ambassador', 'Campus Ambassador'],
  ['media_partner', 'Media Partner'],
  ['organization_partner', 'Organization Partner'],
  ['business_partner', 'Business Partner'],
  ['technology_partner', 'Technology Partner'],
]
const blankForm = { fullName: '', email: '', password: '', phone: '', organizationName: '', institution: '', position: '', category: '', website: '', instagram: '', linkedin: '', estimatedAudience: '', referralCode: '', priorExperience: '', proposal: '', supportingDocumentsText: '' }

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [imageFiles, setImageFiles] = useState({ logo: null, banner: null })
  const [referralCodeStatus, setReferralCodeStatus] = useState({ status: 'idle' })
  const referralCheckSequence = useRef(0)
  const [form, setForm] = useState(() => {
    try { return { ...blankForm, ...JSON.parse(localStorage.getItem(draftKey) || '{}') } } catch { return blankForm }
  })
  const { user, role, partnerProfile, isPartner, loading: authLoading, signIn, signUp, applyForPartnership, resetPassword, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (mode === 'signup') {
      try { localStorage.setItem(draftKey, JSON.stringify(form)) } catch (caught) { console.warn('Unable to persist the application draft:', caught) }
    }
  }, [form, mode])

  if (!authLoading && role === 'suspended_partner') {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-10">
        <section className="w-full max-w-lg rounded-xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-900">
            <div className="flex items-start gap-3">
              <ShieldAlert size={22} className="mt-0.5 shrink-0 text-red-700" />
              <div>
                <h1 className="text-base font-bold">Your partnership has been suspended</h1>
                <p className="mt-2 text-sm leading-6">Access to the partner portal is paused. Contact UniHelp support if you believe this is a mistake.</p>
                {partnerProfile?.organization_name ? <p className="mt-2 text-xs font-semibold">{partnerProfile.organization_name}</p> : null}
              </div>
            </div>
          </div>
          <button onClick={logout} className="mt-5 flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-slate-50">
            <LogOut size={15} />Sign out
          </button>
        </section>
      </main>
    )
  }

  if (!authLoading && isPartner) return <Navigate to={location.state?.from || '/overview'} replace />
  if (!authLoading && role === 'applicant') return <Navigate to="/application-status" replace />

  const update = (event) => {
    setError('')
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const updateReferralCode = (event) => {
    referralCheckSequence.current += 1
    setReferralCodeStatus({ status: 'idle' })
    setError('')
    setForm((current) => ({ ...current, referralCode: event.target.value.toUpperCase() }))
  }

  const checkReferralCode = async () => {
    const referralCode = form.referralCode.trim().toUpperCase()
    if (!referralCode) {
      setReferralCodeStatus({ status: 'idle' })
      return true
    }
    if (!/^[A-Z0-9_-]{4,32}$/.test(referralCode)) {
      setReferralCodeStatus({ status: 'invalid' })
      setError('Referral codes must be 4-32 letters, numbers, underscores or hyphens.')
      return false
    }

    const sequence = ++referralCheckSequence.current
    setReferralCodeStatus({ status: 'checking', value: referralCode })
    try {
      const result = await checkReferralCodeAvailability(referralCode)
      if (sequence !== referralCheckSequence.current) return false
      if (!result.available) {
        setReferralCodeStatus({ status: 'unavailable', value: referralCode })
        setError('That referral code is already in use or reserved. Choose another one.')
        return false
      }
      setReferralCodeStatus({ status: 'available', value: referralCode })
      setError('')
      return true
    } catch (caught) {
      if (sequence !== referralCheckSequence.current) return false
      setReferralCodeStatus({ status: 'error', value: referralCode })
      setError(caught.message || 'Unable to verify referral code availability. Please try again.')
      return false
    }
  }

  const startApplication = (account = user) => {
    setMode('signup')
    setStep(1)
    setError('')
    if (account) {
      setForm((current) => ({
        ...current,
        fullName: current.fullName || account.displayName || '',
        email: account.email || current.email,
        phone: current.phone || account.phoneNumber || '',
      }))
      setNotice(`Signed in as ${account.email || 'your UniHelp account'}. Your application will be linked to it.`)
    }
    else setNotice('Your application will use the UniHelp identity created with this form.')
  }

  const validateStep = () => {
    if (step === 1 && (!form.fullName.trim() || !form.phone.trim() || (!user && (!form.email.trim() || form.password.length < 6)))) {
      setError(user ? 'Full name and phone number are required.' : 'Enter your name, phone, email, and a password of at least 6 characters.')
      return false
    }
    if (step === 2 && !form.category) {
      setError('Choose a partnership category.')
      return false
    }
    if (step === 3 && !form.proposal.trim()) {
      setError('Add a short partnership proposal before submitting.')
      return false
    }
    setError('')
    return true
  }

  const submit = async (event) => {
    event.preventDefault()
    if (mode === 'signup' && step < 3) {
      if (!validateStep()) return
      if (step === 2 && !(await checkReferralCode())) return
      setStep((current) => current + 1)
      return
    }
    if (mode === 'signup' && !validateStep()) return

    setLoading(true)
    setError('')
    setNotice('')
    try {
      if (mode === 'login') {
        const result = await signIn(form.email, form.password)
        if (result?.needsApplication) {
          startApplication(result.user)
          setNotice(`This UniHelp account is not a partner yet. Signed in as ${result.user.email || 'your account'}; continue your application without creating another account.`)
        }
      } else {
        const application = {
          fullName: form.fullName,
          phone: form.phone,
          organizationName: form.organizationName,
          institution: form.institution,
          position: form.position,
          category: form.category,
          website: form.website,
          socialLinks: { instagram: form.instagram, linkedin: form.linkedin },
          estimatedAudience: form.estimatedAudience,
          requestedReferralCode: form.referralCode.trim().toUpperCase(),
          priorExperience: form.priorExperience,
          proposal: form.proposal,
          logoFile: imageFiles.logo,
          bannerFile: imageFiles.banner,
          supportingDocuments: form.supportingDocumentsText.split('\n').map((url) => url.trim()).filter(Boolean).map((url) => ({ url })),
        }
        if (user) {
          await applyForPartnership(application)
          localStorage.removeItem(draftKey)
          navigate('/application-status', { replace: true })
        } else {
          await signUp({ ...application, name: form.fullName, email: form.email, password: form.password })
          localStorage.removeItem(draftKey)
          setMode('login')
          setNotice('Application submitted. Verify the email sent to your inbox, then sign in with that UniHelp account to track review.')
        }
      }
    } catch (caught) {
      const messages = {
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/user-not-found': 'No UniHelp account exists with this email.',
        'auth/email-already-in-use': 'An account already exists. Sign in with that UniHelp account to apply without duplicating it.',
        'auth/weak-password': 'Use a password with at least 6 characters.',
      }
      const networkFailure = caught instanceof TypeError || /failed to fetch|network ?request failed|load failed/i.test(caught.message || '')
      setError(
        messages[caught.code]
          || (networkFailure
            ? 'Cannot reach the UniHelp server. Check your internet connection, then try again.'
            : caught.message || 'Unable to complete the request.'),
      )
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
    } catch (caught) { setError(caught.message || 'Unable to send reset email.') }
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[1.05fr_.95fr]">
      <section className="hidden bg-slate-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-center gap-3"><img src={logo} alt="UniHelp" className="h-9 w-9" /><div><p className="text-sm font-bold">UniHelp</p><p className="mt-1 text-[10px] text-slate-400">Partnership Portal</p></div></div>
        <div className="max-w-lg"><p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-violet-300">Grow with the campus network</p><h1 className="text-5xl leading-[1.05] font-bold">Reach students where study becomes community.</h1><p className="mt-6 max-w-md text-sm leading-6 text-slate-400">Manage referrals, participate in campaigns, and build stronger partnerships across UniHelp.</p></div>
        <p className="text-[10px] text-slate-500">© 2026 UniHelp. Partner services.</p>
      </section>

      <main className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-xl">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><img src={logo} alt="UniHelp" className="h-9 w-9 rounded-lg" /><div><p className="text-sm font-bold">UniHelp</p><p className="text-[10px] text-slate-400">Partnership Portal</p></div></div>
          <div className="mb-7"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-600">{mode === 'login' ? 'Secure access' : `Partner application · Step ${step} of 3`}</p><h2 className="mt-2 text-3xl font-bold text-slate-950">{mode === 'login' ? 'Welcome back' : ['','Your details','Your organization','Your proposal'][step]}</h2><p className="mt-2 text-sm text-slate-500">{mode === 'login' ? 'Sign in with your UniHelp account.' : user ? 'Your application will be linked to your existing UniHelp identity.' : 'Create your UniHelp identity and submit a partnership application.'}</p></div>
          {error ? <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
          {notice ? <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">{notice}</div> : null}

          <form onSubmit={submit} className="space-y-3">
            {mode === 'login' ? <>
              <Input icon={Mail} label="UniHelp email" name="email" type="email" value={form.email} onChange={update} required />
              <div className="relative"><Input icon={LockKeyhole} label="Password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-8 text-slate-400">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
              <button type="button" onClick={recover} className="ml-auto block text-[11px] font-bold text-violet-600">Forgot password?</button>
            </> : null}

            {mode === 'signup' && step === 1 ? <div className="grid gap-3 sm:grid-cols-2"><Input icon={UserRound} label="Full name" name="fullName" value={form.fullName} onChange={update} required /><Input icon={Mail} label="UniHelp account email" name="email" type="email" value={form.email} onChange={update} required={!user} disabled={Boolean(user)} /><Input icon={Mail} label="Phone number" name="phone" value={form.phone} onChange={update} required /><Input icon={LockKeyhole} label={user ? 'Existing UniHelp account' : 'Create password'} name="password" type={showPassword ? 'text' : 'password'} value={user ? '••••••••' : form.password} onChange={update} required={!user} disabled={Boolean(user)} /><p className="text-[10px] leading-5 text-slate-400 sm:col-span-2">{user ? `This application will be attached to ${user.email || 'your signed-in UniHelp account'}. Your password is never collected again.` : 'Email verification is required before portal access.'}</p></div> : null}

            {mode === 'signup' && step === 2 ? <div className="grid gap-4 sm:grid-cols-2"><label className="block sm:col-span-2"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Partnership category</span><select name="category" value={form.category} onChange={update} required className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-violet-400"><option value="">Choose a category</option>{categories.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label><Input icon={Building2} label="Organization (if applicable)" name="organizationName" value={form.organizationName} onChange={update} /><Input icon={Building2} label="Institution" name="institution" value={form.institution} onChange={update} /><Input icon={UserRound} label="Department or position" name="position" value={form.position} onChange={update} /><Input icon={Link2} label="Website" name="website" type="url" value={form.website} onChange={update} /><Input icon={Link2} label="Instagram URL" name="instagram" type="url" value={form.instagram} onChange={update} /><Input icon={Link2} label="LinkedIn URL" name="linkedin" type="url" value={form.linkedin} onChange={update} /><Input icon={UsersRound} label="Estimated audience" name="estimatedAudience" type="number" min="0" value={form.estimatedAudience} onChange={update} /><label className="block sm:col-span-2"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Preferred referral code <span className="font-normal text-slate-400">Optional</span></span><input name="referralCode" value={form.referralCode} onChange={updateReferralCode} onBlur={() => { if (form.referralCode.trim()) void checkReferralCode() }} maxLength={32} autoCapitalize="characters" placeholder="e.g. CAMPUS2026" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-xs uppercase outline-none focus:border-violet-400" /><span aria-live="polite" className={`mt-1.5 block text-[10px] ${referralCodeStatus.status === 'available' ? 'text-emerald-700' : referralCodeStatus.status === 'unavailable' || referralCodeStatus.status === 'invalid' || referralCodeStatus.status === 'error' ? 'text-red-600' : 'text-slate-400'}`}>{referralCodeStatus.status === 'checking' ? 'Checking availability...' : referralCodeStatus.status === 'available' ? 'This code is available.' : referralCodeStatus.status === 'unavailable' ? 'Already in use or reserved. Try another code.' : referralCodeStatus.status === 'invalid' ? 'Use 4-32 letters, numbers, underscores or hyphens.' : referralCodeStatus.status === 'error' ? 'Could not verify this code. Try again.' : 'Use 4-32 letters, numbers, underscores or hyphens. UniHelp generates one if left blank.'}</span></label><div className="grid gap-4 border-t border-slate-100 pt-4 sm:col-span-2 sm:grid-cols-2"><ImageUploadField label="Organization logo" value={imageFiles.logo} onChange={(file) => setImageFiles((current) => ({ ...current, logo: file }))} /><ImageUploadField label="Partnership banner" aspect="banner" value={imageFiles.banner} onChange={(file) => setImageFiles((current) => ({ ...current, banner: file }))} /></div></div> : null}

            {mode === 'signup' && step === 3 ? <div className="space-y-3"><label className="block"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Previous partnership experience</span><textarea name="priorExperience" value={form.priorExperience} onChange={update} rows={3} maxLength={4000} className="w-full rounded-lg border border-slate-200 p-3 text-xs outline-none focus:border-violet-400" /></label><label className="block"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Partnership proposal</span><textarea name="proposal" value={form.proposal} onChange={update} rows={5} required maxLength={8000} className="w-full rounded-lg border border-slate-200 p-3 text-xs outline-none focus:border-violet-400" /></label><label className="block"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Supporting document links (one HTTPS link per line)</span><textarea name="supportingDocumentsText" value={form.supportingDocumentsText} onChange={update} rows={2} placeholder="https://..." className="w-full rounded-lg border border-slate-200 p-3 text-xs outline-none focus:border-violet-400" /></label></div> : null}

            {mode === 'signup' ? <div className="flex justify-between gap-2 pt-2">{step > 1 ? <button type="button" onClick={() => { setError(''); setStep((current) => current - 1) }} className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600"><ArrowLeft size={15} />Back</button> : <span />}{step < 3 ? <button disabled={loading || referralCodeStatus.status === 'checking'} type="submit" className="flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-xs font-bold text-white disabled:opacity-50">{referralCodeStatus.status === 'checking' ? 'Checking...' : 'Continue'}<ArrowRight size={15} /></button> : <button disabled={loading} type="submit" className="flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-xs font-bold text-white disabled:opacity-50">{loading ? 'Submitting...' : 'Submit application'}<ArrowRight size={15} /></button>}</div> : <button disabled={loading || authLoading} type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-violet-600 text-sm font-bold text-white shadow-lg shadow-violet-100 disabled:opacity-60">{loading ? 'Please wait...' : 'Sign in'}<ArrowRight size={16} /></button>}
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">{mode === 'login' ? 'New to partnerships?' : 'Already approved?'} <button onClick={() => { if (mode === 'login') startApplication(); else { setMode('login'); setStep(1); setError(''); setNotice('') } }} className="font-bold text-violet-600">{mode === 'login' ? 'Apply now' : 'Sign in'}</button></p>
        </div>
      </main>
    </div>
  )
}

function Input({ icon: Icon, label, name, type = 'text', value, onChange, required, disabled, min }) {
  return (
    <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">{label}</span><span className="relative block"><Icon size={16} className="absolute left-3 top-3 text-slate-400" /><input name={name} type={type} value={value} onChange={onChange} required={required} disabled={disabled} min={min} className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-3 focus:ring-violet-100 disabled:bg-slate-100" /></span></label>
  )
}
