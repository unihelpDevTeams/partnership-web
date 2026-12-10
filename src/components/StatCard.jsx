import { TrendingUp } from 'lucide-react'

export default function StatCard({ icon: Icon, label, value, change, tone }) {
  const tones = {
    violet: 'bg-violet-100 text-violet-700',
    coral: 'bg-orange-100 text-orange-600',
    blue: 'bg-sky-100 text-sky-700',
    green: 'bg-emerald-100 text-emerald-700',
  }
  return (
    <article className="grid min-h-21 grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-3">
      <div className={`grid h-10 w-10 place-items-center rounded-lg ${tones[tone]}`}><Icon size={19} /></div>
      <div className="min-w-0"><p className="truncate text-[10px] text-slate-400">{label}</p><strong className="mt-1 block text-lg text-slate-900">{value}</strong></div>
      {change ? <div className="hidden self-start items-center gap-1 text-[9px] font-bold text-emerald-600 sm:flex"><TrendingUp size={13} />{change}</div> : null}
    </article>
  )
}
