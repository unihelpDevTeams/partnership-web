import { useEffect, useState } from 'react'
import { LifeBuoy, Send } from 'lucide-react'
import { createPartnerSupport, getPartnerSupport } from '../services/partnerApi'

export default function Support() {
  const [tickets, setTickets] = useState([])
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    const result = await getPartnerSupport()
    setTickets(result.tickets || [])
  }

  useEffect(() => {
    let active = true
    getPartnerSupport().then((result) => { if (active) setTickets(result.tickets || []) })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load support.') })
    return () => { active = false }
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await createPartnerSupport({ subject, message })
      setSubject('')
      setMessage('')
      await load()
    } catch (caught) {
      setError(caught.message || 'Unable to send support request.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Partner services</p><h1 className="text-2xl font-bold text-slate-900">Support</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]"><form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-4"><div className="mb-4 flex items-center gap-2"><LifeBuoy size={17} className="text-violet-600" /><h2 className="text-[13px] font-bold">Contact partnership support</h2></div><label className="mb-3 block text-[10px] font-bold text-slate-600">Subject<input required maxLength={200} value={subject} onChange={(event) => setSubject(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal outline-none focus:border-violet-400" /></label><label className="block text-[10px] font-bold text-slate-600">Message<textarea required maxLength={5000} rows={5} value={message} onChange={(event) => setMessage(event.target.value)} className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 p-3 text-xs font-normal outline-none focus:border-violet-400" /></label><button disabled={busy} className="mt-3 flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-[10px] font-bold text-white disabled:opacity-50"><Send size={14} />{busy ? 'Sending...' : 'Submit request'}</button></form><article className="overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex h-15 items-center border-b border-slate-100 px-4"><h2 className="text-[13px] font-bold">Your support requests</h2></div>{tickets.length ? tickets.map((ticket) => <div key={ticket.id} className="border-b border-slate-100 px-4 py-3 last:border-0"><div className="flex items-center justify-between gap-3"><strong className="text-xs text-slate-800">{ticket.subject}</strong><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] capitalize text-slate-600">{ticket.status.replace('_', ' ')}</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">{ticket.message}</p>{ticket.admin_reply ? <p className="mt-2 rounded bg-violet-50 p-2 text-[10px] text-violet-800">{ticket.admin_reply}</p> : null}</div>) : <p className="p-8 text-center text-xs text-slate-400">No support requests yet.</p>}</article></section>
    </>
  )
}
