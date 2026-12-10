import { useEffect, useState } from 'react'
import { BriefcaseBusiness, ChevronRight, Megaphone, UserRound, UsersRound, WalletCards } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { fetchPartnerData } from '../services/partnerData'

export default function Overview() {
  const [data, setData] = useState(null)

  useEffect(() => {
    let active = true
    fetchPartnerData().then((next) => {
      if (active) setData(next)
    }).catch(() => {})
    return () => { active = false }
  }, [])

  const totalStudents = data?.totalStudents
  const locations = data?.locations || []

  return (
    <>
      <PageHeader eyebrow="Monday, 10 December" title="Good morning, Adebayo" />
      <section aria-label="Key metrics" className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={UsersRound} label="Student profiles" value={totalStudents?.toLocaleString?.() || '0'} change="Live" tone="violet" />
        <StatCard icon={Megaphone} label="Campaign reach" value="Not connected" tone="coral" />
        <StatCard icon={BriefcaseBusiness} label="Engagement rate" value="Not connected" tone="blue" />
        <StatCard icon={WalletCards} label="Partner revenue" value="Not connected" tone="green" />
      </section>

      <section className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.7fr)_280px]">
        <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex h-17 items-center justify-between border-b border-slate-100 px-4"><div><h2 className="text-[13px] font-bold text-slate-900">Campaign performance</h2><p className="mt-1 text-[9px] text-slate-400">Engagement across all active campaigns</p></div><button className="flex items-center gap-1 text-[10px] font-bold text-violet-600">View report<ChevronRight size={15} /></button></div>
          <div className="grid min-h-56 place-items-center px-6 text-center"><div><Megaphone size={24} className="mx-auto text-slate-300" /><p className="mt-3 text-xs font-semibold text-slate-600">Campaign analytics are not connected</p><p className="mt-1 text-[10px] text-slate-400">This workspace will show performance after a partner campaign data source is configured.</p></div></div>
        </article>

        <article className="rounded-lg border border-slate-200 bg-white">
<div className="flex h-17 items-center justify-between border-b border-slate-100 px-4"><div><h2 className="text-[13px] font-bold text-slate-900">Audience</h2><p className="mt-1 text-[9px] text-slate-400">Students reached by location</p></div><button aria-label="Audience options" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-400"><ChevronRight size={17} /></button></div>
          <div className="flex items-baseline gap-2 px-4 pt-4"><strong className="text-xl text-slate-900">24,892</strong><span className="text-[9px] text-slate-400">total students</span></div>
          <div className="space-y-3 px-4 py-4">
            {locations.length ? locations.map(([name, value], index) => {
              const width = Math.round((value / locations[0][1]) * 100)
              const colors = ['bg-violet-600', 'bg-orange-400', 'bg-emerald-500', 'bg-sky-400']
              return <div key={name} className="grid grid-cols-[72px_1fr_32px] items-center gap-2 text-[9px]"><strong className="truncate text-slate-700">{name}</strong><div className="h-1.5 rounded-full bg-slate-100"><div className={`h-full rounded-full ${colors[index % colors.length]}`} style={{ width: `${width}%` }} /></div><b className="text-right text-slate-600">{value.toLocaleString()}</b></div>
            }) : <p className="text-[10px] text-slate-400">No location information available.</p>}
          </div>
          <button className="mx-4 mb-4 flex h-9 w-[calc(100%-32px)] items-center justify-center gap-2 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-600"><UserRound size={16} />View audience</button>
        </article>
      </section>

      <section className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="flex h-17 items-center justify-between border-b border-slate-100 px-4"><div><h2 className="text-[13px] font-bold text-slate-900">Recent campaigns</h2><p className="mt-1 text-[9px] text-slate-400">Track the performance of your latest campaigns</p></div><button className="flex items-center gap-1 text-[10px] font-bold text-violet-600">View all<ChevronRight size={15} /></button></div>
        <div className="grid min-h-28 place-items-center px-4 text-center text-xs text-slate-400">Campaign reporting API is not connected yet.</div>
      </section>
    </>
  )
}
