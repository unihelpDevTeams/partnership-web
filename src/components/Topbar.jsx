import { useEffect, useRef } from 'react'
import { Bell, LogOut, Menu, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const searchRef = useRef(null)

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const initials = String(user?.displayName || user?.email || 'P').slice(0, 2).toUpperCase()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <button
        onClick={onMenu}
        aria-label="Open menu"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
      >
        <Menu size={20} />
      </button>

      <div className="flex h-9 max-w-80 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 text-slate-400 transition focus-within:border-violet-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-violet-100 sm:w-80 sm:flex-none">
        <Search size={16} className="shrink-0" />
        <input
          ref={searchRef}
          aria-label="Search"
          className="min-w-0 flex-1 border-0 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
          placeholder="Search campaigns, students..."
        />
        <kbd className="hidden h-5 place-items-center rounded border border-slate-200 bg-white px-1.5 text-[10px] font-medium text-slate-400 sm:grid">
          ⌘K
        </kbd>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={() => navigate('/notifications')}
          aria-label="Notifications"
          title="Notifications"
          className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        <div className="hidden items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/60 py-1 pl-1.5 pr-2 sm:flex">
          <div className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-[10px] font-bold text-white shadow-xs">
            {initials}
          </div>
          <div className="flex flex-col text-left leading-tight">
            <strong className="text-[11px] font-semibold text-slate-800">{user?.displayName || 'Partner'}</strong>
            <span className="text-[9px] text-slate-400">Administrator</span>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="ml-1 grid h-6 w-6 place-items-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </header>
  )
}
