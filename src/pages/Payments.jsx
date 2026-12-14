import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Clock3, Landmark, RefreshCw } from 'lucide-react'
import { getPartnerPayments } from '../services/partnerApi'

const money = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(Number(value || 0))
const date = (value) => value ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(new Date(value)) : '—'

export default function Payments() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setData(await getPartnerPayments()) } catch (caught) { setError(caught.message || 'Unable to load payment tracking.') } finally { setLoading(false) }
  }
  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [])
  const summary = data?.summary || {}
  const payments = useMemo(() => Array.isArray(data?.payments) ? data.payments : [], [data])
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="mb-1.5 text-[10px] text-slate-400">Referral earnings</p><h1 className="text-2xl font-bold text-slate-900">Payment tracking</h1><p className="mt-1 text-xs text-slate-500">Earn 15% when a user you referred pays for Premium.</p></div><button onClick={load} disabled={loading} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-600 disabled:opacity-50"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} />Refresh</button></div>
    {error ? <div role="alert" className="mt-5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"><AlertCircle size={16} />{error}</div> : null}
    <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[['Total earned', money(summary.total), Landmark], ['Pending payout', money(summary.pending), Clock3], ['Paid out', money(summary.paid), CheckCircle2], ['Premium payments', summary.transactions || 0, Landmark]].map(([label, value, Icon]) => <article key={label} className="rounded-lg border border-slate-200 bg-white p-4"><div className="flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p><Icon size={17} className="text-violet-600" /></div><p className="mt-3 text-xl font-bold text-slate-900">{loading ? '…' : value}</p></article>)}</section>
    <section className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="border-b border-slate-100 px-4 py-4"><h2 className="text-sm font-bold text-slate-900">Commission history</h2><p className="mt-1 text-[10px] text-slate-500">Each row is one verified Premium transaction. Repeated verification cannot duplicate earnings.</p></div>{loading ? <p className="p-10 text-center text-xs text-slate-400">Loading payment history…</p> : payments.length ? <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-400"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Referral code</th><th className="px-4 py-3">Subscription</th><th className="px-4 py-3">Your 15%</th><th className="px-4 py-3">Status</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment.id || payment.transaction_id} className="border-t border-slate-100"><td className="px-4 py-3 text-slate-500">{date(payment.created_at)}</td><td className="px-4 py-3 font-mono text-[11px] text-slate-700">{payment.referral_code}</td><td className="px-4 py-3 text-slate-600">{money(payment.subscription_amount)}</td><td className="px-4 py-3 font-bold text-emerald-700">{money(payment.commission_amount)}</td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-[9px] font-bold capitalize ${payment.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{payment.status}</span></td></tr>)}</tbody></table></div> : <div className="p-10 text-center"><Landmark className="mx-auto text-slate-300" size={26} /><p className="mt-3 text-xs font-bold text-slate-600">No Premium commissions yet</p><p className="mt-1 text-[10px] text-slate-400">When someone joins with your referral code and completes a Premium payment, the 15% commission will appear here.</p></div>}</section>
  </>
}
