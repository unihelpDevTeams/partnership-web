import { useEffect, useRef, useState } from 'react'
import { Bell, LogOut, Menu, Moon, Search, Sun } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import Avatar from './Avatar'
import { applyTheme } from '../theme'

export default function Topbar({ onMenu }) {
  const { user, logout, partnerProfile } = useAuth()
  const navigate = useNavigate()
  const searchRef = useRef(null)
  const [theme, setTheme] = useState(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light')

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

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

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full min-w-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:gap-3 sm:px-6 lg:px-8">
      <button
        onClick={onMenu}
        aria-label="Open menu"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
      >
        <Menu size={20} />
      </button>

      <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 text-slate-400 transition focus-within:border-violet-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-violet-100 sm:max-w-80">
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

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <button
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          onClick={() => navigate('/notifications')}
          aria-label="Notifications"
          title="Notifications"
          className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        <div className=" hidden sm:flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/60 py-1 pl-1.5 pr-1.5">
          <button
            onClick={() => navigate('/settings')}
            title="Account settings"
            aria-label="Account settings"
            className="flex items-center gap-2.5"
          >
            <Avatar user={user} partnerProfile={partnerProfile} />
            <span className="hidden min-w-0 flex-col text-left leading-tight lg:flex">
              <strong className="max-w-40 truncate text-[11px] font-semibold text-slate-800">{user?.displayName || 'Partner'}</strong>
              <span className="text-[9px] text-slate-400">Administrator</span>
            </span>
          </button>
          <button
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="grid h-8 w-8 place-items-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  )
}
