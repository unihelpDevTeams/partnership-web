import { Award, Bell, ChartNoAxesCombined, ChevronRight, FileBarChart, Gift, Handshake, HelpCircle, LayoutDashboard, LogOut, Megaphone, PackageOpen, Settings, ShieldCheck, Store, UsersRound, WalletCards, X, QrCode } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import logo from '../assets/images/icon-square.png'
import { useAuth } from '../context/useAuth'
import Avatar from './Avatar'

const navItems = [
  { label: 'Overview', to: '/overview', icon: LayoutDashboard },
  { label: 'My Partnership', to: '/partnership', icon: Handshake },
  { label: 'Referral Center', to: '/referrals', icon: QrCode },
  { label: 'Analytics', to: '/analytics', icon: ChartNoAxesCombined },
  { label: 'Campaigns', to: '/campaigns', icon: Megaphone, count: 3 },
  { label: 'Audience', to: '/audience', icon: UsersRound },
  { label: 'Promotional Materials', to: '/materials', icon: PackageOpen },
  { label: 'Reports', to: '/reports', icon: FileBarChart },
  { label: 'Achievements', to: '/achievements', icon: Award },
  { label: 'Resources', to: '/resources', icon: Gift },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Support', to: '/support', icon: HelpCircle },
  { label: 'Marketplace', to: '/marketplace', icon: Store },
  { label: 'Payments', to: '/payments', icon: WalletCards },
  { label: 'Settings', to: '/settings', icon: Settings },
]

export default function Sidebar({ open, onClose }) {
  const { role, partnerProfile, user, logout } = useAuth()
  const displayName = partnerProfile?.display_name || partnerProfile?.full_name || user?.displayName || 'Partner'
  const organization = partnerProfile?.organization_name || partnerProfile?.institution || ''
  const roleLabel = role === 'admin' ? 'Administrator' : role === 'applicant' ? 'Applicant' : 'Partner account'
  const profilePath = role === 'admin' ? '/admin' : role === 'applicant' ? '/application-status' : '/partnership'
  const visibleNavItems = role === 'admin' ? [] : navItems
  return (
    <>
      {open ? <button aria-label="Close menu" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-xs transition-opacity lg:hidden" /> : null}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-slate-200/80 bg-white/95 px-3.5 py-5 backdrop-blur-md transition-transform duration-200 ease-out lg:translate-x-0 ${open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
        <div className="flex h-12 items-center gap-3 px-2">
          <img src={logo} alt="UniHelp Logo" className="h-9 w-9" />
          <div className="min-w-0 flex-1"><p className="text-sm font-extrabold leading-none text-slate-900">UniHelp</p><p className="mt-1.5 text-[10px] text-slate-400">Partner Portal</p></div>
          <button onClick={onClose} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 lg:hidden"><X size={18} /></button>
        </div>

        <nav aria-label="Main navigation" className="mt-7 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin]">
          <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-wider text-slate-400">{role === 'admin' ? 'Administration' : 'Workspace'}</p>
          {visibleNavItems.map(({ label, to, icon: Icon, count }) => (
            <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `relative mb-1 flex h-11 items-center gap-3 rounded-lg px-3 text-sm transition-all duration-150 ${isActive ? 'bg-violet-50/90 font-bold text-violet-700 shadow-2xs before:absolute before:-left-3.5 before:h-6 before:w-1 before:rounded-r before:bg-violet-600' : 'text-slate-500 hover:translate-x-0.5 hover:bg-slate-50 hover:text-slate-900'}`}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>{count ? <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-violet-100 px-1.5 text-[10px] text-violet-700">{count}</span> : null}
            </NavLink>
          ))}
          {role === 'admin' ? (
            <>
              <NavLink to="/admin" onClick={onClose} className={({ isActive }) => `relative mb-1 mt-2 flex h-11 items-center gap-3 rounded-lg px-3 text-sm transition-all duration-150 ${isActive ? 'bg-violet-50/90 font-bold text-violet-700 shadow-2xs' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}><ShieldCheck size={18} /><span>Admin</span></NavLink>
              <NavLink to="/materials" onClick={onClose} className={({ isActive }) => `relative mb-1 flex h-11 items-center gap-3 rounded-lg px-3 text-sm transition-all duration-150 ${isActive ? 'bg-violet-50/90 font-bold text-violet-700 shadow-2xs' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}><PackageOpen size={18} /><span>Promotional Materials</span></NavLink>
            </>
          ) : null}
        </nav>

        <div className="mt-auto shrink-0">
          <div className="mt-2 flex items-center gap-2 border-t border-slate-100 px-2 pt-2">
            <NavLink to={profilePath} onClick={onClose} aria-label={`Open ${displayName}'s profile`} className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-2 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-violet-600">
              <Avatar user={user} partnerProfile={partnerProfile} size="h-9 w-9" textClass="text-sm" rounded="rounded-lg" />
              <div className="min-w-0 flex-1" title={organization || partnerProfile?.email || user?.email || displayName}>
                <p className="truncate text-[11px] font-bold text-slate-800">{displayName}</p>
                <p className="mt-1 truncate text-[9px] text-slate-400">{organization || partnerProfile?.email || user?.email || roleLabel}</p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-slate-400" />
            </NavLink>
            <button
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
