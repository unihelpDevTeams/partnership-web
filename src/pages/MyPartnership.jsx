import { useEffect, useRef, useState } from 'react'
import { Building2, CheckCircle2, ClipboardList, Globe2, Send, ShieldCheck, Upload } from 'lucide-react'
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
  const [mediaPreview, setMediaPreview] = useState(media)
  const previewUrls = useRef(new Set())

  useEffect(() => {
    let active = true
    getMyApplication().then((result) => {
      if (!active) return
      setApplication(result.application)
      setMedia((current) => ({
        logo: current.logo || result.application?.logo_url || '',
        banner: current.banner || result.application?.banner_url || '',
      }))
      setMediaPreview((current) => ({
        logo: current.logo || result.application?.logo_url || '',
        banner: current.banner || result.application?.banner_url || '',
      }))
    })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load partnership status.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const updateMedia = (kind, file) => {
    const previousPreview = mediaPreview[kind]
    if (previousPreview?.startsWith('blob:')) {
      URL.revokeObjectURL(previousPreview)
      previewUrls.current.delete(previousPreview)
    }
    const preview = file instanceof File ? URL.createObjectURL(file) : file
    if (preview.startsWith('blob:')) previewUrls.current.add(preview)
    setMedia((current) => ({ ...current, [kind]: file }))
    setMediaPreview((current) => ({ ...current, [kind]: preview }))
  }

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
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url))
      previewUrls.current.clear()
      setMedia({ logo: logoUrl || '', banner: bannerUrl || '' })
      setMediaPreview({ logo: logoUrl || '', banner: bannerUrl || '' })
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

  const organizationName = partnerProfile?.organization_name || application?.organization_name || 'Your organization'
  const category = partnerProfile?.category || application?.category || role || 'Partner'
  const status = role === 'partner'
    ? partnerProfile?.status || 'Active'
    : statusLabels[application?.status] || 'Application in progress'
  const website = partnerProfile?.website || application?.website
  const institution = partnerProfile?.institution || application?.institution

  return (
    <div className="space-y-5">
      <header>
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Account and application</p>
        <h1 className="text-2xl font-bold text-slate-900">My Partnership</h1>
        <p className="mt-1 text-sm text-slate-500">Your organization, application, and brand details in one place.</p>
      </header>
      {error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      {notice ? <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700"><CheckCircle2 size={15} />{notice}</div> : null}

      <section aria-label="Partner brand preview" className="relative isolate min-h-[230px] overflow-hidden rounded-xl bg-slate-900 sm:min-h-[260px]">
        {mediaPreview.banner ? <img src={mediaPreview.banner} alt={`${organizationName} partnership banner`} className="absolute inset-0 -z-20 h-full w-full object-cover" /> : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-900/65 to-slate-900/20" />
        <div className="flex min-h-[230px] flex-col justify-between p-5 sm:min-h-[260px] sm:p-7">
          <div className="flex justify-end">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1.5 text-[10px] font-semibold capitalize text-white backdrop-blur-sm">
              <ShieldCheck size={13} />{status.replaceAll('_', ' ')}
            </span>
          </div>
          <div className="flex min-w-0 items-end gap-4 sm:gap-5">
            <div className="grid h-[68px] w-[68px] shrink-0 place-items-center overflow-hidden rounded-xl border border-white/60 bg-white shadow-lg sm:h-20 sm:w-20">
              {mediaPreview.logo ? <img src={mediaPreview.logo} alt={`${organizationName} logo`} className="h-full w-full object-contain p-1.5" /> : <Building2 size={28} className="text-slate-400" />}
            </div>
            <div className="min-w-0 pb-1 text-white">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/70">{category.replaceAll('_', ' ')}</p>
              <h2 className="break-words text-xl font-bold sm:text-2xl">{organizationName}</h2>
              <p className="mt-1 text-xs text-white/75">{role === 'partner' ? 'UniHelp partner' : 'Partnership application'}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)]">
        <article className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2"><ClipboardList size={17} className="text-violet-600" /><h2 className="text-sm font-bold text-slate-900">Partnership write-up</h2></div>
          {application?.proposal ? <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">{application.proposal}</p> : <p className="mt-4 text-sm leading-6 text-slate-500">Your partnership proposal will appear here once it is available.</p>}
        </article>

        <article className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2"><Building2 size={17} className="text-violet-600" /><h2 className="text-sm font-bold text-slate-900">Partnership details</h2></div>
          <dl className="mt-4 divide-y divide-slate-100 text-xs">
            <div className="flex items-start justify-between gap-4 py-3"><dt className="text-slate-400">Category</dt><dd className="text-right font-semibold capitalize text-slate-700">{category.replaceAll('_', ' ')}</dd></div>
            {partnerProfile?.partner_code ? <div className="flex items-start justify-between gap-4 py-3"><dt className="text-slate-400">Partner code</dt><dd className="font-mono font-semibold text-slate-700">{partnerProfile.partner_code}</dd></div> : null}
            {institution ? <div className="flex items-start justify-between gap-4 py-3"><dt className="text-slate-400">Institution</dt><dd className="text-right font-semibold text-slate-700">{institution}</dd></div> : null}
            {website ? <div className="flex items-start justify-between gap-4 py-3"><dt className="flex items-center gap-1.5 text-slate-400"><Globe2 size={13} />Website</dt><dd className="max-w-[65%] break-all text-right font-semibold text-violet-700"><a href={website} target="_blank" rel="noreferrer">{website}</a></dd></div> : null}
          </dl>
          <div className="mt-2 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2"><ShieldCheck size={15} className="text-emerald-600" /><h3 className="text-xs font-bold text-slate-800">Application status</h3></div>
            {loading ? <p className="mt-2 text-xs text-slate-400">Loading application...</p> : application ? <>
              <p className="mt-2 text-sm font-bold text-slate-800">{statusLabels[application.status] || application.status}</p>
              {application.created_at ? <p className="mt-1 text-[10px] text-slate-400">Submitted {new Date(application.created_at).toLocaleDateString()}</p> : null}
              {application.review_notes ? <div className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-800"><strong>Reviewer note</strong><p className="mt-1 leading-5">{application.review_notes}</p></div> : null}
            </> : <p className="mt-2 text-xs text-slate-500">No application was found for this account.</p>}
          </div>
        </article>
      </section>

      {role === 'partner' ? <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-4"><h2 className="text-sm font-bold text-slate-900">Brand assets</h2><p className="mt-1 text-xs text-slate-500">Keep your organization logo and partnership banner up to date.</p></div>
        <div className="grid gap-5 sm:grid-cols-[minmax(130px,0.55fr)_minmax(0,1.45fr)]"><ImageUploadField label="Organization logo" value={media.logo} onChange={(file) => updateMedia('logo', file)} disabled={busy} /><ImageUploadField label="Partnership banner" aspect="banner" value={media.banner} onChange={(file) => updateMedia('banner', file)} disabled={busy} /></div>
        <button disabled={busy} onClick={saveMedia} className="mt-4 flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-3 text-xs font-bold text-white disabled:opacity-50"><Upload size={14} />{busy ? 'Saving...' : 'Save brand assets'}</button>
      </section> : null}

      {application?.status === 'additional_information_required' ? <section className="rounded-lg border border-orange-200 bg-white p-5 sm:p-6"><div className="mb-4"><h2 className="text-sm font-bold text-slate-900">Information requested</h2><p className="mt-1 text-xs leading-5 text-slate-600">Send the review team the information requested above. Your application will return to review when submitted.</p></div><form onSubmit={sendResponse}><label className="block text-[10px] font-bold text-slate-600">Your response<textarea required maxLength={4000} value={response} onChange={(event) => setResponse(event.target.value)} rows={4} placeholder="Provide the information requested by the review team." className="mt-1 block w-full rounded-lg border border-slate-200 p-3 text-xs font-normal outline-none focus:border-violet-400" /></label><button disabled={busy || !response.trim()} className="mt-3 flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-xs font-bold text-white disabled:opacity-50"><Send size={14} />{busy ? 'Sending...' : 'Send information'}</button></form></section> : null}
    </div>
  )
}
