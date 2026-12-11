import { useEffect, useState } from 'react'
import { Building2, CheckCircle2, ClipboardList, Send, ShieldCheck, Upload } from 'lucide-react'
import { getMyApplication, respondToInformationRequest, updatePartnerMedia, uploadPartnerImage } from '../services/partnerApi'
import { useAuth } from '../context/useAuth'
import ImageUploadField from '../components/ImageUploadField'

const statusLabels = {
  submitted: 'Submitted',
  under_review: 'Under review',
  additional_information_required: 'Additional information required',
  approved: 'Approved',
  rejected: 'Rejected',
}

export default function MyPartnership() {
  const { partnerProfile, role } = useAuth()
  const [application, setApplication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [response, setResponse] = useState('')
  const [media, setMedia] = useState({ logo: partnerProfile?.logo_url || '', banner: partnerProfile?.banner_url || '' })

  useEffect(() => {
    let active = true
    getMyApplication().then((result) => { if (active) setApplication(result.application) })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load partnership status.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const saveMedia = async () => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const [logoUrl, bannerUrl] = await Promise.all([
        media.logo instanceof File ? uploadPartnerImage('logo', media.logo) : media.logo,
        media.banner instanceof File ? uploadPartnerImage('banner', media.banner) : media.banner,
      ])
      await updatePartnerMedia({ logoUrl, bannerUrl })
      setMedia({ logo: logoUrl || '', banner: bannerUrl || '' })
      setNotice('Partner images saved.')
    } catch (caught) { setError(caught.message || 'Unable to save partner images.') } finally { setBusy(false) }
  }

  const sendResponse = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = await respondToInformationRequest(response)
      setApplication(result.application)
      setNotice('Your information was sent to the UniHelp review team.')
      setResponse('')
    } catch (caught) { setError(caught.message || 'Unable to send your response.') } finally { setBusy(false) }
  }

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Account and application</p><h1 className="text-2xl font-bold text-slate-900">My Partnership</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      {notice ? <div role="status" className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700"><CheckCircle2 size={15} />{notice}</div> : null}
      <section className="mt-6 grid gap-3 md:grid-cols-2">
        <article className="rounded-lg border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-violet-700"><Building2 size={17} /><h2 className="text-sm font-bold text-slate-900">Partner profile</h2></div><dl className="mt-5 space-y-3 text-xs"><div className="flex justify-between gap-3"><dt className="text-slate-400">Organization</dt><dd className="text-right font-semibold text-slate-700">{partnerProfile?.organization_name || 'Not provided'}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-400">Partner code</dt><dd className="font-mono font-semibold text-slate-700">{partnerProfile?.partner_code || 'Not assigned'}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-400">Category</dt><dd className="text-right font-semibold capitalize text-slate-700">{partnerProfile?.category?.replaceAll('_', ' ') || role || 'Partner'}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-400">Status</dt><dd className="flex items-center gap-1 font-semibold capitalize text-emerald-700"><ShieldCheck size={14} />{partnerProfile?.status || 'Active'}</dd></div></dl></article>
        <article className="rounded-lg border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-violet-700"><ClipboardList size={17} /><h2 className="text-sm font-bold text-slate-900">Application status</h2></div>{loading ? <p className="mt-5 text-xs text-slate-400">Loading application...</p> : application ? <><p className="mt-5 text-sm font-bold text-slate-800">{statusLabels[application.status] || application.status}</p><p className="mt-2 text-[10px] text-slate-400">Submitted {new Date(application.created_at).toLocaleDateString()}</p>{application.review_notes ? <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800"><strong>Reviewer note</strong><p className="mt-1 leading-5">{application.review_notes}</p></div> : null}</> : <p className="mt-5 text-xs text-slate-500">No application was found for this account.</p>}</article>
      </section>
      {role === 'partner' ? <section className="mt-4 rounded-lg border border-slate-200 bg-white p-5"><div className="mb-4"><h2 className="text-sm font-bold text-slate-900">Brand images</h2><p className="mt-1 text-xs text-slate-500">Upload the logo and banner used to represent your partnership.</p></div><div className="grid gap-5 sm:grid-cols-2"><ImageUploadField label="Organization logo" value={media.logo} onChange={(file) => setMedia((current) => ({ ...current, logo: file }))} disabled={busy} /><ImageUploadField label="Partnership banner" aspect="banner" value={media.banner} onChange={(file) => setMedia((current) => ({ ...current, banner: file }))} disabled={busy} /></div><button disabled={busy} onClick={saveMedia} className="mt-4 flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-3 text-xs font-bold text-white disabled:opacity-50"><Upload size={14} />{busy ? 'Saving...' : 'Save images'}</button></section> : null}
      {application?.status === 'additional_information_required' ? <section className="mt-4 rounded-lg border border-orange-200 bg-white p-5"><div className="mb-4"><h2 className="text-sm font-bold text-slate-900">Information requested</h2><p className="mt-1 text-xs leading-5 text-slate-600">Send the review team the information requested above. Your application will return to review when submitted.</p></div><form onSubmit={sendResponse}><label className="block text-[10px] font-bold text-slate-600">Your response<textarea required maxLength={4000} value={response} onChange={(event) => setResponse(event.target.value)} rows={4} placeholder="Provide the information requested by the review team." className="mt-1 block w-full rounded-lg border border-slate-200 p-3 text-xs font-normal outline-none focus:border-violet-400" /></label><button disabled={busy || !response.trim()} className="mt-3 flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-xs font-bold text-white disabled:opacity-50"><Send size={14} />{busy ? 'Sending...' : 'Send information'}</button></form></section> : null}
    </>
  )
}
