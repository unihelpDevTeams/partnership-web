import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, CalendarDays, CheckCircle2, ChevronDown, ClipboardList, Download, Loader2, Megaphone, RefreshCw, Search, UsersRound, X } from 'lucide-react'
import {
  createAdminAnnouncement, createAdminCampaign, getAdminApplications, getAdminCampaigns,
  getAdminOverview, getAdminPartners, reviewPartnerApplication, updateAdminCampaign, updateAdminPartner,
} from '../services/partnerApi'

const TABS = ['Applications', 'Partners', 'Campaigns', 'Announcements']
const FETCHERS = {
  Applications: [getAdminApplications, 'applications'],
  Partners: [getAdminPartners, 'partners'],
  Campaigns: [getAdminCampaigns, 'campaigns'],
}
const TONES = {
  approved: 'bg-emerald-50 text-emerald-700', active: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700', suspended: 'bg-red-50 text-red-700',
  additional_information_required: 'bg-orange-50 text-orange-800',
}
const field = 'mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-base font-normal text-slate-800 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:text-sm'
const btn = 'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40'
const primary = `${btn} bg-violet-600 text-white hover:bg-violet-700`
const ghost = `${btn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`
const card = 'rounded-xl border border-slate-200 bg-white'
const label = (value) => (value || 'unknown').replaceAll('_', ' ')
const matches = (query, ...values) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase())

export default function AdminDashboard() {
  const [tab, setTab] = useState('Applications')
  const [summary, setSummary] = useState({})
  const [records, setRecords] = useState({})
  const [loading, setLoading] = useState({})
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState('')
  const [toast, setToast] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState('')
  const [drafts, setDrafts] = useState({})
  const [campaign, setCampaign] = useState({ name: '', description: '', status: 'draft', requiresApproval: true })
  const [campaignFilter, setCampaignFilter] = useState('all')
  const [campaignQuery, setCampaignQuery] = useState('')
  const [announcement, setAnnouncement] = useState({ title: '', body: '' })
  const latest = useRef({})

  // Each tab keeps its own data, so a slow response cannot overwrite another tab.
  const load = useCallback(async (target) => {
    const request = (latest.current[target] || 0) + 1
    latest.current[target] = request
    setLoadError('')
    setLoading((s) => ({ ...s, [target]: true }))
    try {
      const [fetcher, key] = FETCHERS[target] || []
      const [overview, data] = await Promise.all([getAdminOverview(), fetcher?.()])
      if (latest.current[target] !== request) return
      setSummary(overview.data || {})
      if (key) setRecords((s) => ({ ...s, [target]: data[key] || [] }))
    } catch (caught) {
      setLoadError(caught.message || 'Unable to load admin records.')
    } finally {
      if (latest.current[target] === request) setLoading((s) => ({ ...s, [target]: false }))
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => load('Applications'), 0)
    return () => window.clearTimeout(timer)
  }, [load])

  useEffect(() => {
    if (!toast || toast.failed) return undefined
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])

  const changeTab = (next) => {
    setTab(next)
    setQuery('')
    setFilter('all')
    load(next)
  }

  const run = async (key, action, reload) => {
    setBusy(key)
    setToast(null)
    try {
      setToast({ text: await action() })
      await load(reload)
    } catch (caught) {
      setToast({ text: caught.message || 'That did not save. Try again.', failed: true })
    } finally {
      setBusy('')
    }
  }

  const setDraft = (id, key, value) => setDrafts((s) => ({ ...s, [id]: { ...s[id], [key]: value } }))

  const review = (app, status) => {
    const draft = drafts[app.id] || {}
    const submit = () => run(`${app.id}:${status}`, async () => {
      const result = await reviewPartnerApplication(app.id, {
        status,
        reviewNotes: draft.note ?? app.review_notes ?? '',
        ...(status === 'approved' ? { referralCode: draft.code ?? app.requested_referral_code ?? '', managerUid: (draft.uid || '').trim() } : {}),
      })
      return status === 'approved'
        ? `${app.full_name} approved with code ${result.partner?.referralCode || result.partner?.partnerCode}.`
        : `${app.full_name} marked ${label(status)}.`
    }, 'Applications')
    if (status === 'approved' || status === 'rejected') {
      setConfirm({ title: `${status === 'approved' ? 'Approve' : 'Reject'} ${app.full_name}?`, body: 'Check the referral code and reviewer note first. The applicant can see the note.', action: submit })
    } else submit()
  }

  const togglePartner = (partner) => {
    const status = partner.status === 'active' ? 'suspended' : 'active'
    const verb = status === 'active' ? 'Reactivate' : 'Suspend'
    setConfirm({
      title: `${verb} ${partner.display_name}?`,
      body: `Their account will be marked ${status}.`,
      action: () => run(partner.id, async () => {
        await updateAdminPartner(partner.id, { status })
        return `${partner.display_name} is now ${status}.`
      }, 'Partners'),
    })
  }

  const submitCampaign = (event) => {
    event.preventDefault()
    run('campaign', async () => {
      await createAdminCampaign({ ...campaign, name: campaign.name.trim() })
      setCampaign({ name: '', description: '', status: 'draft', requiresApproval: true })
      return 'Campaign saved.'
    }, 'Campaigns')
  }


  const changeCampaignStatus = (item, status) => {
    if (status === item.status) return
    run(`campaign:${item.id}`, async () => {
      await updateAdminCampaign(item.id, { status })
      return `${item.name} marked ${label(status)}.`
    }, 'Campaigns')
  }

  const submitAnnouncement = (event) => {
    event.preventDefault()
    setConfirm({
      title: 'Send to all active partners?',
      body: `“${announcement.title}” cannot be unsent from this page.`,
      action: () => run('announcement', async () => {
        const result = await createAdminAnnouncement(announcement)
        setAnnouncement({ title: '', body: '' })
        return `Announcement delivered to ${result.recipients} active partners.`
      }, 'Announcements'),
    })
  }

  const applications = records.Applications || []
  const partners = records.Partners || []
  const campaigns = records.Campaigns || []
  const visibleCampaigns = campaigns.filter((item) => (
    campaignFilter === 'all' || item.status === campaignFilter
  ) && matches(campaignQuery, item.name, item.description, item.category))
  const campaignStatuses = ['all', 'draft', 'scheduled', 'active', 'ended', 'cancelled']
  const source = tab === 'Applications' ? applications : partners
  const visibleApps = applications.filter((a) => (filter === 'all' || a.status === filter) && matches(query, a.full_name, a.email, a.organization_name, a.institution))
  const visiblePartners = partners.filter((p) => (filter === 'all' || p.status === filter) && matches(query, p.display_name, p.organization_name, p.partner_code))
  const statuses = [...new Set(source.map((item) => item.status))]
  const firstLoad = loading[tab] && !records[tab]

  const exportPartners = () => {
    // Prefix formula characters so spreadsheets treat names as text.
    const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
    const rows = [['Name', 'Organization', 'Category', 'Code', 'Registrations', 'Status'], ...visiblePartners.map((p) => [p.display_name, p.organization_name, p.category, p.partner_code, p.registrations, p.status])]
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
    link.download = 'unihelp-partners.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    setToast({ text: `Exported ${visiblePartners.length} partners.` })
  }

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Partnership admin</h1>
          <p className="text-sm text-slate-500">Review applications and manage partners.</p>
        </div>
        <button type="button" onClick={() => load(tab)} disabled={loading[tab]} className={ghost}>
          <RefreshCw size={14} className={loading[tab] ? 'animate-spin' : ''} /> Refresh
        </button>
      </header>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[['Applications', summary.applications], ['Pending review', summary.pending_applications], ['Active partners', summary.active_partners], ['Referred sign-ups', summary.attributed_registrations]].map(([name, value]) => (
          <article key={name} className={`${card} p-4`}>
            <p className="text-xs text-slate-500">{name}</p>
            <strong className="mt-1 block text-2xl tabular-nums text-slate-900">{value == null ? '–' : Number(value).toLocaleString()}</strong>
          </article>
        ))}
      </section>

      <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {TABS.map((item) => (
          <button key={item} type="button" aria-current={tab === item ? 'page' : undefined} onClick={() => changeTab(item)} className={`flex-1 shrink-0 rounded-lg px-4 py-2 text-xs font-bold ${tab === item ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500'}`}>{item}</button>
        ))}
      </nav>

      {loadError ? (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {loadError}<button type="button" onClick={() => load(tab)} className={ghost}>Try again</button>
        </div>
      ) : null}

      {tab === 'Applications' || tab === 'Partners' ? (
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-52 flex-1">
            <Search size={15} className="absolute left-3 top-4 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search" placeholder={tab === 'Partners' ? 'Search name or code' : 'Search name, email or school'} className={`${field} pl-9`} />
          </label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status" className={`${field} w-auto capitalize`}>
            <option value="all">All statuses ({source.length})</option>
            {statuses.map((s) => <option key={s} value={s}>{label(s)} ({source.filter((i) => i.status === s).length})</option>)}
          </select>
          {tab === 'Partners' ? <button type="button" onClick={exportPartners} disabled={!visiblePartners.length} className={ghost}><Download size={14} /> Export CSV</button> : null}
        </div>
      ) : null}

      {firstLoad ? <div role="status" aria-label="Loading" className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-100" />)}</div> : null}

      {!firstLoad && tab === 'Applications' ? (
        <section className="space-y-3">
          {visibleApps.map((app) => {
            const draft = drafts[app.id] || {}
            const open = openId === app.id
            const note = draft.note ?? app.review_notes ?? ''
            return (
              <article key={app.id} className={card}>
                <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? '' : app.id)} className="flex w-full items-center gap-3 p-4 text-left">
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-sm text-slate-900">{app.full_name}</strong>
                    <span className="block truncate text-xs capitalize text-slate-500">{label(app.category)}, received {new Date(app.created_at).toLocaleDateString()}</span>
                  </span>
                  <Badge status={app.status} />
                  <ChevronDown size={16} className={`shrink-0 text-slate-400 ${open ? 'rotate-180' : ''}`} />
                </button>
                {open ? (
                  <div className="space-y-4 border-t border-slate-100 p-4">
                    <p className="break-words text-xs text-slate-600">
                      <a href={`mailto:${app.email}`} className="text-violet-700 underline">{app.email}</a>, {app.phone}, {app.organization_name || app.institution || 'Individual'}
                    </p>
                    {app.logo_url || app.banner_url ? (
                      <div className="flex flex-wrap gap-3">
                        {app.logo_url ? <a href={app.logo_url} target="_blank" rel="noreferrer"><img src={app.logo_url} alt="Applicant logo" className="h-16 w-16 rounded-lg border object-contain" /></a> : null}
                        {app.banner_url ? <a href={app.banner_url} target="_blank" rel="noreferrer"><img src={app.banner_url} alt="Applicant banner" className="h-16 max-w-full rounded-lg border object-cover" /></a> : null}
                      </div>
                    ) : null}
                    <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{app.proposal}</p>
                    {app.applicant_response ? <p className="whitespace-pre-wrap rounded-lg bg-blue-50 p-3 text-sm text-blue-900"><strong className="block">Applicant response</strong>{app.applicant_response}</p> : null}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="text-xs font-bold text-slate-600">Referral code
                        <input value={draft.code ?? app.requested_referral_code ?? ''} onChange={(e) => setDraft(app.id, 'code', e.target.value.toUpperCase().replace(/\s/g, ''))} maxLength={32} placeholder="Leave blank to generate" className={field} />
                      </label>
                      <label className="text-xs font-bold text-slate-600">Manager Firebase UID
                        <input value={draft.uid || ''} onChange={(e) => setDraft(app.id, 'uid', e.target.value)} maxLength={128} placeholder="Defaults to your account" className={field} />
                      </label>
                    </div>
                    <label className="block text-xs font-bold text-slate-600">Note to applicant
                      <textarea value={note} onChange={(e) => setDraft(app.id, 'note', e.target.value)} rows={3} maxLength={4000} placeholder="Required when requesting information" className={field} />
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[['approved', 'Approve', primary], ['under_review', 'Mark under review', ghost], ['additional_information_required', 'Request information', ghost], ['rejected', 'Reject', `${btn} bg-red-50 text-red-700`]].map(([status, text, style]) => (
                        <button key={status} type="button" onClick={() => review(app, status)} disabled={Boolean(busy) || app.status === 'approved' || (status === 'additional_information_required' && !note.trim())} className={style}>
                          {busy === `${app.id}:${status}` ? <Loader2 size={14} className="animate-spin" /> : null}{text}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </article>
            )
          })}
          {!visibleApps.length ? <Empty icon={ClipboardList} text={applications.length ? 'Nothing matches. Clear the search or filter.' : 'New applications will appear here.'} /> : null}
        </section>
      ) : null}

      {!firstLoad && tab === 'Partners' ? (
        <section className="grid gap-3 md:grid-cols-2">
          {visiblePartners.map((partner) => (
            <article key={partner.id} className={`${card} min-w-0 p-4`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <strong className="block truncate text-sm text-slate-900">{partner.display_name}</strong>
                  <span className="block truncate text-xs capitalize text-slate-500">{partner.organization_name || 'Individual'}, {label(partner.category)}</span>
                </div>
                <Badge status={partner.status} />
              </div>
              <p className="mt-3 text-xs text-slate-600">Code <code className="font-bold">{partner.partner_code}</code>, {Number(partner.registrations || 0).toLocaleString()} registrations</p>
              <p className="mt-1 truncate text-xs text-slate-400">Manager: {partner.manager_uid || 'Unassigned'}</p>
              <button type="button" onClick={() => togglePartner(partner)} disabled={Boolean(busy)} className={`${ghost} mt-3`}>
                {busy === partner.id ? <Loader2 size={14} className="animate-spin" /> : null}{partner.status === 'active' ? 'Suspend' : 'Reactivate'}
              </button>
            </article>
          ))}
          {!visiblePartners.length ? <div className="md:col-span-2"><Empty icon={UsersRound} text={partners.length ? 'Nothing matches. Clear the search or filter.' : 'Approved partners will appear here.'} /></div> : null}
        </section>
      ) : null}

      {!firstLoad && tab === 'Campaigns' ? (
        <section className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['All campaigns', campaigns.length], ['Active', campaigns.filter((item) => item.status === 'active').length], ['Scheduled', campaigns.filter((item) => item.status === 'scheduled').length], ['Participants', campaigns.reduce((total, item) => total + Number(item.participants || 0), 0)]].map(([title, value]) => <article key={title} className={`${card} p-3`}><p className="text-[10px] text-slate-500">{title}</p><strong className="mt-1 block text-xl tabular-nums text-slate-900">{value.toLocaleString()}</strong></article>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-52 flex-1"><Search size={15} className="absolute left-3 top-3.5 text-slate-400" /><input value={campaignQuery} onChange={(event) => setCampaignQuery(event.target.value)} aria-label="Search campaigns" placeholder="Search campaigns" className={`${field} pl-9`} /></label>
            <div role="tablist" aria-label="Campaign status" className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
              {campaignStatuses.map((status) => { const count = status === 'all' ? campaigns.length : campaigns.filter((item) => item.status === status).length; return <button key={status} type="button" role="tab" aria-selected={campaignFilter === status} onClick={() => setCampaignFilter(status)} className={`shrink-0 rounded-md px-3 py-2 text-[10px] font-bold capitalize ${campaignFilter === status ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{label(status)} <span className="ml-1 text-[9px] opacity-60">{count}</span></button> })}
            </div>
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
          <form onSubmit={submitCampaign} className={`${card} space-y-3 p-4`}>
            <div><h2 className="text-sm font-bold">Create campaign</h2><p className="mt-1 text-[10px] text-slate-500">Publish a clear brief so partners know what to promote.</p></div>
            <input required aria-label="Campaign name" placeholder="Campaign name" value={campaign.name} onChange={(e) => setCampaign({ ...campaign, name: e.target.value })} className={field} />
            <input aria-label="Campaign category" placeholder="Category (optional)" value={campaign.category || ''} onChange={(e) => setCampaign({ ...campaign, category: e.target.value })} className={field} />
            <textarea aria-label="Description" placeholder="Description" rows={3} value={campaign.description} onChange={(e) => setCampaign({ ...campaign, description: e.target.value })} className={field} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1"><label className="text-[10px] font-bold text-slate-600">Starts<input type="datetime-local" value={campaign.startsAt || ''} onChange={(e) => setCampaign({ ...campaign, startsAt: e.target.value })} className={field} /></label><label className="text-[10px] font-bold text-slate-600">Ends<input type="datetime-local" value={campaign.endsAt || ''} onChange={(e) => setCampaign({ ...campaign, endsAt: e.target.value })} className={field} /></label></div>
            <select aria-label="Campaign status" value={campaign.status} onChange={(e) => setCampaign({ ...campaign, status: e.target.value })} className={field}>
              <option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="active">Active</option>
            </select>
            <label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={campaign.requiresApproval} onChange={(e) => setCampaign({ ...campaign, requiresApproval: e.target.checked })} />Require approval to join</label>
            <button disabled={Boolean(busy) || !campaign.name.trim()} className={`${primary} w-full`}>{busy === 'campaign' ? <Loader2 size={14} className="animate-spin" /> : null}Save campaign</button>
          </form>
          <div className="space-y-2">
            {visibleCampaigns.map((item) => (
              <article key={item.id} className={`${card} p-4`}>
                <div className="flex items-start gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-600"><Megaphone size={17} /></div><div className="min-w-0 flex-1"><strong className="block truncate text-sm text-slate-900">{item.name}</strong><span className="mt-1 block truncate text-xs capitalize text-slate-500">{item.category || 'General campaign'} · {Number(item.participants || 0).toLocaleString()} participants</span></div><Badge status={item.status} /></div>
                <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-600">{item.description || 'No campaign description provided.'}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3"><span className="flex items-center gap-1.5 text-[10px] text-slate-500"><CalendarDays size={13} />{item.starts_at ? new Date(item.starts_at).toLocaleDateString() : 'No start'} – {item.ends_at ? new Date(item.ends_at).toLocaleDateString() : 'No end'}</span><label className="sr-only" htmlFor={`campaign-status-${item.id}`}>Update {item.name} status</label><select id={`campaign-status-${item.id}`} value={item.status} disabled={Boolean(busy)} onChange={(event) => changeCampaignStatus(item, event.target.value)} className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[10px] font-bold capitalize text-slate-600 outline-none focus:border-violet-500"><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="active">Active</option><option value="ended">Ended</option><option value="cancelled">Cancelled</option></select></div>
              </article>
            ))}
            {!visibleCampaigns.length ? <Empty icon={Megaphone} text={campaigns.length ? 'No campaigns match this search or status.' : 'Create your first campaign with the form.'} /> : null}
          </div>
          </div>
        </section>
      ) : null}

      {tab === 'Announcements' ? (
        <form onSubmit={submitAnnouncement} className={`${card} max-w-2xl space-y-3 p-4`}>
          <h2 className="text-sm font-bold">Send to all active partners</h2>
          <input required aria-label="Title" placeholder="Announcement title" value={announcement.title} onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })} className={field} />
          <textarea required aria-label="Message" placeholder="Write your announcement" rows={6} value={announcement.body} onChange={(e) => setAnnouncement({ ...announcement, body: e.target.value })} className={field} />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">{announcement.body.length} characters</span>
            <button disabled={Boolean(busy) || !announcement.title.trim() || !announcement.body.trim()} className={primary}>{busy === 'announcement' ? <Loader2 size={14} className="animate-spin" /> : null}Send announcement</button>
          </div>
        </form>
      ) : null}

      {confirm ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" onKeyDown={(e) => e.key === 'Escape' && setConfirm(null)}>
          <div role="alertdialog" aria-modal="true" aria-label={confirm.title} className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="break-words text-base font-bold text-slate-900">{confirm.title}</h2>
            <p className="mt-2 break-words text-sm text-slate-600">{confirm.body}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" autoFocus onClick={() => setConfirm(null)} className={ghost}>Cancel</button>
              <button type="button" onClick={() => { confirm.action(); setConfirm(null) }} className={primary}>Confirm</button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div role={toast.failed ? 'alert' : 'status'} className={`fixed bottom-4 left-4 right-4 z-50 flex items-center gap-2 rounded-xl p-4 text-sm font-semibold text-white shadow-lg sm:left-auto sm:max-w-sm ${toast.failed ? 'bg-red-600' : 'bg-slate-900'}`}>
          {toast.failed ? <AlertCircle size={18} className="shrink-0" /> : <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />}
          <span className="flex-1">{toast.text}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setToast(null)}><X size={16} /></button>
        </div>
      ) : null}
    </div>
  )
}

function Badge({ status }) {
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${TONES[status] || 'bg-amber-50 text-amber-700'}`}>{label(status)}</span>
}

function Empty({ icon: Icon, text }) {
  return <div className="grid min-h-36 place-items-center rounded-xl border border-dashed border-slate-200 p-4 text-center"><div><Icon size={22} className="mx-auto text-slate-300" /><p className="mt-2 text-sm text-slate-500">{text}</p></div></div>
}
