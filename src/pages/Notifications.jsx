import { useEffect, useState } from 'react'
import { Bell, Check } from 'lucide-react'
import { getPartnerNotifications, markPartnerNotificationRead } from '../services/partnerApi'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [error, setError] = useState('')

  const load = async () => {
    const result = await getPartnerNotifications()
    setNotifications(result.notifications || [])
  }

  useEffect(() => {
    let active = true
    getPartnerNotifications().then((result) => { if (active) setNotifications(result.notifications || []) })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load notifications.') })
    return () => { active = false }
  }, [])

  const markRead = async (id) => {
    try {
      await markPartnerNotificationRead(id)
      await load()
    } catch (caught) {
      setError(caught.message || 'Unable to update notification.')
    }
  }

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Partnership updates</p><h1 className="text-2xl font-bold text-slate-900">Notifications</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex h-15 items-center gap-2 border-b border-slate-100 px-4"><Bell size={16} className="text-violet-600" /><h2 className="text-[13px] font-bold text-slate-900">Inbox</h2></div>{notifications.length ? notifications.map((item) => <article key={item.id} className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 last:border-0"><div className={`mt-1 h-2 w-2 shrink-0 rounded-full ${item.read_at ? 'bg-slate-200' : 'bg-violet-600'}`} /><div className="min-w-0 flex-1"><strong className="text-xs text-slate-800">{item.title}</strong><p className="mt-1 text-xs leading-5 text-slate-500">{item.body}</p><time className="mt-2 block text-[9px] text-slate-400">{new Date(item.created_at).toLocaleString()}</time></div>{!item.read_at ? <button onClick={() => markRead(item.id)} title="Mark as read" aria-label="Mark as read" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500"><Check size={15} /></button> : null}</article>) : <div className="grid min-h-40 place-items-center text-xs text-slate-400">No notifications yet.</div>}</section>
    </>
  )
}
