import { useEffect, useState } from 'react'
import { Download, FileBarChart, Printer } from 'lucide-react'
import { getPartnerAnalytics } from '../services/partnerApi'

export default function Reports() {
  const [series, setSeries] = useState([])
  const [error, setError] = useState('')
  const [{ from, to }] = useState(() => {
    const now = new Date()
    return { from: new Date(now.getTime() - 29 * 86400000).toISOString().slice(0, 10), to: now.toISOString().slice(0, 10) }
  })

  useEffect(() => {
    let active = true
    getPartnerAnalytics({ from, to }).then((result) => { if (active) setSeries(result.series || []) })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load report.') })
    return () => { active = false }
  }, [from, to])

  const total = (key) => series.reduce((sum, day) => sum + Number(day[key] || 0), 0)
  const downloadCsv = () => {
    const rows = [['Date','Clicks','Unique visitors','Registrations','Active referred users'], ...series.map((day) => [day.day,day.clicks,day.unique_visitors,day.registrations,day.active_users])]
    const csv = rows.map((row) => row.map((field) => `"${String(field ?? '').replaceAll('"','""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `unihelp-monthly-report-${to}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="flex items-end justify-between"><div><p className="mb-1.5 text-[10px] text-slate-400">Monthly partnership report</p><h1 className="text-2xl font-bold text-slate-900">Reports</h1></div><div className="flex gap-2"><button onClick={downloadCsv} disabled={!series.length} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-600 disabled:opacity-50"><Download size={15} />CSV</button><button onClick={() => window.print()} className="flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-[10px] font-bold text-white"><Printer size={15} />Print / PDF</button></div></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex h-16 items-center gap-3 border-b border-slate-100 px-4"><FileBarChart size={18} className="text-violet-600" /><div><h2 className="text-[13px] font-bold text-slate-900">Rolling 30-day report</h2><p className="mt-1 text-[9px] text-slate-400">{from} through {to}</p></div></div><div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">{[['Referral clicks','clicks'],['Unique visitors','unique_visitors'],['Verified registrations','registrations'],['Active referred','active_users']].map(([label,key]) => <div key={key} className="rounded-lg bg-slate-50 p-4"><p className="text-[10px] text-slate-400">{label}</p><strong className="mt-2 block text-xl text-slate-900">{total(key).toLocaleString()}</strong></div>)}</div><p className="px-4 pb-4 text-[10px] leading-5 text-slate-500">Registration counts are unique Firebase UIDs linked to a newly created account. Active referred users performed a successful streak check-in in the rolling 30-day period. PDF export uses the browser print dialog.</p></section>
    </>
  )
}
