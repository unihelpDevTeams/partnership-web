import { CalendarDays, ChevronDown, Megaphone } from 'lucide-react'

export default function PageHeader({ eyebrow, title, action = 'New campaign' }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div><p className="mb-1.5 text-[10px] text-slate-400">{eyebrow}</p><h1 className="text-xl font-bold leading-tight text-slate-900 sm:text-2xl">{title}</h1></div>
      <div className="flex shrink-0 items-center gap-2">
        <button className="hidden h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-bold text-slate-600 sm:flex"><CalendarDays size={16} />Last 30 days<ChevronDown size={14} /></button>
        {action ? <button className="grid h-9 w-9 place-items-center rounded-lg bg-violet-600 text-white shadow-lg shadow-violet-100 sm:flex sm:w-auto sm:px-3" aria-label={action}><Megaphone size={16} /><span className="hidden text-[11px] font-bold sm:inline">{action}</span></button> : null}
      </div>
    </div>
  )
}
