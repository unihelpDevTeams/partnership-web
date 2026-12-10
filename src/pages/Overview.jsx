import { useEffect, useState } from 'react'
import { Activity, ArrowUpRight, Bell, Link2, Megaphone, MousePointerClick, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { useAuth } from '../context/useAuth'
import { fetchPartnerData } from '../services/partnerData'
import { getPartnerAnalytics, getPartnerCampaigns, getPartnerNotifications } from '../services/partnerApi'

export default function Overview() {
  const { user, partnerProfile } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([fetchPartnerData(), getPartnerAnalytics(), getPartnerCampaigns(), getPartnerNotifications()])
      .then(([partnerData, analytics, campaigns, notifications]) => {
        if (active) setData({ ...partnerData, series: analytics.series || [], campaigns: campaigns.campaigns || [], notifications: notifications.notifications || [] })
      })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load your partner dashboard.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const metrics = data?.metrics || {}
  const series = data?.series || []
  const maxRegistrations = Math.max(1, ...series.map((day) => Number(day.registrations || 0)))
  const displayName = user?.displayName?.split(' ')[0] || partnerProfile?.display_name?.split(' ')[0] || 'Partner'
  const number = (value) => Number(value || 0).toLocaleString()

  return (
    <>
      <PageHeader eyebrow={partnerProfile?.organization_name || user?.email || 'Partner workspace'} title={`Welcome, ${displayName}`} action="" />
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section aria-label="Verified referral metrics" className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={MousePointerClick} label="Referral clicks" value={loading ? '...' : number(metrics.clicks)} tone="coral" />
        <StatCard icon={UsersRound} label="Unique visitors" value={loading ? '...' : number(metrics.uniqueVisitors)} tone="blue" />
        <StatCard icon={Link2} label="Successful registrations" value={loading ? '...' : number(metrics.registrations)} tone="violet" />
        <StatCard icon={Activity} label="Active referred users (30d)" value={loading ? '...' : number(metrics.activeReferredUsers)} tone="green" />
      </section>

      <section className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(270px,.7fr)]">
        <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex h-17 items-center justify-between border-b border-slate-100 px-4"><div><h2 className="text-[13px] font-bold text-slate-900">Registration growth</h2><p className="mt-1 text-[9px] text-slate-400">Daily new accounts attributed to your links</p></div><Link to="/analytics" className="flex items-center gap-1 text-[10px] font-bold text-violet-600">Analytics<ArrowUpRight size={14} /></Link></div>
          {series.length ? <div className="px-4 pb-4 pt-5"><div className="flex h-40 items-end gap-1 border-b border-slate-100" role="img" aria-label="Daily attributed registrations chart">{series.map((day) => <div key={day.day} title={`${day.day}: ${day.registrations} registrations`} className="flex h-full min-w-1 flex-1 items-end"><div className="w-full rounded-t-sm bg-violet-500" style={{ height: `${Math.max(3, (Number(day.registrations || 0) / maxRegistrations) * 100)}%` }} /></div>)}</div><div className="mt-2 flex justify-between text-[9px] text-slate-400"><span>{series[0]?.day}</span><span>{series.at(-1)?.day}</span></div></div> : <div className="grid min-h-52 place-items-center px-6 text-center text-xs text-slate-400">{loading ? 'Loading verified registration activity...' : 'No attributed registrations in this reporting period.'}</div>}
        </article>

        <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex h-17 items-center justify-between border-b border-slate-100 px-4"><div><h2 className="text-[13px] font-bold text-slate-900">Referral conversion</h2><p className="mt-1 text-[9px] text-slate-400">Registrations divided by unique visitors</p></div><Link to="/referrals" aria-label="Open referral center" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500"><Link2 size={16} /></Link></div>
          <div className="px-4 py-5"><strong className="text-3xl text-slate-900">{loading ? '...' : `${Number(metrics.conversionRate || 0).toFixed(1)}%`}</strong><div className="mt-4 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Number(metrics.conversionRate || 0))}%` }} /></div><p className="mt-3 text-[10px] leading-5 text-slate-500">Only new UniHelp accounts verified against Firebase creation time are counted. Clicks alone never count as registrations.</p></div>
          <div className="border-t border-slate-100 px-4 py-3"><Link to="/referrals" className="text-[10px] font-bold text-violet-600">Open referral center</Link></div>
        </article>
      </section>

      <section className="mt-3 grid gap-3 lg:grid-cols-2">
        <article className="overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex h-15 items-center justify-between border-b border-slate-100 px-4"><h2 className="text-[13px] font-bold text-slate-900">Available campaigns</h2><Link to="/campaigns" className="text-[10px] font-bold text-violet-600">Browse campaigns</Link></div><div className="divide-y divide-slate-100">{data?.campaigns?.length ? data.campaigns.slice(0, 4).map((campaign) => <div key={campaign.id} className="flex items-center gap-3 px-4 py-3"><div className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 text-violet-700"><Megaphone size={16} /></div><div className="min-w-0 flex-1"><strong className="block truncate text-[11px] text-slate-800">{campaign.name}</strong><span className="mt-1 block text-[9px] text-slate-400">{campaign.participation_status || 'Available'}</span></div><ArrowUpRight size={15} className="text-slate-400" /></div>) : <p className="px-4 py-8 text-center text-xs text-slate-400">{loading ? 'Loading campaigns...' : 'No campaigns are currently open.'}</p>}</div></article>
        <article className="overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex h-15 items-center justify-between border-b border-slate-100 px-4"><h2 className="text-[13px] font-bold text-slate-900">Recent notifications</h2><Link to="/notifications" className="flex items-center gap-1 text-[10px] font-bold text-violet-600"><Bell size={13} />All notifications</Link></div><div className="divide-y divide-slate-100">{data?.notifications?.length ? data.notifications.slice(0, 4).map((item) => <div key={item.id} className="px-4 py-3"><strong className="block text-[11px] text-slate-800">{item.title}</strong><p className="mt-1 line-clamp-2 text-[10px] text-slate-500">{item.body}</p></div>) : <p className="px-4 py-8 text-center text-xs text-slate-400">{loading ? 'Loading notifications...' : 'No announcements yet.'}</p>}</div></article>
      </section>
    </>
  )
}
