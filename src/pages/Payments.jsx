import { Landmark } from 'lucide-react'

export default function Payments() {
  return (
    <><div><p className="mb-1.5 text-[10px] text-slate-400">Financial activity</p><h1 className="text-2xl font-bold text-slate-900">Payments</h1></div>
      <section className="mt-6 grid min-h-72 place-items-center rounded-lg border border-slate-200 bg-white px-6 text-center"><div><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Landmark size={22} /></div><h2 className="mt-4 text-sm font-bold text-slate-800">Partner payouts are not connected</h2><p className="mx-auto mt-2 max-w-md text-xs leading-5 text-slate-500">The available revenue endpoint is global rather than partner-scoped, so payment totals and transactions are hidden until a secure partner payout API is available.</p></div></section></>
  )
}
