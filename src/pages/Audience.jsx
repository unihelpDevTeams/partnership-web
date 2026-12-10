import { useEffect, useState } from 'react'
import { UsersRound } from 'lucide-react'
import { getPartnerAudience, getPartnerDashboard } from '../services/partnerApi'

export default function Audience() {
  const [audience, setAudience] = useState([])
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getPartnerAudience(), getPartnerDashboard()]).then(([summary, dashboard]) => {
      if (!active) return
      setAudience(summary.audience || [])
      setMetrics(dashboard.data || {})
    }).catch((caught) => { if (active) setError(caught.message || 'Unable to load audience analytics.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const maxCount = Math.max(1, ...audience.map((item) => Number(item.total || 0)))

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Aggregated referred accounts only</p><h1 className="text-2xl font-bold text-slate-900">Audience</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section className="mt-6 grid gap-3 sm:grid-cols-3">{[['Attributed registrations', metrics?.registrations], ['Active in 30 days', metrics?.activeReferredUsers], ['Unique referral visitors', metrics?.uniqueVisitors]].map(([label, value]) => <article key={label} className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-400">{label}</p><strong className="mt-2 block text-2xl">{loading ? '...' : Number(value || 0).toLocaleString()}</strong></article>)}</section>
      <section className="mt-3 rounded-lg border border-slate-200 bg-white"><div className="flex h-17 items-center gap-3 border-b border-slate-100 px-4"><div className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-700"><UsersRound size={17} /></div><div><h2 className="text-[13px] font-bold">Referred users by institution</h2><p className="mt-1 text-[9px] text-slate-400">Counts only. No student names, contact details, or private profiles are exposed.</p></div></div><div className="space-y-4 p-4">{audience.length ? audience.map(({ label, total }, index) => <div key={label} className="grid grid-cols-[minmax(120px,1fr)_2fr_auto] items-center gap-3 text-xs"><strong className="truncate text-slate-700">{label}</strong><div className="h-2 rounded-full bg-slate-100"><div className={`h-full rounded-full ${index === 0 ? 'bg-violet-600' : 'bg-emerald-500'}`} style={{ width: `${Math.max(4, Math.round((total / maxCount) * 100))}%` }} /></div><span className="text-slate-500">{Number(total).toLocaleString()}</span></div>) : <p className="text-xs text-slate-400">{loading ? 'Loading aggregate audience data...' : 'No attributed registrations available.'}</p>}</div></section>
    </>
  )
}
