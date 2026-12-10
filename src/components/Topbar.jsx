import { Bell, ChevronDown, Menu, Search } from 'lucide-react'
import { useAuth } from '../context/useAuth'

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth()
  return (
    <header className="sticky top-0 z-30 flex h-17 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button onClick={onMenu} aria-label="Open menu" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"><Menu size={20} /></button>
      <div className="flex h-9 max-w-72 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-slate-400 sm:w-72 sm:flex-none">
        <Search size={17} /><input aria-label="Search" className="min-w-0 flex-1 border-0 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400" placeholder="Search campaigns, students..." /><kbd className="hidden h-5 place-items-center rounded border border-slate-200 bg-white px-1.5 text-[9px] sm:grid">⌘ K</kbd>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <button aria-label="Notifications" className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500"><Bell size={19} /><span className="absolute right-1.7 top-1.5 h-1.5 w-1.5 rounded-full border border-white bg-red-500" /></button>
        <div className="hidden items-center gap-2 sm:flex">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-600">{String(user?.displayName || user?.email || 'P').slice(0, 2).toUpperCase()}</div>
          <button onClick={logout} title="Sign out" className="flex flex-col text-left"><strong className="text-[11px] text-slate-800">{user?.displayName || 'Partner'}</strong><span className="mt-0.5 text-[9px] text-slate-400">Administrator</span></button>
          <ChevronDown size={15} className="text-slate-400" />
        </div>
      </div>
    </header>
  )
}
