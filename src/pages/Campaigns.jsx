import { useEffect, useState } from 'react'
import { CalendarDays, Check, Megaphone } from 'lucide-react'
import { getPartnerCampaigns, joinPartnerCampaign } from '../services/partnerApi'

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState('')
  const [error, setError] = useState('')

  const loadCampaigns = async () => {
    const result = await getPartnerCampaigns()
    setCampaigns(result.campaigns || [])
  }

  useEffect(() => {
    let active = true
    getPartnerCampaigns().then((result) => { if (active) setCampaigns(result.campaigns || []) })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load campaigns.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const join = async (id) => {
    setJoining(id)
    setError('')
    try {
      await joinPartnerCampaign(id)
      await loadCampaigns()
    } catch (caught) {
      setError(caught.message || 'Unable to join this campaign.')
    } finally {
      setJoining('')
    }
  }

  const campaignDate = (value) => value ? new Date(value).toLocaleDateString() : 'No deadline'

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">UniHelp partnership campaigns</p><h1 className="text-2xl font-bold text-slate-900">Campaigns</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      {loading ? <section className="mt-6 grid gap-3 md:grid-cols-2"><div className="h-48 animate-pulse rounded-lg bg-white" /><div className="h-48 animate-pulse rounded-lg bg-white" /></section> : campaigns.length ? <section className="mt-6 grid gap-3 md:grid-cols-2">{campaigns.map((campaign) => {
        const status = campaign.participation_status
        const joined = status === 'approved' || status === 'pending'
        return <article key={campaign.id} className="rounded-lg border border-slate-200 bg-white p-5"><div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-700"><Megaphone size={18} /></div><div className="min-w-0 flex-1"><p className="text-[9px] font-bold uppercase text-violet-600">{campaign.category || 'Partner campaign'}</p><h2 className="mt-1 text-sm font-bold text-slate-900">{campaign.name}</h2></div><span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">{campaign.status}</span></div><p className="mt-4 text-xs leading-5 text-slate-600">{campaign.description || 'Details will be provided by the UniHelp campaign manager.'}</p>{Array.isArray(campaign.requirements) && campaign.requirements.length ? <div className="mt-4"><h3 className="text-[10px] font-bold text-slate-700">Requirements</h3><ul className="mt-2 list-inside list-disc space-y-1 text-[10px] text-slate-500">{campaign.requirements.map((requirement, index) => <li key={`${campaign.id}-requirement-${index}`}>{typeof requirement === 'string' ? requirement : requirement.text || requirement.title || 'Campaign requirement'}</li>)}</ul></div> : null}<div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="flex items-center gap-1.5 text-[10px] text-slate-500"><CalendarDays size={14} />Ends {campaignDate(campaign.ends_at)}</span>{joined ? <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700"><Check size={14} />{status === 'pending' ? 'Approval pending' : 'Joined'}</span> : <button disabled={joining === campaign.id} onClick={() => join(campaign.id)} className="h-8 rounded-lg bg-violet-600 px-3 text-[10px] font-bold text-white disabled:opacity-50">{joining === campaign.id ? 'Joining...' : campaign.requires_approval ? 'Request to join' : 'Join campaign'}</button>}</div></article>
      })}</section> : <section className="mt-6 grid min-h-64 place-items-center rounded-lg border border-slate-200 bg-white px-6 text-center"><div><div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-700"><Megaphone size={20} /></div><h2 className="mt-4 text-sm font-bold text-slate-800">No campaigns are open</h2><p className="mt-2 text-xs text-slate-500">Campaigns published by UniHelp will appear here with requirements and deadlines.</p></div></section>}
    </>
  )
}
