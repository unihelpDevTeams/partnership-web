import { useEffect, useState } from 'react'
import { UsersRound } from 'lucide-react'
import { fetchPartnerData } from '../services/partnerData'

export default function Audience() {
  const [data, setData] = useState({ totalStudents: 0, locations: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchPartnerData().then((data) => {
      if (active) setData(data)
    }).catch(() => {}).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  return (
    <><div><p className="mb-1.5 text-[10px] text-slate-400">Aggregated mobile app data</p><h1 className="text-2xl font-bold text-slate-900">Audience</h1></div>
      <section className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-400">Student profiles</p><strong className="mt-2 block text-2xl">{loading ? '...' : data.totalStudents.toLocaleString()}</strong></div><div className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-400">Institutions / locations</p><strong className="mt-2 block text-2xl">{loading ? '...' : data.locations.length}</strong></div></section>
      <section className="mt-3 rounded-lg border border-slate-200 bg-white"><div className="flex h-17 items-center gap-3 border-b border-slate-100 px-4"><div className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-700"><UsersRound size={17} /></div><div><h2 className="text-[13px] font-bold">Top institutions and locations</h2><p className="mt-1 text-[9px] text-slate-400">Aggregated counts only; student-level profiles are not shared.</p></div></div><div className="space-y-4 p-4">{data.locations.length ? data.locations.map(([label, count], index) => <div key={label} className="grid grid-cols-[minmax(120px,1fr)_2fr_auto] items-center gap-3 text-xs"><strong className="truncate text-slate-700">{label}</strong><div className="h-2 rounded-full bg-slate-100"><div className={`h-full rounded-full ${index === 0 ? 'bg-violet-600' : 'bg-emerald-500'}`} style={{ width: `${Math.max(4, Math.round((count / data.locations[0][1]) * 100))}%` }} /></div><span className="text-slate-500">{count.toLocaleString()}</span></div>) : <p className="text-xs text-slate-400">{loading ? 'Loading audience data...' : 'No aggregate audience data available.'}</p>}</div></section></>
  )
}
