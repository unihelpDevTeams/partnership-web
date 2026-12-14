import { useEffect, useState } from 'react'
import { ClipboardList, Image, Megaphone, UsersRound } from 'lucide-react'
import {
  createAdminAnnouncement,
  createAdminCampaign,
  getAdminApplications,
  getAdminCampaigns,
  getAdminOverview,
  getAdminPartners,
  reviewPartnerApplication,
  updateAdminPartner,
} from '../services/partnerApi'

const tabs = ['Applications', 'Partners', 'Campaigns', 'Announcements']

export default function AdminDashboard() {
  const [tab, setTab] = useState('Applications')
  const [summary, setSummary] = useState(null)
  const [applications, setApplications] = useState([])
  const [partners, setPartners] = useState([])
  const [campaigns, setCampaigns] = useState([])
  const [busy, setBusy] = useState('')
  const [loadingTab, setLoadingTab] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reviewNotes, setReviewNotes] = useState({})
  const [approvalDetails, setApprovalDetails] = useState({})
  const [campaignForm, setCampaignForm] = useState({ name: '', description: '', status: 'draft', requiresApproval: true })
  const [announcementForm, setAnnouncementForm] = useState({ title: '', body: '' })

  const loadTab = async (target = tab) => {
    setError('')
    const overview = await getAdminOverview()
    setSummary(overview.data)
    if (target === 'Applications') setApplications((await getAdminApplications()).applications || [])
    if (target === 'Partners') setPartners((await getAdminPartners()).partners || [])
    if (target === 'Campaigns') setCampaigns((await getAdminCampaigns()).campaigns || [])
  }

  useEffect(() => {
    let active = true
    Promise.all([getAdminOverview(), getAdminApplications()]).then(([overview, appData]) => {
      if (!active) return
      setSummary(overview.data)
      setApplications(appData.applications || [])
    }).catch((caught) => { if (active) setError(caught.message || 'Admin access or API unavailable.') }).finally(() => { if (active) setLoadingTab(false) })
    return () => { active = false }
  }, [])

  const changeTab = async (next) => {
    setTab(next)
    setError('')
    setNotice('')
    setLoadingTab(true)
    try {
      if (next === 'Applications') setApplications((await getAdminApplications()).applications || [])
      if (next === 'Partners') setPartners((await getAdminPartners()).partners || [])
      if (next === 'Campaigns') setCampaigns((await getAdminCampaigns()).campaigns || [])
    } catch (caught) { setError(caught.message || 'Unable to load admin records.') } finally { setLoadingTab(false) }
  }

  const review = async (application, status) => {
    setBusy(application.id)
    setError('')
    setNotice('')
    try {
      const details = approvalDetails[application.id] || {}
      const result = await reviewPartnerApplication(application.id, {
        status,
        reviewNotes: reviewNotes[application.id] || '',
        ...(status === 'approved' ? { referralCode: details.referralCode || '', managerUid: details.managerUid || '' } : {}),
      })
      setNotice(status === 'approved'
        ? `${application.full_name} approved with referral code ${result.partner?.referralCode || result.partner?.partnerCode}.`
        : status === 'additional_information_required'
          ? `Information request sent to ${application.full_name}.`
          : `Application marked ${status.replaceAll('_', ' ')}.`)
      await loadTab('Applications')
    } catch (caught) { setError(caught.message || 'Unable to review application.') } finally { setBusy('') }
  }

  const togglePartner = async (partner) => {
    const status = partner.status === 'active' ? 'suspended' : 'active'
    setBusy(partner.id)
    try {
      await updateAdminPartner(partner.id, { status })
      await loadTab('Partners')
    } catch (caught) { setError(caught.message || 'Unable to update partner.') } finally { setBusy('') }
  }

  const submitCampaign = async (event) => {
    event.preventDefault()
    setBusy('campaign')
    try {
      await createAdminCampaign(campaignForm)
      setCampaignForm({ name: '', description: '', status: 'draft', requiresApproval: true })
      setNotice('Campaign saved.')
      await loadTab('Campaigns')
    } catch (caught) { setError(caught.message || 'Unable to save campaign.') } finally { setBusy('') }
  }

  const submitAnnouncement = async (event) => {
    event.preventDefault()
    setBusy('announcement')
    try {
      const result = await createAdminAnnouncement(announcementForm)
      setNotice(`Announcement delivered to ${result.recipients} active partners.`)
      setAnnouncementForm({ title: '', body: '' })
    } catch (caught) { setError(caught.message || 'Unable to publish announcement.') } finally { setBusy('') }
  }

  const metrics = summary || {}

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Restricted workspace</p><h1 className="text-2xl font-bold text-slate-900">Partnership Administration</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      {notice ? <div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">{notice}</div> : null}
      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[['Applications', metrics.applications], ['Pending review', metrics.pending_applications], ['Active partners', metrics.active_partners], ['Attributed registrations', metrics.attributed_registrations]].map(([label, value]) => <article key={label} className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-400">{label}</p><strong className="mt-2 block text-2xl text-slate-900">{value == null ? '...' : Number(value).toLocaleString()}</strong></article>)}</section>
      <div role="tablist" aria-label="Admin sections" className="mt-6 flex gap-1 overflow-x-auto border-b border-slate-200">{tabs.map((item) => <button key={item} role="tab" aria-selected={tab === item} onClick={() => changeTab(item)} className={`shrink-0 border-b-2 px-4 py-3 text-xs font-bold transition-colors ${tab === item ? 'border-violet-600 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{item}</button>)}</div>

      {tab === 'Applications' ? <section className="mt-4 space-y-3" aria-live="polite">{loadingTab ? <div role="status" className="rounded-lg border border-slate-200 bg-white px-4 py-8 text-center text-xs text-slate-500">Loading applications...</div> : applications.length ? applications.map((application) => {
        const details = approvalDetails[application.id] || {}
        return <article key={application.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase text-violet-600">{application.category.replaceAll('_', ' ')}</p><h2 className="mt-1 text-base font-bold text-slate-900">{application.full_name}</h2><p className="mt-1 text-xs text-slate-500">{application.email} · {application.organization_name || application.institution || 'Individual'} · {application.phone}</p><p className="mt-1 text-[10px] text-slate-400">Received {new Date(application.created_at).toLocaleDateString()}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${application.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : application.status === 'rejected' ? 'bg-red-50 text-red-700' : application.status === 'additional_information_required' ? 'bg-orange-50 text-orange-800' : 'bg-amber-50 text-amber-700'}`}>{application.status.replaceAll('_', ' ')}</span></div>
          {application.logo_url || application.banner_url ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{application.logo_url ? <a href={application.logo_url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 p-2"><img src={application.logo_url} alt={`${application.full_name} logo`} className="h-14 w-14 rounded-md object-cover" /><span className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600"><Image size={13} />Organization logo</span></a> : null}{application.banner_url ? <a href={application.banner_url} target="_blank" rel="noreferrer" className="relative aspect-[16/5] overflow-hidden rounded-lg border border-slate-200"><img src={application.banner_url} alt={`${application.full_name} banner`} className="h-full w-full object-cover" /></a> : null}</div> : null}
          <div className="mt-4 rounded-lg bg-slate-50 p-3"><p className="mb-1 text-[10px] font-bold uppercase text-slate-400">Proposal</p><p className="whitespace-pre-wrap text-xs leading-5 text-slate-700">{application.proposal}</p></div>
          {application.applicant_response ? <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs text-blue-900"><strong>Applicant response</strong><p className="mt-1 whitespace-pre-wrap leading-5">{application.applicant_response}</p></div> : null}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-[10px] font-bold text-slate-600">Referral code {application.requested_referral_code ? <span className="font-normal text-emerald-700">Applicant requested {application.requested_referral_code}</span> : null}<input value={details.referralCode ?? application.requested_referral_code ?? ''} onChange={(event) => setApprovalDetails((current) => ({ ...current, [application.id]: { ...current[application.id], referralCode: event.target.value.toUpperCase() } }))} placeholder={application.requested_referral_code ? 'Applicant request; edit to override' : 'Leave blank to generate'} maxLength={32} className="mt-1 block h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal uppercase" /></label>
            <label className="text-[10px] font-bold text-slate-600">Partner manager Firebase UID <input value={details.managerUid || ''} onChange={(event) => setApprovalDetails((current) => ({ ...current, [application.id]: { ...current[application.id], managerUid: event.target.value } }))} placeholder="Defaults to your account" maxLength={128} className="mt-1 block h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal" /></label>
          </div>
          <label className="mt-4 block text-[10px] font-bold text-slate-700">Reviewer note <span className="font-normal text-slate-400">Shown to the applicant</span><textarea value={reviewNotes[application.id] ?? application.review_notes ?? ''} onChange={(event) => setReviewNotes((current) => ({ ...current, [application.id]: event.target.value }))} rows={3} maxLength={4000} placeholder="Add context for your decision, or specify the information required." className="mt-1 block w-full rounded-lg border border-slate-200 p-3 text-xs font-normal outline-none focus:border-violet-400" /></label>
          <div className="mt-3 flex flex-wrap gap-2">{[['under_review', 'Mark under review'], ['additional_information_required', 'Request information'], ['approved', 'Approve'], ['rejected', 'Reject']].map(([status, label]) => <button key={status} disabled={busy === application.id || (status === 'additional_information_required' && !(reviewNotes[application.id] ?? application.review_notes ?? '').trim())} onClick={() => review(application, status)} className={`h-9 rounded-lg px-3 text-[10px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${status === 'approved' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : status === 'rejected' ? 'bg-red-50 text-red-700 hover:bg-red-100' : status === 'additional_information_required' ? 'bg-orange-600 text-white hover:bg-orange-700' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{busy === application.id ? 'Saving...' : label}</button>)}</div>
        </article>
      }) : <EmptyState icon={ClipboardList} text="No partnership applications." />}</section> : null}

      {tab === 'Partners' ? <section className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white"><div className="min-w-[700px]"><div className="grid h-10 grid-cols-[1.4fr_1.3fr_1fr_.7fr_.7fr] items-center px-4 text-[9px] font-bold text-slate-400"><span>Partner</span><span>Category</span><span>Referral code</span><span>Registrations</span><span>Status</span></div>{partners.map((partner) => <div key={partner.id} className="grid min-h-14 grid-cols-[1.4fr_1.3fr_1fr_.7fr_.7fr] items-center border-t border-slate-100 px-4 text-[10px]"><div className="min-w-0"><strong className="block truncate text-slate-800">{partner.display_name}</strong><span className="block truncate text-slate-400">{partner.organization_name || 'Individual'}</span><span className="block truncate text-[9px] text-slate-400">Manager: {partner.manager_uid || 'Unassigned'}</span></div><span className="capitalize text-slate-500">{partner.category.replaceAll('_',' ')}</span><code>{partner.partner_code}</code><span>{Number(partner.registrations).toLocaleString()}</span><button disabled={busy === partner.id} onClick={() => togglePartner(partner)} className={`w-fit rounded-md px-2 py-1 text-[9px] font-bold ${partner.status === 'active' ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>{partner.status === 'active' ? 'Suspend' : 'Reactivate'}</button></div>)}</div>{!partners.length ? <EmptyState icon={UsersRound} text="No partners found." /> : null}</section> : null}

      {tab === 'Campaigns' ? <section className="mt-4 grid gap-3 lg:grid-cols-[320px_1fr]"><form onSubmit={submitCampaign} className="h-fit rounded-lg border border-slate-200 bg-white p-4"><h2 className="mb-3 text-sm font-bold">Create campaign</h2><input required value={campaignForm.name} onChange={(event) => setCampaignForm((current) => ({ ...current, name: event.target.value }))} placeholder="Campaign name" className="mb-2 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs" /><textarea value={campaignForm.description} onChange={(event) => setCampaignForm((current) => ({ ...current, description: event.target.value }))} placeholder="Description" rows={3} className="mb-2 w-full rounded-lg border border-slate-200 p-3 text-xs" /><select value={campaignForm.status} onChange={(event) => setCampaignForm((current) => ({ ...current, status: event.target.value }))} className="mb-2 h-9 w-full rounded-lg border border-slate-200 px-2 text-xs"><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="active">Active</option></select><label className="flex items-center gap-2 text-[10px] text-slate-600"><input type="checkbox" checked={campaignForm.requiresApproval} onChange={(event) => setCampaignForm((current) => ({ ...current, requiresApproval: event.target.checked }))} />Require approval to join</label><button disabled={busy === 'campaign'} className="mt-4 h-9 w-full rounded-lg bg-violet-600 text-xs font-bold text-white disabled:opacity-50">Save campaign</button></form><div className="space-y-2">{campaigns.map((campaign) => <article key={campaign.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4"><Megaphone size={18} className="text-violet-600" /><div className="min-w-0 flex-1"><strong className="block text-xs text-slate-800">{campaign.name}</strong><span className="text-[10px] capitalize text-slate-400">{campaign.status} · {campaign.participants} participants</span></div></article>)}{!campaigns.length ? <EmptyState icon={Megaphone} text="No campaigns created." /> : null}</div></section> : null}

      {tab === 'Announcements' ? <form onSubmit={submitAnnouncement} className="mt-4 max-w-2xl rounded-lg border border-slate-200 bg-white p-4"><h2 className="mb-3 text-sm font-bold">Send to all active partners</h2><input required value={announcementForm.title} onChange={(event) => setAnnouncementForm((current) => ({ ...current, title: event.target.value }))} placeholder="Announcement title" className="mb-3 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs" /><textarea required rows={5} value={announcementForm.body} onChange={(event) => setAnnouncementForm((current) => ({ ...current, body: event.target.value }))} placeholder="Write your announcement" className="w-full rounded-lg border border-slate-200 p-3 text-xs" /><button disabled={busy === 'announcement'} className="mt-3 h-9 rounded-lg bg-violet-600 px-4 text-xs font-bold text-white disabled:opacity-50">Publish announcement</button></form> : null}
    </>
  )
}

function EmptyState({ icon: Icon, text }) {
  return <div className="grid min-h-36 place-items-center rounded-lg border border-dashed border-slate-200 bg-white text-center"><div><Icon size={20} className="mx-auto text-slate-300" /><p className="mt-2 text-xs text-slate-400">{text}</p></div></div>
}
