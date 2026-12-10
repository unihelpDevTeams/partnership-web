import { useEffect, useState } from 'react'
import { Check, Copy, Download, ExternalLink, Link2, Share2 } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { getPartnerDashboard, getPartnerReferral, getPartnerCampaigns } from '../services/partnerApi'

export default function ReferralCenter() {
  const [referral, setReferral] = useState(null)
  const [metrics, setMetrics] = useState(null)
  const [campaigns, setCampaigns] = useState([])
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([getPartnerReferral(), getPartnerDashboard(), getPartnerCampaigns()])
      .then(([link, dashboard, campaignData]) => {
        if (!active) return
        setReferral(link)
        setMetrics(dashboard.data)
        setCampaigns(campaignData.campaigns || [])
      })
      .catch((caught) => { if (active) setError(caught.message) })
    return () => { active = false }
  }, [])

  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Clipboard access is unavailable in this browser.')
    }
  }

  const share = async (url) => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Join UniHelp', url }) } catch (caught) {
        if (caught?.name !== 'AbortError') setError(caught.message || 'Unable to share this link.')
      }
    } else {
      await copy(url)
    }
  }

  const downloadQr = () => {
    const svg = document.querySelector('#partner-referral-qr svg')
    if (!svg) return
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' })
    const objectUrl = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = `${referral.referralCode}-referral-qr.svg`
    anchor.click()
    URL.revokeObjectURL(objectUrl)
  }

  const campaignUrl = (code) => {
    const url = new URL(referral.referralUrl)
    url.searchParams.set('ref', code)
    return url.toString()
  }

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Referral center</p><h1 className="text-2xl font-bold text-slate-900">Share your UniHelp link</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      <section className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,1fr)_260px]">
        <article className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-violet-700"><Link2 size={17} /><h2 className="text-sm font-bold text-slate-900">Your partner referral</h2></div>
          <p className="mt-5 text-[10px] font-bold uppercase text-slate-400">Referral code</p>
          <div className="mt-1 flex items-center justify-between gap-3"><strong className="text-xl tracking-wider text-slate-900">{referral?.referralCode || 'Loading...'}</strong><button disabled={!referral} onClick={() => copy(referral.referralCode)} aria-label="Copy referral code" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600"><Copy size={16} /></button></div>
          <p className="mt-5 text-[10px] font-bold uppercase text-slate-400">Referral URL</p>
          <div className="mt-1 flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2"><span className="min-w-0 flex-1 truncate text-xs text-slate-700">{referral?.referralUrl || 'Loading...'}</span><button disabled={!referral} onClick={() => copy(referral.referralUrl)} aria-label="Copy referral link" className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-white text-slate-600"><Copy size={15} /></button></div>
          <div className="mt-4 flex flex-wrap gap-2"><button disabled={!referral} onClick={() => share(referral.referralUrl)} className="flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-[11px] font-bold text-white"><Share2 size={15} />Share link</button><button disabled={!referral} onClick={downloadQr} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-[11px] font-bold text-slate-600"><Download size={15} />Download QR</button>{copied ? <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700"><Check size={14} />Copied</span> : null}</div>
          <p className="mt-4 text-[10px] leading-5 text-slate-500">Registrations count only when a new Firebase account is created and its profile is verified by the UniHelp backend. Existing accounts are not reassigned.</p>
        </article>
        <article className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-5"><div id="partner-referral-qr" className="rounded-lg bg-white p-3">{referral ? <QRCodeSVG value={referral.referralUrl} size={180} level="H" includeMargin /> : <div className="h-45 w-45 animate-pulse rounded bg-slate-100" />}</div><p className="mt-3 text-[10px] text-slate-500">Scan to open the referral link</p></article>
      </section>

      <section className="mt-3 grid gap-3 sm:grid-cols-3">{[['Clicks', metrics?.clicks], ['Unique visitors', metrics?.uniqueVisitors], ['Registrations', metrics?.registrations]].map(([label, value]) => <article key={label} className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-400">{label}</p><strong className="mt-2 block text-2xl text-slate-900">{value == null ? '...' : Number(value).toLocaleString()}</strong></article>)}</section>

      <section className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex h-15 items-center justify-between border-b border-slate-100 px-4"><div><h2 className="text-[13px] font-bold text-slate-900">Campaign referral links</h2><p className="mt-1 text-[9px] text-slate-400">Campaign links appear after approval where required.</p></div><ExternalLink size={16} className="text-slate-400" /></div>{campaigns.filter((campaign) => campaign.referral_code).length ? campaigns.filter((campaign) => campaign.referral_code).map((campaign) => <div key={campaign.id} className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-0"><div className="min-w-0 flex-1"><strong className="block truncate text-xs text-slate-800">{campaign.name}</strong><span className="mt-1 block truncate text-[10px] text-slate-500">{campaignUrl(campaign.referral_code)}</span></div><button onClick={() => copy(campaignUrl(campaign.referral_code))} aria-label={`Copy ${campaign.name} link`} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500"><Copy size={15} /></button></div>) : <p className="px-4 py-8 text-center text-xs text-slate-400">No approved campaign links yet.</p>}</section>
    </>
  )
}
