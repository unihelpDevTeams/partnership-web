import { CircleHelp, ChevronRight, LayoutDashboard, Megaphone, Settings, Store, UsersRound, WalletCards, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navItems = [
  { label: 'Overview', to: '/overview', icon: LayoutDashboard },
  { label: 'Campaigns', to: '/campaigns', icon: Megaphone, count: 3 },
  { label: 'Audience', to: '/audience', icon: UsersRound },
  { label: 'Marketplace', to: '/marketplace', icon: Store },
  { label: 'Payments', to: '/payments', icon: WalletCards },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open ? <button aria-label="Close menu" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/25 lg:hidden" /> : null}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-slate-200 bg-white px-3.5 py-5 transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-12 items-center gap-3 px-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-violet-600 text-sm font-bold text-white shadow-lg shadow-violet-200">
            <span className="grid h-6 w-6 place-items-center rounded-full border border-white/80">U</span>
          </div>
          <div className="min-w-0 flex-1"><p className="text-sm font-extrabold leading-none text-slate-900">UniHelp</p><p className="mt-1.5 text-[10px] text-slate-400">Partner Portal</p></div>
          <button onClick={onClose} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 lg:hidden"><X size={18} /></button>
        </div>

        <nav aria-label="Main navigation" className="mt-7">
          <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-wider text-slate-400">Workspace</p>
          {navItems.map(({ label, to, icon: Icon, count }) => (
            <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `relative mb-1 flex h-11 items-center gap-3 rounded-lg px-3 text-sm ${isActive ? 'bg-violet-50 font-bold text-violet-700 before:absolute before:-left-3.5 before:h-6 before:w-1 before:rounded-r before:bg-violet-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>{count ? <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-violet-100 px-1.5 text-[10px] text-violet-700">{count}</span> : null}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <button className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm text-slate-500 hover:bg-slate-50"><CircleHelp size={18} /><span>Help center</span></button>
          <button className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm text-slate-500 hover:bg-slate-50"><Settings size={18} /><span>Settings</span></button>
          <div className="mt-2 flex h-14 items-center gap-2 border-t border-slate-100 px-2">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-orange-400 text-sm font-bold text-white">C</div>
            <div className="min-w-0 flex-1"><p className="text-[11px] font-bold text-slate-800">Campus Hub</p><p className="mt-1 text-[9px] text-slate-400">Partner account</p></div>
            <ChevronRight size={16} className="text-slate-400" />
          </div>
        </div>
      </aside>
    </>
  )
}
