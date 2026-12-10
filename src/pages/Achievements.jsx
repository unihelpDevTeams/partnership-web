import { useEffect, useState } from 'react'
import { Award, Check } from 'lucide-react'
import { getPartnerAchievements } from '../services/partnerApi'

export default function Achievements() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getPartnerAchievements().then((result) => { if (active) setData(result) })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load achievements.') })
    return () => { active = false }
  }, [])

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Verified milestones</p><h1 className="text-2xl font-bold text-slate-900">Achievements</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{(data?.milestones || [10, 50, 100, 500].map((threshold) => ({ threshold, achieved: false, progress: 0 }))).map((milestone) => <article key={milestone.threshold} className="rounded-lg border border-slate-200 bg-white p-4"><div className={`grid h-10 w-10 place-items-center rounded-lg ${milestone.achieved ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{milestone.achieved ? <Check size={19} /> : <Award size={19} />}</div><p className="mt-4 text-[10px] text-slate-400">Verified registrations</p><h2 className="mt-1 text-xl font-bold text-slate-900">{milestone.threshold}</h2><p className="mt-2 text-[10px] font-semibold text-slate-600">{milestone.achieved ? 'Achieved' : `${Number(milestone.progress || 0)} / ${milestone.threshold}`}</p><div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className={`h-1.5 rounded-full ${milestone.achieved ? 'bg-emerald-500' : 'bg-violet-500'}`} style={{ width: `${Math.min(100, Number(milestone.progress || 0) / milestone.threshold * 100)}%` }} /></div></article>)}</section>
      <p className="mt-4 text-[10px] text-slate-400">Milestones are calculated only from unique, backend-verified new account attributions.</p>
    </>
  )
}
