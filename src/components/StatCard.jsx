import { TrendingUp } from 'lucide-react'

export default function StatCard({ icon: Icon, label, value, change, tone }) {
  const tones = {
    violet: 'bg-violet-50 text-violet-600 ring-1 ring-violet-200/60',
    coral: 'bg-orange-50 text-orange-600 ring-1 ring-orange-200/60',
    blue: 'bg-sky-50 text-sky-600 ring-1 ring-sky-200/60',
    green: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60',
  }
  return (
    <article className="grid min-h-22 grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md">
      <div className={`grid h-11 w-11 place-items-center rounded-xl ${tones[tone] || tones.violet}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium text-slate-500">{label}</p>
        <strong className="mt-0.5 block text-xl font-bold tracking-tight text-slate-900">{value}</strong>
      </div>
      {change ? (
        <div className="hidden self-start items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:flex">
          <TrendingUp size={12} />
          {change}
        </div>
      ) : null}
    </article>
  )
}
