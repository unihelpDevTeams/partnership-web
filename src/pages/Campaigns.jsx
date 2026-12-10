import { Megaphone } from 'lucide-react'

export default function Campaigns() {
  return (
    <><div><p className="mb-1.5 text-[10px] text-slate-400">Campaign workspace</p><h1 className="text-2xl font-bold text-slate-900">Campaigns</h1></div>
      <section className="mt-6 grid min-h-72 place-items-center rounded-lg border border-slate-200 bg-white px-6 text-center"><div><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-violet-50 text-violet-700"><Megaphone size={22} /></div><h2 className="mt-4 text-sm font-bold text-slate-800">Campaign management is not connected</h2><p className="mx-auto mt-2 max-w-md text-xs leading-5 text-slate-500">The mobile app and current backend do not expose partner campaign records or analytics yet. No sample performance figures are shown.</p></div></section></>
  )
}
