import { useState } from 'react'
import { LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/useAuth'

export default function Settings() {
  const { user, role, partnerProfile, logout } = useAuth()
  const [busy, setBusy] = useState(false)

  const signOut = async () => {
    setBusy(true)
    try { await logout() } finally { setBusy(false) }
  }

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Identity and access</p><h1 className="text-2xl font-bold text-slate-900">Settings</h1></div>
      <section className="mt-6 max-w-2xl overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex items-center gap-3 border-b border-slate-100 p-4"><div className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{String(user?.displayName || user?.email || 'U').slice(0,2).toUpperCase()}</div><div><h2 className="text-sm font-bold text-slate-900">{user?.displayName || 'UniHelp user'}</h2><p className="mt-1 text-[10px] text-slate-400">{user?.email}</p></div></div><dl className="space-y-4 p-4 text-xs"><div className="flex justify-between gap-4"><dt className="text-slate-400">Portal role</dt><dd className="capitalize font-semibold text-slate-700">{role}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-400">Organization</dt><dd className="text-right font-semibold text-slate-700">{partnerProfile?.organization_name || 'UniHelp administrator'}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-400">Identity provider</dt><dd className="flex items-center gap-1 font-semibold text-slate-700"><ShieldCheck size={14} className="text-emerald-600" />UniHelp Firebase</dd></div></dl><div className="border-t border-slate-100 p-4"><button disabled={busy} onClick={signOut} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-[10px] font-bold text-slate-600 disabled:opacity-50"><LogOut size={15} />{busy ? 'Signing out...' : 'Sign out'}</button></div></section>
    </>
  )
}
