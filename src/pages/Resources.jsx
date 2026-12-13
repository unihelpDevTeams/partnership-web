import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, FileText, Link2, Sparkles } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useAuth } from '../context/useAuth'
import { getPartnerMaterials } from '../services/partnerApi'

const FLYER_TEMPLATES = [
  {
    id: 'campus-blue',
    name: 'Campus Blue',
    headlineTop: 'HAVE YOU DOWNLOADED',
    headlineAccent: 'UNIHELP YET?',
    subhead: 'Your campus. Your tools. One app.',
    bg: '#f8fafc',
    bgEnd: '#e2e8f0',
    titleColor: '#0f172a',
    accentColor: '#1d4ed8',
    subColor: '#475569',
    pillBg: '#eff6ff',
    pillText: '#1e3a8a',
    footerBg: '#0f172a',
    footerText: '#ffffff',
  },
  {
    id: 'midnight-violet',
    name: 'Midnight Violet',
    headlineTop: 'STUDY SMARTER.',
    headlineAccent: 'ACHIEVE MORE.',
    subhead: 'Built for university students.',
    bg: '#312e81',
    bgEnd: '#6d28d9',
    titleColor: '#ffffff',
    accentColor: '#c4b5fd',
    subColor: '#e0e7ff',
    pillBg: 'rgba(255,255,255,0.14)',
    pillText: '#ffffff',
    footerBg: '#1e1b4b',
    footerText: '#ffffff',
  },
  {
    id: 'emerald-campus',
    name: 'Emerald Campus',
    headlineTop: 'YOUR CAMPUS.',
    headlineAccent: 'ONE SMART APP.',
    subhead: 'Ace your exams with UniHelp.',
    bg: '#ecfdf5',
    bgEnd: '#d1fae5',
    titleColor: '#064e3b',
    accentColor: '#059669',
    subColor: '#047857',
    pillBg: '#ffffff',
    pillText: '#065f46',
    footerBg: '#064e3b',
    footerText: '#ffffff',
  },
]

const FLYER_FEATURES = ['AI Tutor', 'Past Questions', 'GPA Tracker', 'CBT Practice']

export default function Resources() {
  const { partnerProfile } = useAuth()
  const [materials, setMaterials] = useState([])
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState('')
  const [templateId, setTemplateId] = useState(FLYER_TEMPLATES[0].id)
  const qrWrapRef = useRef(null)

  const activeTemplate = FLYER_TEMPLATES.find((t) => t.id === templateId) || FLYER_TEMPLATES[0]

  const referralCode = partnerProfile?.referral_code || partnerProfile?.code || 'UNIHELP10'
  const referralLink = `https://myunihelp.com.ng/?ref=${encodeURIComponent(referralCode)}`

  const captions = [
    {
      id: 'whatsapp',
      label: 'WhatsApp Status / DM',
      text: `Struggling with past questions or formulas? I use UniHelp to study faster. Join with my link & code ${referralCode}: ${referralLink}`,
    },
    {
      id: 'social',
      label: 'Instagram / X Post',
      text: `Study smarter with UniHelp! Past Questions, Formula Hub & Campus Chat all in one app. Sign up with code ${referralCode}: ${referralLink}`,
    },
    {
      id: 'group',
      label: 'Department / Course Group',
      text: `Hey everyone! If you need past questions, study streaks, and formula sheets for exams, check out UniHelp: ${referralLink} (Code: ${referralCode})`,
    },
  ]

  useEffect(() => {
    let active = true
    getPartnerMaterials()
      .then((result) => {
        if (active) setMaterials(result.materials || [])
      })
      .catch((caught) => {
        if (active) setError(caught.message || 'Unable to load resources.')
      })
    const downloadFlyerPng = () => {
    const svg = qrWrapRef.current?.querySelector('svg')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1350
      const ctx = canvas.getContext('2d')

      const grad = ctx.createLinearGradient(0, 0, 1080, 1350)
      grad.addColorStop(0, activeTemplate.bg)
      grad.addColorStop(1, activeTemplate.bgEnd)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 1080, 1350)

      ctx.fillStyle = activeTemplate.accentColor
      ctx.font = '800 32px Inter, system-ui, sans-serif'
      ctx.fillText('UNIHELP', 84, 120)

      ctx.fillStyle = activeTemplate.titleColor
      ctx.font = '900 66px Inter, system-ui, sans-serif'
      ctx.fillText(activeTemplate.headlineTop, 84, 230)
      ctx.fillStyle = activeTemplate.accentColor
      ctx.fillText(activeTemplate.headlineAccent, 84, 310)

      ctx.fillStyle = activeTemplate.subColor
      ctx.font = '600 30px Inter, system-ui, sans-serif'
      ctx.fillText(activeTemplate.subhead, 84, 375)

      FLYER_FEATURES.forEach((feat, idx) => {
        const y = 450 + idx * 104
        ctx.fillStyle = activeTemplate.id === 'midnight-violet' ? 'rgba(255,255,255,0.14)' : activeTemplate.pillBg
        ctx.beginPath()
        ctx.roundRect(84, y, 480, 78, 20)
        ctx.fill()
        ctx.fillStyle = activeTemplate.pillText
        ctx.font = '700 30px Inter, system-ui, sans-serif'
        ctx.fillText(`✓  ${feat}`, 118, y + 49)
      })

      ctx.fillStyle = activeTemplate.footerBg
      ctx.beginPath()
      ctx.moveTo(0, 960)
      ctx.quadraticCurveTo(540, 880, 1080, 960)
      ctx.lineTo(1080, 1350)
      ctx.lineTo(0, 1350)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(84, 985, 280, 280, 28)
      ctx.fill()
      ctx.drawImage(img, 104, 1005, 240, 240)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '700 24px Inter, system-ui, sans-serif'
      ctx.fillText('SCAN TO DOWNLOAD UNIHELP', 405, 1065)

      ctx.fillStyle = activeTemplate.footerText
      ctx.font = '800 44px Inter, system-ui, sans-serif'
      ctx.fillText(`Use Code: ${referralCode}`, 405, 1135)

      ctx.fillStyle = '#cbd5e1'
      ctx.font = '500 24px Inter, system-ui, sans-serif'
      ctx.fillText('Available on Google Play  •  Built for students', 405, 1200)

      const link = document.createElement('a')
      link.download = `unihelp-flyer-${referralCode}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return () => {
      active = false
    }
  }, [])

  const copyText = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId((prev) => (prev === id ? '' : prev)), 2000)
    } catch {
      // Clipboard may be blocked in insecure contexts
    }
  }

  const downloadFlyerPng = () => {
    const svg = qrWrapRef.current?.querySelector('svg')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1350
      const ctx = canvas.getContext('2d')

      const grad = ctx.createLinearGradient(0, 0, 1080, 1350)
      grad.addColorStop(0, activeTemplate.bg)
      grad.addColorStop(1, activeTemplate.bgEnd)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 1080, 1350)

      ctx.fillStyle = activeTemplate.accentColor
      ctx.font = '800 32px Inter, system-ui, sans-serif'
      ctx.fillText('UNIHELP', 84, 120)

      ctx.fillStyle = activeTemplate.titleColor
      ctx.font = '900 66px Inter, system-ui, sans-serif'
      ctx.fillText(activeTemplate.headlineTop, 84, 230)
      ctx.fillStyle = activeTemplate.accentColor
      ctx.fillText(activeTemplate.headlineAccent, 84, 310)

      ctx.fillStyle = activeTemplate.subColor
      ctx.font = '600 30px Inter, system-ui, sans-serif'
      ctx.fillText(activeTemplate.subhead, 84, 375)

      FLYER_FEATURES.forEach((feat, idx) => {
        const y = 450 + idx * 104
        ctx.fillStyle = activeTemplate.id === 'midnight-violet' ? 'rgba(255,255,255,0.14)' : activeTemplate.pillBg
        ctx.beginPath()
        ctx.roundRect(84, y, 480, 78, 20)
        ctx.fill()
        ctx.fillStyle = activeTemplate.pillText
        ctx.font = '700 30px Inter, system-ui, sans-serif'
        ctx.fillText(`✓  ${feat}`, 118, y + 49)
      })

      ctx.fillStyle = activeTemplate.footerBg
      ctx.beginPath()
      ctx.moveTo(0, 960)
      ctx.quadraticCurveTo(540, 880, 1080, 960)
      ctx.lineTo(1080, 1350)
      ctx.lineTo(0, 1350)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(84, 985, 280, 280, 28)
      ctx.fill()
      ctx.drawImage(img, 104, 1005, 240, 240)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '700 24px Inter, system-ui, sans-serif'
      ctx.fillText('SCAN TO DOWNLOAD UNIHELP', 405, 1065)

      ctx.fillStyle = activeTemplate.footerText
      ctx.font = '800 44px Inter, system-ui, sans-serif'
      ctx.fillText(`Use Code: ${referralCode}`, 405, 1135)

      ctx.fillStyle = '#cbd5e1'
      ctx.font = '500 24px Inter, system-ui, sans-serif'
      ctx.fillText('Available on Google Play  •  Built for students', 405, 1200)

      const link = document.createElement('a')
      link.download = `unihelp-flyer-${referralCode}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Approved UniHelp materials
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Promotional Materials</h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
          <Sparkles size={14} />
          Earn 10% on every Premium upgrade
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : null}

      {/* Ready-to-Use Promo Kit */}
      <section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900">Copy-Paste Captions</h2>
          <p className="mt-1 text-xs text-slate-500">
            Pre-filled with your referral code <strong className="text-violet-700">{referralCode}</strong>. Tap to copy and share.
          </p>

          <div className="mt-4 space-y-3">
            {captions.map((item) => {
              const copied = copiedId === item.id
              const downloadFlyerPng = () => {
    const svg = qrWrapRef.current?.querySelector('svg')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1350
      const ctx = canvas.getContext('2d')

      const grad = ctx.createLinearGradient(0, 0, 1080, 1350)
      grad.addColorStop(0, activeTemplate.bg)
      grad.addColorStop(1, activeTemplate.bgEnd)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 1080, 1350)

      ctx.fillStyle = activeTemplate.accentColor
      ctx.font = '800 32px Inter, system-ui, sans-serif'
      ctx.fillText('UNIHELP', 84, 120)

      ctx.fillStyle = activeTemplate.titleColor
      ctx.font = '900 66px Inter, system-ui, sans-serif'
      ctx.fillText(activeTemplate.headlineTop, 84, 230)
      ctx.fillStyle = activeTemplate.accentColor
      ctx.fillText(activeTemplate.headlineAccent, 84, 310)

      ctx.fillStyle = activeTemplate.subColor
      ctx.font = '600 30px Inter, system-ui, sans-serif'
      ctx.fillText(activeTemplate.subhead, 84, 375)

      FLYER_FEATURES.forEach((feat, idx) => {
        const y = 450 + idx * 104
        ctx.fillStyle = activeTemplate.id === 'midnight-violet' ? 'rgba(255,255,255,0.14)' : activeTemplate.pillBg
        ctx.beginPath()
        ctx.roundRect(84, y, 480, 78, 20)
        ctx.fill()
        ctx.fillStyle = activeTemplate.pillText
        ctx.font = '700 30px Inter, system-ui, sans-serif'
        ctx.fillText(`✓  ${feat}`, 118, y + 49)
      })

      ctx.fillStyle = activeTemplate.footerBg
      ctx.beginPath()
      ctx.moveTo(0, 960)
      ctx.quadraticCurveTo(540, 880, 1080, 960)
      ctx.lineTo(1080, 1350)
      ctx.lineTo(0, 1350)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(84, 985, 280, 280, 28)
      ctx.fill()
      ctx.drawImage(img, 104, 1005, 240, 240)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '700 24px Inter, system-ui, sans-serif'
      ctx.fillText('SCAN TO DOWNLOAD UNIHELP', 405, 1065)

      ctx.fillStyle = activeTemplate.footerText
      ctx.font = '800 44px Inter, system-ui, sans-serif'
      ctx.fillText(`Use Code: ${referralCode}`, 405, 1135)

      ctx.fillStyle = '#cbd5e1'
      ctx.font = '500 24px Inter, system-ui, sans-serif'
      ctx.fillText('Available on Google Play  •  Built for students', 405, 1200)

      const link = document.createElement('a')
      link.download = `unihelp-flyer-${referralCode}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return (
                <div key={item.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-700">{item.label}</span>
                    <button
                      onClick={() => copyText(item.id, item.text)}
                      className="inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 transition hover:border-violet-300 hover:text-violet-700"
                    >
                      {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.text}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Branded Flyer / QR Card with Template Picker */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700">Flyer Template</span>
            <div className="flex gap-1.5">
              {FLYER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => setTemplateId(tpl.id)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                    tpl.id === templateId
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>

          <div
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
            style={{ background: `linear-gradient(155deg, ${activeTemplate.bg}, ${activeTemplate.bgEnd})` }}
          >
            <div className="p-5 pb-3">
              <span className="text-[11px] font-extrabold tracking-wider" style={{ color: activeTemplate.accentColor }}>
                UNIHELP
              </span>
              <h2 className="mt-2 text-lg font-black leading-tight" style={{ color: activeTemplate.titleColor }}>
                {activeTemplate.headlineTop}{' '}
                <span style={{ color: activeTemplate.accentColor }}>{activeTemplate.headlineAccent}</span>
              </h2>
              <p className="mt-1 text-[11px] font-medium" style={{ color: activeTemplate.subColor }}>
                {activeTemplate.subhead}
              </p>

              <div className="mt-3.5 grid grid-cols-2 gap-2">
                {FLYER_FEATURES.map((feat) => (
                  <div
                    key={feat}
                    className="rounded-lg px-2.5 py-1.5 text-[11px] font-bold"
                    style={{ background: activeTemplate.pillBg, color: activeTemplate.pillText }}
                  >
                    ✓ {feat}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-2 px-5 py-4" style={{ background: activeTemplate.footerBg }}>
              <div ref={qrWrapRef} className="flex items-center gap-3.5 rounded-xl bg-white p-3 text-slate-900">
                <QRCodeSVG value={referralLink} size={76} level="M" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Scan to download</p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900">Code: {referralCode}</p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-500">{referralLink}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-300">Built for students</span>
                <button
                  onClick={downloadFlyerPng}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-[11px] font-bold text-slate-900 shadow-xs transition hover:bg-slate-100"
                >
                  <Download size={14} />
                  Download PNG
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Backend-published materials */}
      {materials.length ? (
        <section>
          <h2 className="mb-3 text-sm font-bold text-slate-900">Downloadable Assets</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {materials.map((material) => (
              <article key={material.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-700">
                    {material.asset_type === 'link' ? <Link2 size={17} /> : <FileText size={17} />}
                  </div>
                  <h3 className="text-xs font-bold text-slate-800">{material.title}</h3>
                </div>
                <p className="mt-3 text-[11px] leading-5 text-slate-500">
                  {material.description || 'Official UniHelp promotional resource.'}
                </p>
                <a
                  href={material.asset_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex h-8 items-center gap-2 rounded-lg border border-slate-200 px-3 text-[11px] font-bold text-slate-600 transition hover:border-violet-300 hover:text-violet-700"
                >
                  <Download size={14} />
                  Open resource
                </a>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
