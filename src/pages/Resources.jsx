import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, FileText, Link2, RotateCcw } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import logo from '../assets/images/icon-square.png'
import appScreen from '../assets/images/unihelp-app-screen.jpg'
import bgCampus from '../assets/images/flyer-bg-campus.jpg'
import bgViolet from '../assets/images/flyer-bg-violet.jpg'
import bgEmerald from '../assets/images/flyer-bg-emerald.jpg'

const getTemplateBgImage = (id) => {
  if (['emerald-campus', 'cyber-teal', 'mint-fresh', 'forest-night'].includes(id)) return bgEmerald
  if (['midnight-violet', 'royal-gold', 'obsidian-pro', 'plum-studio', 'ocean-deep', 'electric-blue', 'aurora-dark'].includes(id)) return bgViolet
  return bgCampus
}
import { FLYER_FEATURE_OPTIONS, FLYER_FEATURES, FLYER_RESOLUTIONS, FLYER_TEMPLATES } from '../data/flyerTemplates'
import { useAuth } from '../context/useAuth'
import { getPartnerMaterials, getPartnerReferral } from '../services/partnerApi'

export default function Resources() {
  const { partnerProfile } = useAuth()
  const [materials, setMaterials] = useState([])
  const [referral, setReferral] = useState(null)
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
  const [selectedFeatures, setSelectedFeatures] = useState(FLYER_FEATURES)

  // Keep the printed order stable, whatever order the partner ticks them.
  const flyerFeatures = FLYER_FEATURE_OPTIONS.filter((feature) => selectedFeatures.includes(feature))

  const toggleFeature = (feature) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature) ? prev.filter((item) => item !== feature) : [...prev, feature]
    )
  }

  const qrWrapRef = useRef(null)

  const referralCode = referral?.referralCode || partnerProfile?.referral_code || partnerProfile?.code || 'UNIHELP10'
  const referralLink = referral?.referralUrl || `https://myunihelp.com.ng/?ref=${encodeURIComponent(referralCode)}`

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
    Promise.allSettled([getPartnerMaterials(), getPartnerReferral()]).then(([matRes, refRes]) => {
      if (!active) return
      if (matRes.status === 'fulfilled') {
        setMaterials(matRes.value?.materials || [])
      } else {
        setError(matRes.reason?.message || 'Unable to load resources.')
      }
      if (refRes.status === 'fulfilled' && refRes.value) {
        setReferral(refRes.value)
      }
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
    const bgImg = new Image()
    const screenImg = new Image()
    logoImg.crossOrigin = 'anonymous'
    bgImg.crossOrigin = 'anonymous'
    screenImg.crossOrigin = 'anonymous'

    let loaded = 0
    const onAllLoaded = () => {
      loaded += 1
      if (loaded < 4) return

      const W = activeResolution.width
      const H = activeResolution.height
      const wide = W / H > 1.2
      const scaleY = H / 1350
      const canvas = document.createElement('canvas')
      canvas.width = W
      canvas.height = H
      const ctx = canvas.getContext('2d')

      // Background image + subtle template tint
      ctx.drawImage(bgImg, 0, 0, W, H)
      const grad = ctx.createLinearGradient(0, 0, W, H)
      grad.addColorStop(0, `${activeTemplate.bg}cc`)
      grad.addColorStop(1, `${activeTemplate.bgEnd}b3`)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      // Subtle decorative glow circle
      ctx.fillStyle = `${activeTemplate.accentColor}18`
      ctx.beginPath()
      ctx.arc(W * 0.85, H * 0.22, Math.min(W, H) * 0.28, 0, Math.PI * 2)
      ctx.fill()

      // Brand header + Logo
      const brandY = wide ? 84 : 68 * scaleY
      ctx.drawImage(logoImg, 76, brandY, 54, 54)
      ctx.fillStyle = activeTemplate.accentColor
      ctx.font = '900 34px Inter, system-ui, sans-serif'
      ctx.fillText('UNIHELP', 146, brandY + 39)

      // Headline & Subhead
      const titleY = wide ? 216 : 200 * scaleY
      const accentY = wide ? 282 : 272 * scaleY
      const subY = wide ? 336 : 330 * scaleY
      ctx.fillStyle = activeTemplate.titleColor
      ctx.font = `900 ${wide ? 54 : 60}px Inter, system-ui, sans-serif`
      ctx.fillText(customTop || activeTemplate.headlineTop, 76, titleY)
      ctx.fillStyle = activeTemplate.accentColor
      ctx.fillText(customAccent || activeTemplate.headlineAccent, 76, accentY)

      ctx.fillStyle = activeTemplate.subColor
      ctx.font = `600 ${wide ? 26 : 28}px Inter, system-ui, sans-serif`
      ctx.fillText(customSub || activeTemplate.subhead, 76, subY)

      // Premium offer card (gold) in the marked left area
      const badgeText = '15 DAYS FREE PREMIUM'
      const badgeY = wide ? 366 : 362 * scaleY
      const badgeH = wide ? 58 : 64
      ctx.font = `900 ${wide ? 26 : 28}px Inter, system-ui, sans-serif`
      const badgeW = ctx.measureText(badgeText).width + 76
      const badgeGrad = ctx.createLinearGradient(76, badgeY, 76 + badgeW, badgeY + badgeH)
      badgeGrad.addColorStop(0, '#fef3c7')
      badgeGrad.addColorStop(0.45, '#fbbf24')
      badgeGrad.addColorStop(1, '#f59e0b')
      // Soft glow so the offer reads as a premium highlight
      ctx.save()
      ctx.shadowColor = 'rgba(245, 158, 11, 0.55)'
      ctx.shadowBlur = 28
      ctx.shadowOffsetY = 8
      ctx.fillStyle = badgeGrad
      ctx.beginPath()
      ctx.roundRect(76, badgeY, badgeW, badgeH, badgeH / 2)
      ctx.fill()
      ctx.restore()
      // Thin light edge for a polished premium finish
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(78, badgeY + 2, badgeW - 4, badgeH - 4, (badgeH - 4) / 2)
      ctx.stroke()
      ctx.fillStyle = '#451a03'
      ctx.textBaseline = 'middle'
      ctx.fillText(badgeText, 76 + 38, badgeY + badgeH / 2 - 1)
      ctx.textBaseline = 'alphabetic'

      // Footer band starts here. The feature list must stop above it.
      const footerTop = H - (wide ? 230 : 320)

      // Feature pills (left column). Only the features the partner ticked.
      const pillTop = badgeY + badgeH + (wide ? 26 : 30)
      const pillLimit = footerTop - 20
      const featureGap = flyerFeatures.length
        ? Math.min(wide ? 66 : 94, (pillLimit - pillTop) / flyerFeatures.length)
        : 0
      const pillH = Math.max(28, Math.min(wide ? 56 : 70, featureGap - 10))
      const pillSize = Math.max(13, Math.min(wide ? 24 : 26, pillH * 0.42))
      flyerFeatures.forEach((feat, idx) => {
        const y = pillTop + idx * featureGap
        ctx.fillStyle = activeTemplate.pillBg
        ctx.beginPath()
        ctx.roundRect(76, y, 420, pillH, 18)
        ctx.fill()
        ctx.fillStyle = activeTemplate.pillText
        ctx.font = `700 ${pillSize}px Inter, system-ui, sans-serif`
        ctx.fillText(`✓  ${feat}`, 106, y + pillH / 2 + pillSize * 0.36)
      })

      // 3D Smartphone App Mockup (right side, tilted with depth & shadow)
      const phoneX = wide ? Math.round(W * 0.62) : 580
      const phoneY = wide ? 170 : 340 * scaleY
      const phoneH = Math.min(660, footerTop - 40 - phoneY)
      const phoneW = Math.round(phoneH * 0.59)
      const phoneRadius = Math.round(phoneW * 0.12)
      const phoneEdge = Math.max(8, Math.round(phoneW * 0.03))

      ctx.save()
      ctx.translate(phoneX + phoneW / 2, phoneY + phoneH / 2)
      ctx.rotate(-0.04)
      ctx.transform(1, -0.05, 0.03, 1, 0, 0)
      ctx.translate(-(phoneX + phoneW / 2), -(phoneY + phoneH / 2))

      // 3D side edge thickness
      ctx.fillStyle = '#334155'
      ctx.beginPath()
      ctx.roundRect(phoneX + phoneEdge, phoneY + 8, phoneW, phoneH, phoneRadius)
      ctx.fill()

      // Main phone body + drop shadow
      ctx.save()
      ctx.shadowColor = 'rgba(15, 23, 42, 0.42)'
      ctx.shadowBlur = 40
      ctx.shadowOffsetX = -18
      ctx.shadowOffsetY = 24
      ctx.fillStyle = '#0f172a'
      ctx.beginPath()
      ctx.roundRect(phoneX, phoneY, phoneW, phoneH, phoneRadius)
      ctx.fill()
      ctx.restore()

      // Clip & draw actual UniHelp app screenshot
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(phoneX + phoneEdge, phoneY + 12, phoneW - phoneEdge * 2, phoneH - 24, phoneRadius * 0.78)
      ctx.clip()
      ctx.drawImage(screenImg, phoneX + phoneEdge, phoneY + 12, phoneW - phoneEdge * 2, phoneH - 24)
      ctx.restore()

      // Dynamic Island notch
      ctx.fillStyle = '#09090b'
      ctx.beginPath()
      ctx.roundRect(phoneX + phoneW / 2 - 42, phoneY + 22, 84, 20, 10)
      ctx.fill()
      ctx.restore()

      // Curved bottom footer wave
      ctx.fillStyle = activeTemplate.footerBg
      ctx.beginPath()
      ctx.moveTo(0, footerTop + 40)
      ctx.quadraticCurveTo(W / 2, footerTop - 30, W, footerTop + 40)
      ctx.lineTo(W, H)
      ctx.lineTo(0, H)
      ctx.closePath()
      ctx.fill()

      // QR Code card in footer
      const qrCardSize = Math.min(220, H - footerTop - 70, wide ? 160 : 220)
      const qrCardX = 76
      const qrCardY = footerTop + (H - footerTop - qrCardSize) / 2
      const qrInset = Math.round(qrCardSize * 0.07)
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(qrCardX, qrCardY, qrCardSize, qrCardSize, 24)
      ctx.fill()
      ctx.drawImage(qrImg, qrCardX + qrInset, qrCardY + qrInset, qrCardSize - qrInset * 2, qrCardSize - qrInset * 2)

      const footerTextX = qrCardX + qrCardSize + 54
      const qrScale = qrCardSize / 220
      ctx.fillStyle = '#94a3b8'
      ctx.font = `700 ${Math.max(14, 22 * qrScale)}px Inter, system-ui, sans-serif`
      ctx.fillText('SCAN TO DOWNLOAD UNIHELP', footerTextX, qrCardY + qrCardSize * 0.3)

      ctx.fillStyle = activeTemplate.footerText
      ctx.font = `800 ${Math.max(20, 42 * qrScale)}px Inter, system-ui, sans-serif`
      ctx.fillText(`Use Code: ${referralCode}`, footerTextX, qrCardY + qrCardSize * 0.6)

      ctx.fillStyle = '#cbd5e1'
      ctx.font = `500 ${Math.max(12, 22 * qrScale)}px Inter, system-ui, sans-serif`
      ctx.fillText(customFooter, footerTextX, qrCardY + qrCardSize * 0.82)

      const link = document.createElement('a')
      link.download = `unihelp-${activeTemplate.id}-${activeResolution.id}-${referralCode}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      URL.revokeObjectURL(qrUrl)
    }

    qrImg.onload = onAllLoaded
    logoImg.onload = onAllLoaded
    bgImg.onload = onAllLoaded
    screenImg.onload = onAllLoaded
    qrImg.src = qrUrl
    logoImg.src = logo
    bgImg.src = getTemplateBgImage(activeTemplate.id)
    screenImg.src = appScreen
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
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">3. Choose Features</h2>
              <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                <span>{flyerFeatures.length} shown</span>
                <button
                  type="button"
                  onClick={() => setSelectedFeatures(FLYER_FEATURE_OPTIONS)}
                  className="hover:text-violet-700"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFeatures([])}
                  className="hover:text-violet-700"
                >
                  Clear
                </button>
              </div>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Tick the features you want on the graphic.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {FLYER_FEATURE_OPTIONS.map((feature) => {
                const on = selectedFeatures.includes(feature)
                return (
                  <button
                    key={feature}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleFeature(feature)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      on
                        ? 'border-violet-600 bg-violet-50 text-violet-700'
                        : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`grid h-3.5 w-3.5 place-items-center rounded border ${
                        on ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {on ? <Check size={10} /> : null}
                    </span>
                    {feature}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">4. Customize Text</h2>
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
        <div
          className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
          style={{
            backgroundImage: `linear-gradient(155deg, ${activeTemplate.bg}cc, ${activeTemplate.bgEnd}b3), url(${getTemplateBgImage(activeTemplate.id)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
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

              <span
                className="mt-2 inline-flex rounded-full border border-white/70 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-[#451a03] shadow-[0_6px_18px_rgba(245,158,11,0.55)]"
                style={{ backgroundImage: 'linear-gradient(120deg, #fef3c7, #fbbf24 45%, #f59e0b)' }}
              >
                15 days free Premium
              </span>

              <div className="mt-2.5 space-y-1.5">
                {flyerFeatures.map((feat) => (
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

            {/* 3D Phone Mockup Preview with Actual App Screenshot */}
            <div
              className="hidden items-center justify-center sm:flex"
              style={{ perspective: '900px' }}
            >
              <div
                className="relative overflow-hidden rounded-[22px] border-[5px] border-slate-900 bg-slate-900 shadow-2xl"
                style={{
                  transform: 'rotateY(-14deg) rotateX(4deg) rotateZ(-2deg)',
                  boxShadow: '10px 16px 28px rgba(15, 23, 42, 0.4)',
                }}
              >
                <div className="mx-auto mt-1 h-2 w-10 rounded-full bg-slate-950" />
                <img
                  src={appScreen}
                  alt="UniHelp App"
                  className="mt-0.5 h-56 w-28 rounded-[16px] object-cover object-top"
                />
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
