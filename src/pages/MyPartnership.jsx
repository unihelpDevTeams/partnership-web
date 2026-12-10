import { useEffect, useState } from 'react'
import { Building2, ClipboardList, ShieldCheck } from 'lucide-react'
import { getMyApplication } from '../services/partnerApi'
import { useAuth } from '../context/useAuth'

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

  useEffect(() => {
    let active = true
    getMyApplication().then((result) => { if (active) setApplication(result.application) })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load partnership status.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Account and application</p><h1 className="text-2xl font-bold text-slate-900">My Partnership</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section className="mt-6 grid gap-3 md:grid-cols-2">
        <article className="rounded-lg border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-violet-700"><Building2 size={17} /><h2 className="text-sm font-bold text-slate-900">Partner profile</h2></div><dl className="mt-5 space-y-3 text-xs"><div className="flex justify-between gap-3"><dt className="text-slate-400">Organization</dt><dd className="text-right font-semibold text-slate-700">{partnerProfile?.organization_name || 'Not provided'}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-400">Partner code</dt><dd className="font-mono font-semibold text-slate-700">{partnerProfile?.partner_code || 'Not assigned'}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-400">Category</dt><dd className="text-right font-semibold capitalize text-slate-700">{partnerProfile?.category?.replaceAll('_', ' ') || role || 'Partner'}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-400">Status</dt><dd className="flex items-center gap-1 font-semibold capitalize text-emerald-700"><ShieldCheck size={14} />{partnerProfile?.status || 'Active'}</dd></div></dl></article>
        <article className="rounded-lg border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-violet-700"><ClipboardList size={17} /><h2 className="text-sm font-bold text-slate-900">Application status</h2></div>{loading ? <p className="mt-5 text-xs text-slate-400">Loading application...</p> : application ? <><p className="mt-5 text-sm font-bold text-slate-800">{statusLabels[application.status] || application.status}</p><p className="mt-2 text-[10px] text-slate-400">Submitted {new Date(application.created_at).toLocaleDateString()}</p>{application.review_notes ? <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800"><strong>Reviewer note</strong><p className="mt-1 leading-5">{application.review_notes}</p></div> : null}</> : <p className="mt-5 text-xs text-slate-500">No application was found for this account.</p>}</article>
      </section>
    </>
  )
}
