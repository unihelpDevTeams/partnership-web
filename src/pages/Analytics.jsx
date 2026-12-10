import { useEffect, useState } from 'react'
import { Download, Filter } from 'lucide-react'
import { getPartnerAnalytics } from '../services/partnerApi'

const dateString = (offset = 0) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10)

export default function Analytics() {
  const [from, setFrom] = useState(dateString(-29))
  const [to, setTo] = useState(dateString())
  const [series, setSeries] = useState([])
  const [loadedRange, setLoadedRange] = useState('')
  const [error, setError] = useState('')
  const rangeKey = `${from}:${to}`
  const loading = loadedRange !== rangeKey

  useEffect(() => {
    let active = true
    getPartnerAnalytics({ from, to }).then((result) => {
      if (active) setSeries(result.series || [])
      if (active) setError('')
    }).catch((caught) => { if (active) setError(caught.message || 'Unable to load analytics.') })
      .finally(() => { if (active) setLoadedRange(rangeKey) })
    return () => { active = false }
  }, [from, to, rangeKey])

  const totals = series.reduce((sum, day) => ({
    clicks: sum.clicks + Number(day.clicks || 0),
    visitors: sum.visitors + Number(day.unique_visitors || 0),
    registrations: sum.registrations + Number(day.registrations || 0),
  }), { clicks: 0, visitors: 0, registrations: 0 })

  const exportCsv = () => {
    const rows = [['Date', 'Clicks', 'Unique visitors', 'Registrations', 'Active referred users'], ...series.map((day) => [day.day, day.clicks, day.unique_visitors, day.registrations, day.active_users])]
    const csv = rows.map((row) => row.map((field) => `"${String(field ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `unihelp-partner-analytics-${from}-${to}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-1.5 text-[10px] text-slate-400">Verified referrals</p><h1 className="text-2xl font-bold text-slate-900">Analytics</h1></div><div className="flex flex-wrap items-center gap-2"><label className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-500"><Filter size={14} />From<input aria-label="Start date" type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} className="bg-transparent text-[10px] text-slate-700 outline-none" /></label><label className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-500">To<input aria-label="End date" type="date" value={to} min={from} max={dateString()} onChange={(event) => setTo(event.target.value)} className="bg-transparent text-[10px] text-slate-700 outline-none" /></label><button disabled={loading || series.length === 0} onClick={exportCsv} className="flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-[10px] font-bold text-white disabled:opacity-50"><Download size={15} />Export CSV</button></div></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section className="mt-6 grid gap-3 sm:grid-cols-3">{[['Referral clicks', totals.clicks], ['Unique visitors', totals.visitors], ['Attributed registrations', totals.registrations]].map(([label, value]) => <article key={label} className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-400">{label}</p><strong className="mt-2 block text-2xl text-slate-900">{loading ? '...' : Number(value).toLocaleString()}</strong></article>)}</section>
      <section className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex h-15 items-center justify-between border-b border-slate-100 px-4"><div><h2 className="text-[13px] font-bold text-slate-900">Daily breakdown</h2><p className="mt-1 text-[9px] text-slate-400">Active users are referred accounts with a successful streak check-in in the rolling 30-day window.</p></div><button onClick={() => window.print()} className="rounded-md px-2 py-1 text-[10px] font-bold text-violet-700">Print report</button></div><div className="overflow-x-auto"><div className="min-w-[620px]"><div className="grid h-10 grid-cols-5 items-center px-4 text-[9px] font-bold text-slate-400"><span>Date</span><span>Clicks</span><span>Unique visitors</span><span>Registrations</span><span>Active referred</span></div>{series.map((day) => <div key={day.day} className="grid h-12 grid-cols-5 items-center border-t border-slate-100 px-4 text-[10px] text-slate-600"><span>{day.day}</span><span>{Number(day.clicks).toLocaleString()}</span><span>{Number(day.unique_visitors).toLocaleString()}</span><span>{Number(day.registrations).toLocaleString()}</span><span>{Number(day.active_users).toLocaleString()}</span></div>)}{!loading && series.length === 0 ? <p className="px-4 py-10 text-center text-xs text-slate-400">No referral activity in this date range.</p> : null}</div></div></section>
    </>
  )
}
