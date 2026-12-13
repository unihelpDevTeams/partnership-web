import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, FileText, Link2, RotateCcw, Sparkles } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import logo from '../assets/images/icon-square.png'
import { FLYER_FEATURES, FLYER_RESOLUTIONS, FLYER_TEMPLATES } from '../data/flyerTemplates'
import { useAuth } from '../context/useAuth'
import { getPartnerMaterials } from '../services/partnerApi'

export default function Resources() {
  const { partnerProfile } = useAuth()
  const [materials, setMaterials] = useState([])
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState('')

  const [templateId, setTemplateId] = useState(FLYER_TEMPLATES[0].id)
  const [resolutionId, setResolutionId] = useState(FLYER_RESOLUTIONS[0].id)
  const activeTemplate = FLYER_TEMPLATES.find((t) => t.id === templateId) || FLYER_TEMPLATES[0]
  const activeResolution = FLYER_RESOLUTIONS.find((r) => r.id === resolutionId) || FLYER_RESOLUTIONS[0]

  const [customTop, setCustomTop] = useState(activeTemplate.headlineTop)
  const [customAccent, setCustomAccent] = useState(activeTemplate.headlineAccent)
  const [customSub, setCustomSub] = useState(activeTemplate.subhead)
  const [customFooter, setCustomFooter] = useState('Available on Google Play • Built for students')

  const qrWrapRef = useRef(null)

  const referralCode = partnerProfile?.referral_code || partnerProfile?.code || 'UNIHELP10'
  const referralLink = `https://myunihelp.com.ng/?ref=${encodeURIComponent(referralCode)}`

  const selectTemplate = (tpl) => {
    setTemplateId(tpl.id)
    setCustomTop(tpl.headlineTop)
    setCustomAccent(tpl.headlineAccent)
    setCustomSub(tpl.subhead)
  }

  const resetCustomText = () => {
    setCustomTop(activeTemplate.headlineTop)
    setCustomAccent(activeTemplate.headlineAccent)
    setCustomSub(activeTemplate.subhead)
    setCustomFooter('Available on Google Play • Built for students')
  }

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
    const qrUrl = URL.createObjectURL(svgBlob)

    const qrImg = new Image()
    const logoImg = new Image()
    logoImg.crossOrigin = 'anonymous'

    let loaded = 0
    const onBothLoaded = () => {
      loaded += 1
      if (loaded < 2) return

      const W = activeResolution.width
      const H = activeResolution.height
      const scaleY = H / 1350
      const canvas = document.createElement('canvas')
      canvas.width = W
      canvas.height = H
      const ctx = canvas.getContext('2d')

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, W, H)
      grad.addColorStop(0, activeTemplate.bg)
      grad.addColorStop(1, activeTemplate.bgEnd)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      // Subtle decorative glow circle
      ctx.fillStyle = `${activeTemplate.accentColor}18`
      ctx.beginPath()
      ctx.arc(W * 0.85, H * 0.22, 260, 0, Math.PI * 2)
      ctx.fill()

      // Brand header + Logo
      ctx.drawImage(logoImg, 76, 68 * scaleY, 54, 54)
      ctx.fillStyle = activeTemplate.accentColor
      ctx.font = '900 34px Inter, system-ui, sans-serif'
      ctx.fillText('UNIHELP', 146, 68 * scaleY + 39)

      // Headline & Subhead
      ctx.fillStyle = activeTemplate.titleColor
      ctx.font = '900 60px Inter, system-ui, sans-serif'
      ctx.fillText(customTop || activeTemplate.headlineTop, 76, 200 * scaleY)
      ctx.fillStyle = activeTemplate.accentColor
      ctx.fillText(customAccent || activeTemplate.headlineAccent, 76, 272 * scaleY)

      ctx.fillStyle = activeTemplate.subColor
      ctx.font = '600 28px Inter, system-ui, sans-serif'
      ctx.fillText(customSub || activeTemplate.subhead, 76, 330 * scaleY)

      // Feature pills (left column)
      FLYER_FEATURES.forEach((feat, idx) => {
        const y = 400 * scaleY + idx * (94 * scaleY)
        ctx.fillStyle = activeTemplate.pillBg
        ctx.beginPath()
        ctx.roundRect(76, y, 420, 70, 18)
        ctx.fill()
        ctx.fillStyle = activeTemplate.pillText
        ctx.font = '700 26px Inter, system-ui, sans-serif'
        ctx.fillText(`✓  ${feat}`, 106, y + 44)
      })

      // Smartphone App Mockup (right side)
      const phoneX = 560
      const phoneY = 365 * scaleY
      const phoneW = 430
      const phoneH = 620
      ctx.save()
      ctx.shadowColor = 'rgba(15, 23, 42, 0.28)'
      ctx.shadowBlur = 32
      ctx.shadowOffsetY = 16
      ctx.fillStyle = '#0f172a'
      ctx.beginPath()
      ctx.roundRect(phoneX, phoneY, phoneW, phoneH, 44)
      ctx.fill()
      ctx.restore()

      // Phone screen
      ctx.fillStyle = '#f8fafc'
      ctx.beginPath()
      ctx.roundRect(phoneX + 14, phoneY + 14, phoneW - 28, phoneH - 28, 34)
      ctx.fill()

      // Phone top app bar
      ctx.fillStyle = activeTemplate.footerBg
      ctx.beginPath()
      ctx.roundRect(phoneX + 14, phoneY + 14, phoneW - 28, 120, [34, 34, 18, 18])
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '800 22px Inter, system-ui, sans-serif'
      ctx.fillText('Good morning, Student', phoneX + 38, phoneY + 76)
      ctx.fillStyle = '#cbd5e1'
      ctx.font = '500 16px Inter, system-ui, sans-serif'
      ctx.fillText('Ready to study smarter?', phoneX + 38, phoneY + 106)

      // Phone Quick Access cards
      const cardColors = ['#dbeafe', '#dcfce7', '#ede9fe', '#ffedd5']
      const cardTitles = ['Study Tools', 'AI Tutor', 'GPA Tracker', 'Campus Feed']
      cardTitles.forEach((title, i) => {
        const col = i % 2
        const row = Math.floor(i / 2)
        const cx = phoneX + 32 + col * 188
        const cy = phoneY + 162 + row * 130
        ctx.fillStyle = cardColors[i]
        ctx.beginPath()
        ctx.roundRect(cx, cy, 174, 112, 18)
        ctx.fill()
        ctx.fillStyle = '#0f172a'
        ctx.font = '700 18px Inter, system-ui, sans-serif'
        ctx.fillText(title, cx + 16, cy + 54)
        ctx.fillStyle = '#475569'
        ctx.font = '500 13px Inter, system-ui, sans-serif'
        ctx.fillText('Open →', cx + 16, cy + 84)
      })

      // Curved bottom footer wave
      const footerTop = H - 320
      ctx.fillStyle = activeTemplate.footerBg
      ctx.beginPath()
      ctx.moveTo(0, footerTop + 40)
      ctx.quadraticCurveTo(W / 2, footerTop - 30, W, footerTop + 40)
      ctx.lineTo(W, H)
      ctx.lineTo(0, H)
      ctx.closePath()
      ctx.fill()

      // QR Code card in footer
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(76, footerTop + 56, 220, 220, 24)
      ctx.fill()
      ctx.drawImage(qrImg, 92, footerTop + 72, 188, 188)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '700 22px Inter, system-ui, sans-serif'
      ctx.fillText('SCAN TO DOWNLOAD UNIHELP', 330, footerTop + 122)

      ctx.fillStyle = activeTemplate.footerText
      ctx.font = '800 42px Inter, system-ui, sans-serif'
      ctx.fillText(`Use Code: ${referralCode}`, 330, footerTop + 184)

      ctx.fillStyle = '#cbd5e1'
      ctx.font = '500 22px Inter, system-ui, sans-serif'
      ctx.fillText(customFooter, 330, footerTop + 236)

      const link = document.createElement('a')
      link.download = `unihelp-${activeTemplate.id}-${activeResolution.id}-${referralCode}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      URL.revokeObjectURL(qrUrl)
    }

    qrImg.onload = onBothLoaded
    logoImg.onload = onBothLoaded
    qrImg.src = qrUrl
    logoImg.src = logo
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

      {/* Flyer Studio: 20 Templates + Resolution + Custom Editor + Live Preview */}
      <section className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">1. Choose a Design (20 Templates)</h2>
            <div className="mt-3 grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
              {FLYER_TEMPLATES.map((tpl) => {
                const active = tpl.id === templateId
                return (
                  <button
                    key={tpl.id}
                    onClick={() => selectTemplate(tpl)}
                    className={`flex items-center gap-2 rounded-lg border p-2 text-left transition ${
                      active
                        ? 'border-violet-600 bg-violet-50/70 ring-1 ring-violet-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-md border border-black/10"
                      style={{ background: `linear-gradient(135deg, ${tpl.bg}, ${tpl.bgEnd})` }}
                    />
                    <span className="truncate text-[11px] font-semibold text-slate-700">{tpl.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">2. Export Resolution</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {FLYER_RESOLUTIONS.map((res) => (
                <button
                  key={res.id}
                  onClick={() => setResolutionId(res.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    res.id === resolutionId
                      ? 'bg-violet-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {res.label} ({res.width}×{res.height})
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">3. Customize Text</h2>
              <button
                onClick={resetCustomText}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-violet-700"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </div>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              <input
                value={customTop}
                onChange={(e) => setCustomTop(e.target.value)}
                placeholder="Headline top"
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs text-slate-800 outline-none focus:border-violet-500"
              />
              <input
                value={customAccent}
                onChange={(e) => setCustomAccent(e.target.value)}
                placeholder="Headline accent"
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs text-slate-800 outline-none focus:border-violet-500"
              />
              <input
                value={customSub}
                onChange={(e) => setCustomSub(e.target.value)}
                placeholder="Subheading"
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs text-slate-800 outline-none focus:border-violet-500"
              />
              <input
                value={customFooter}
                onChange={(e) => setCustomFooter(e.target.value)}
                placeholder="Footer note"
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs text-slate-800 outline-none focus:border-violet-500"
              />
            </div>
          </div>
        </div>

        {/* Live Poster Preview */}
        <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 shadow-sm" style={{ background: `linear-gradient(155deg, ${activeTemplate.bg}, ${activeTemplate.bgEnd})` }}>
          <div className="grid gap-4 p-5 sm:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className="flex items-center gap-2">
                <img src={logo} alt="UniHelp" className="h-6 w-6 rounded-md" />
                <span className="text-xs font-extrabold tracking-wider" style={{ color: activeTemplate.accentColor }}>
                  UNIHELP
                </span>
              </div>
              <h2 className="mt-3 text-lg font-black leading-tight" style={{ color: activeTemplate.titleColor }}>
                {customTop} <span style={{ color: activeTemplate.accentColor }}>{customAccent}</span>
              </h2>
              <p className="mt-1 text-[11px] font-medium" style={{ color: activeTemplate.subColor }}>
                {customSub}
              </p>

              <div className="mt-3 space-y-1.5">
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

            {/* Mini Phone Mockup Preview */}
            <div className="hidden rounded-2xl border-4 border-slate-900 bg-slate-50 p-2 shadow-lg sm:block">
              <div className="rounded-xl p-2 text-white" style={{ background: activeTemplate.footerBg }}>
                <p className="text-[9px] font-bold">Good morning, Student</p>
                <p className="text-[7px] text-slate-300">Ready to study smarter?</p>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <div className="rounded-lg bg-blue-100 p-1.5 text-[8px] font-bold text-slate-800">Study Tools</div>
                <div className="rounded-lg bg-emerald-100 p-1.5 text-[8px] font-bold text-slate-800">AI Tutor</div>
                <div className="rounded-lg bg-violet-100 p-1.5 text-[8px] font-bold text-slate-800">GPA Tracker</div>
                <div className="rounded-lg bg-orange-100 p-1.5 text-[8px] font-bold text-slate-800">Campus Feed</div>
              </div>
            </div>
          </div>

          <div className="px-5 py-4" style={{ background: activeTemplate.footerBg }}>
            <div ref={qrWrapRef} className="flex items-center gap-3.5 rounded-xl bg-white p-3 text-slate-900">
              <QRCodeSVG value={referralLink} size={72} level="M" />
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Scan to download</p>
                <p className="mt-0.5 text-xs font-extrabold text-slate-900">Code: {referralCode}</p>
                <p className="mt-0.5 truncate text-[10px] text-slate-500">{referralLink}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] text-slate-300">{customFooter}</span>
              <button
                onClick={downloadFlyerPng}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-[11px] font-bold text-slate-900 shadow-xs transition hover:bg-slate-100"
              >
                <Download size={14} />
                Download {activeResolution.width}×{activeResolution.height} PNG
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Copy-Paste Captions */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900">Copy-Paste Captions</h2>
        <p className="mt-1 text-xs text-slate-500">
          Pre-filled with your referral code <strong className="text-violet-700">{referralCode}</strong>.
        </p>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {captions.map((item) => {
            const copied = copiedId === item.id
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
