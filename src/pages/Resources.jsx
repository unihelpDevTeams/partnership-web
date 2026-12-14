import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, FileText, Link2, RotateCcw } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import logo from '../assets/images/icon-square.png'
import appScreen from '../assets/images/unihelp-app-screen.jpg'
import bgCampus from '../assets/images/flyer-bg-campus.jpg'
import bgViolet from '../assets/images/flyer-bg-violet.jpg'
import bgEmerald from '../assets/images/flyer-bg-emerald.jpg'

import { FLYER_FEATURE_OPTIONS, FLYER_FEATURES, FLYER_RESOLUTIONS, FLYER_TEMPLATES } from '../data/flyerTemplates'
import { useAuth } from '../context/useAuth'
import { getPartnerMaterials, getPartnerReferral } from '../services/partnerApi'

const getTemplateBgImage = (id) => {
  if (['emerald-campus', 'cyber-teal', 'mint-fresh', 'forest-night'].includes(id)) return bgEmerald
  if (['midnight-violet', 'royal-gold', 'obsidian-pro', 'plum-studio', 'ocean-deep', 'electric-blue', 'aurora-dark'].includes(id)) return bgViolet
  return bgCampus
}
// Crop to fill a box without stretching the image.
const drawCover = (ctx, img, x, y, w, h) => {
  const k = Math.max(w / img.width, h / img.height)
  const sw = w / k
  const sh = h / k
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h)
}

const box = (ctx, x, y, w, h, r, fill) => {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

// Draw one line, shrinking the font until it fits.
const fitText = (ctx, text, x, y, maxW, size, weight, color) => {
  let px = size
  const set = () => { ctx.font = `${weight} ${px}px Inter, system-ui, sans-serif` }
  set()
  while (px > 10 && ctx.measureText(text).width > maxW) { px -= 1; set() }
  ctx.fillStyle = color
  ctx.fillText(text, x, y, maxW)
}

const wrapLines = (ctx, text, maxW) =>
  text.split(/\s+/).reduce((lines, word) => {
    const last = lines[lines.length - 1]
    const next = last ? `${last} ${word}` : word
    if (!last || ctx.measureText(next).width <= maxW) lines[Math.max(0, lines.length - 1)] = next
    else lines.push(word)
    return lines
  }, [])

export default function Resources() {
  const { partnerProfile, role } = useAuth()
  // Only an active partner account can read the partner-only endpoints.
  const isActivePartner = role === 'partner'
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
  const [customFooter, setCustomFooter] = useState('Available on Google Play. Built for students.')
  const [selectedFeatures, setSelectedFeatures] = useState(FLYER_FEATURES)

  // Keep the printed order stable, whatever order the partner ticks them.
  const flyerFeatures = FLYER_FEATURE_OPTIONS.filter((feature) => selectedFeatures.includes(feature))
  const featureKey = flyerFeatures.join('|')

  const toggleFeature = (feature) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature) ? prev.filter((item) => item !== feature) : [...prev, feature]
    )
  }

  const [tab, setTab] = useState('Design')
  const [busy, setBusy] = useState(false)
  const [exportError, setExportError] = useState('')

  const qrWrapRef = useRef(null)
  const previewRef = useRef(null)

  const referralCode = referral?.referralCode || partnerProfile?.referral_code || partnerProfile?.code || 'UNIHELP10'
  const referralLink = referral?.referralUrl || `https://myunihelp.com.ng/?ref=${encodeURIComponent(referralCode)}`

  const selectTemplate = (tpl) => {
    setTemplateId(tpl.id)
    setCustomTop(tpl.headlineTop)
    setCustomAccent(tpl.headlineAccent)
    setCustomSub(tpl.subhead)
  }

  const resetCustomText = () => {
    selectTemplate(activeTemplate)
    setCustomFooter('Available on Google Play. Built for students.')
  }

  const captions = [
    { id: 'whatsapp', label: 'WhatsApp status or DM', text: `Struggling with past questions or formulas? I use UniHelp to study faster. Join with my link & code ${referralCode}: ${referralLink}` },
    { id: 'social', label: 'Instagram or X post', text: `Study smarter with UniHelp! Past Questions, Formula Hub & Campus Chat all in one app. Sign up with code ${referralCode}: ${referralLink}` },
    { id: 'group', label: 'Department or course group', text: `Hey everyone! If you need past questions, study streaks, and formula sheets for exams, check out UniHelp: ${referralLink} (Code: ${referralCode})` },
  ]

  useEffect(() => {
    let active = true
    // No partner data for an admin or a pending applicant.
    if (!isActivePartner) return undefined
    Promise.allSettled([getPartnerMaterials(), getPartnerReferral()]).then(([matRes, refRes]) => {
      if (!active) return
      if (matRes.status === 'fulfilled') setMaterials(matRes.value?.materials || [])
      else setError(matRes.reason?.message || 'Unable to load resources.')
      if (refRes.status === 'fulfilled' && refRes.value) setReferral(refRes.value)
    })
    return () => {
      active = false
    }
  }, [isActivePartner])

  const copyText = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId((prev) => (prev === id ? '' : prev)), 2000)
    } catch {
      // Clipboard may be blocked in insecure contexts
    }
  }

  const loadImage = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    })

  const loadOptionalImage = (src) => src ? loadImage(src).catch(() => null) : Promise.resolve(null)

  const loadFlyerImages = async () => {
    const svg = qrWrapRef.current?.querySelector('svg')
    if (!svg) return null
    const qrUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`
    const [qrImg, logoImg, bgImg, screenImg, partnerLogoImg, partnerBannerImg] = await Promise.all([
      loadImage(qrUrl),
      loadImage(logo),
      loadImage(getTemplateBgImage(activeTemplate.id)),
      loadImage(appScreen),
      loadOptionalImage(partnerProfile?.logo_url),
      loadOptionalImage(partnerProfile?.banner_url),
    ])
    return { qrImg, logoImg, bgImg, screenImg, partnerLogoImg, partnerBannerImg }
  }

  // One layout for the preview and the PNG. Everything scales from `u`,
  // and each block is placed after the one above it, so nothing collides.
  const paintFlyer = (canvas, images) => {
    const { qrImg, logoImg, bgImg, screenImg, partnerLogoImg, partnerBannerImg } = images
    const t = activeTemplate
    const { width: W, height: H } = activeResolution
    const wide = W / H > 1.2
    const u = wide ? H / 1080 : Math.min(W / 1080, H / 1350)
    const m = 72 * u
    const footerH = (wide ? 230 : 270) * u
    const footerTop = H - footerH
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')

    drawCover(ctx, bgImg, 0, 0, W, H)
    const grad = ctx.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, `${t.bg}e6`)
    grad.addColorStop(1, `${t.bgEnd}b3`)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    // Concentric rings behind the phone
    ctx.strokeStyle = `${t.accentColor}30`
    ctx.lineWidth = 2 * u
    ;[220, 330, 440].forEach((r) => {
      ctx.beginPath()
      ctx.arc(W * 0.8, H * 0.55, r * u, 0, Math.PI * 2)
      ctx.stroke()
    })

    // Header: brand on the left, partner on the right
    const headerH = 76 * u
    let top = m * 0.7
    if (partnerBannerImg) {
      const bh = 130 * u
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(m, top, W - m * 2, bh, 24 * u)
      ctx.clip()
      drawCover(ctx, partnerBannerImg, m, top, W - m * 2, bh)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)'
      ctx.fillRect(m, top, W - m * 2, bh)
      ctx.restore()
      top += (bh - headerH) / 2
    }
    const inset = partnerBannerImg ? 24 * u : 0
    const headColor = partnerBannerImg ? '#ffffff' : t.titleColor
    ctx.drawImage(logoImg, m + inset, top + 8 * u, 60 * u, 60 * u)
    fitText(ctx, 'UniHelp', m + inset + 76 * u, top + 51 * u, 260 * u, 38 * u, 900, headColor)

    let right = W - m - inset
    if (partnerLogoImg) {
      right -= headerH
      box(ctx, right, top, headerH, headerH, 16 * u, '#ffffff')
      const k = (headerH - 16 * u) / Math.max(partnerLogoImg.width, partnerLogoImg.height)
      const lw = partnerLogoImg.width * k
      const lh = partnerLogoImg.height * k
      ctx.drawImage(partnerLogoImg, right + (headerH - lw) / 2, top + (headerH - lh) / 2, lw, lh)
      right -= 18 * u
    }
    const partnerName = partnerProfile?.organization_name || partnerProfile?.display_name
    if (partnerName) {
      ctx.textAlign = 'right'
      fitText(ctx, `With ${partnerName}`, right, top + 47 * u, W * 0.4, 24 * u, 600, headColor)
      ctx.textAlign = 'left'
    }

    // Headline and subheading
    const textW = wide ? W * 0.56 - m : W - m * 2
    let y = top + headerH + 108 * u
    const size = (wide ? 80 : 92) * u
    fitText(ctx, customTop || t.headlineTop, m, y, textW, size, 900, t.titleColor)
    y += size * 1.05
    fitText(ctx, customAccent || t.headlineAccent, m, y, textW, size, 900, t.accentColor)
    y += 62 * u
    ctx.font = `500 ${30 * u}px Inter, system-ui, sans-serif`
    ctx.fillStyle = t.subColor
    wrapLines(ctx, customSub || t.subhead, textW).slice(0, 2).forEach((line, i) => {
      if (i) y += 40 * u
      ctx.fillText(line, m, y, textW)
    })

    const colW = wide ? W * 0.5 - m : W * 0.52 - m
    const badgeH = 68 * u
    const badgeY = footerTop - badgeH - 36 * u

    // Features, centred in the space between subheading and offer
    const listTop = y + 40 * u
    const avail = badgeY - 24 * u - listTop
    const rowH = Math.min(92 * u, avail / Math.max(1, flyerFeatures.length))
    const startY = listTop + (avail - rowH * flyerFeatures.length) / 2
    flyerFeatures.forEach((feat, i) => {
      const py = startY + i * rowH
      const ph = rowH * 0.82
      const px = Math.min(27 * u, ph * 0.46)
      box(ctx, m, py, colW, ph, ph * 0.28, t.pillBg)
      box(ctx, m + 18 * u, py + ph / 2 - px * 0.22, px * 0.44, px * 0.44, px, t.accentColor)
      ctx.textBaseline = 'middle'
      fitText(ctx, feat, m + 18 * u + px, py + ph / 2, colW - px - 36 * u, px, 700, t.pillText)
      ctx.textBaseline = 'alphabetic'
    })

    // Offer
    const gold = ctx.createLinearGradient(m, badgeY, m + colW, badgeY + badgeH)
    gold.addColorStop(0, '#fef3c7')
    gold.addColorStop(1, '#f59e0b')
    box(ctx, m, badgeY, colW, badgeH, 18 * u, gold)
    ctx.textAlign = 'center'
    fitText(ctx, '15 days of Premium, free', m + colW / 2, badgeY + badgeH * 0.64, colW - 32 * u, 31 * u, 900, '#451a03')
    ctx.textAlign = 'left'

    // Phone fills the right column
    const areaX = wide ? W * 0.62 : m + colW + 40 * u
    const areaW = W - m - areaX
    const areaTop = wide ? top + headerH + 40 * u : y + 48 * u
    const areaH = footerTop - 24 * u - areaTop
    const ph = Math.max(0, Math.min(areaH, areaW / 0.5))
    const pw = ph * 0.5
    if (ph > 80 * u) {
      ctx.save()
      ctx.translate(areaX + areaW / 2, areaTop + areaH / 2)
      ctx.rotate(-0.045)
      ctx.shadowColor = 'rgba(2, 6, 23, 0.5)'
      ctx.shadowBlur = 48 * u
      ctx.shadowOffsetY = 26 * u
      box(ctx, -pw / 2, -ph / 2, pw, ph, pw * 0.14, '#0f172a')
      ctx.shadowColor = 'transparent'
      const e = pw * 0.035
      ctx.beginPath()
      ctx.roundRect(-pw / 2 + e, -ph / 2 + e, pw - e * 2, ph - e * 2, pw * 0.11)
      ctx.clip()
      drawCover(ctx, screenImg, -pw / 2 + e, -ph / 2 + e, pw - e * 2, ph - e * 2)
      box(ctx, -pw * 0.14, -ph / 2 + e * 2, pw * 0.28, pw * 0.07, pw, '#09090b')
      ctx.restore()
    }

    // Footer: QR, code, note
    ctx.fillStyle = t.footerBg
    ctx.fillRect(0, footerTop, W, footerH)
    ctx.fillStyle = t.accentColor
    ctx.fillRect(0, footerTop, W, 6 * u)
    const qr = footerH - 70 * u
    const qy = footerTop + 38 * u
    box(ctx, m, qy, qr, qr, 20 * u, '#ffffff')
    ctx.drawImage(qrImg, m + 14 * u, qy + 14 * u, qr - 28 * u, qr - 28 * u)
    const tx = m + qr + 44 * u
    const tw = W - m - tx
    fitText(ctx, 'Scan to get UniHelp', tx, qy + qr * 0.22, tw, 28 * u, 600, t.footerText)
    fitText(ctx, `Use code ${referralCode}`, tx, qy + qr * 0.6, tw, 58 * u, 900, t.footerText)
    fitText(ctx, customFooter, tx, qy + qr * 0.9, tw, 24 * u, 500, t.footerText)
  }

  const downloadFlyerPng = async () => {
    setBusy(true)
    setExportError('')
    try {
      await document.fonts?.ready
      const images = await loadFlyerImages()
      if (!images) throw new Error('missing QR code')
      const canvas = document.createElement('canvas')
      paintFlyer(canvas, images)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('empty export')
      const link = document.createElement('a')
      link.download = `unihelp-${activeTemplate.id}-${activeResolution.id}-${referralCode}.png`
      link.href = URL.createObjectURL(blob)
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    } catch {
      setExportError('The flyer did not download. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  // Repaint the preview
  useEffect(() => {
    let active = true
    Promise.resolve(document.fonts?.ready)
      .then(loadFlyerImages)
      .then((images) => {
        if (!active || !images || !previewRef.current) return
        paintFlyer(previewRef.current, images)
      })
      .catch(() => {})
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTemplate, activeResolution, customTop, customAccent, customSub, customFooter, featureKey, referralLink, partnerProfile?.logo_url, partnerProfile?.banner_url, partnerProfile?.organization_name, partnerProfile?.display_name])

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-br from-violet-700 to-indigo-900 p-5 text-white sm:p-7">
        <h1 className="text-2xl font-bold sm:text-3xl">Flyer studio</h1>
        <p className="mt-1 max-w-lg text-sm text-violet-100">
          Make a flyer with your code, then share it. You earn 15% on every Premium upgrade.
        </p>
        <button
          type="button"
          onClick={() => copyText('link', referralLink)}
          className="mt-4 inline-flex max-w-full items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-bold text-violet-800"
        >
          {copiedId === 'link' ? <Check size={14} /> : <Link2 size={14} />}
          <span className="truncate">{copiedId === 'link' ? 'Link copied' : `Copy referral link (${referralCode})`}</span>
        </button>
      </header>

      {!isActivePartner ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {role === 'admin'
            ? 'You are signed in as an administrator. The shared assets list needs an active partner account. The flyer studio below works for you.'
            : role === 'applicant'
              ? 'Your application is still under review. The shared assets list opens when a UniHelp admin approves your partnership. You can still make flyers below.'
              : 'This account is not an active partner yet. The shared assets list opens after approval. You can still make flyers below.'}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>
      ) : null}

      <section className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Preview comes first on phones, sits on the right on desktop */}
        <div className="min-w-0 rounded-2xl bg-slate-900 p-3 sm:p-4 lg:sticky lg:top-4 lg:order-2">
          <canvas
            ref={previewRef}
            className="mx-auto block h-auto max-h-[68vh] w-auto max-w-full rounded-lg"
            aria-label="Flyer preview"
          />
          <button
            type="button"
            onClick={downloadFlyerPng}
            disabled={busy}
            className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-violet-500 text-sm font-bold text-white hover:bg-violet-400 disabled:opacity-60"
          >
            <Download size={16} />
            {busy ? 'Preparing PNG' : `Download PNG (${activeResolution.width}×${activeResolution.height})`}
          </button>
          {exportError ? <p role="alert" className="mt-2 text-xs text-red-300">{exportError}</p> : null}
          <div ref={qrWrapRef} className="hidden" aria-hidden="true">
            <QRCodeSVG value={referralLink} size={640} level="M" />
          </div>
        </div>

        <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Flyer size">
            {FLYER_RESOLUTIONS.map((res) => (
              <button
                key={res.id}
                type="button"
                aria-pressed={res.id === resolutionId}
                onClick={() => setResolutionId(res.id)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  res.id === resolutionId ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {res.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
            {['Design', 'Text', 'Features'].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
                className={`rounded-lg py-2 text-xs font-bold ${tab === name ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500'}`}
              >
                {name}
              </button>
            ))}
          </div>

          {tab === 'Design' ? (
            <div>
            <div className="mt-3 grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
              {FLYER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  aria-pressed={tpl.id === templateId}
                  onClick={() => selectTemplate(tpl)}
                  className={`min-w-0 rounded-lg border p-1.5 text-left ${tpl.id === templateId ? 'border-violet-600 ring-2 ring-violet-600' : 'border-slate-200'}`}
                >
                  <span className="block h-12 rounded-md" style={{ background: `linear-gradient(135deg, ${tpl.bg}, ${tpl.bgEnd})` }} />
                  <span className="mt-1 block truncate text-[11px] font-semibold text-slate-700">{tpl.name}</span>
                </button>
              ))}
            </div>
            </div>
          ) : null}

          {tab === 'Text' ? (
            <div>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              <input value={customTop} onChange={(e) => setCustomTop(e.target.value)} placeholder="Headline top"
                aria-label="Headline top" className="h-11 w-full rounded-lg border border-slate-200 px-3 text-base text-slate-800 sm:text-sm outline-none focus:border-violet-500" />
              <input value={customAccent} onChange={(e) => setCustomAccent(e.target.value)} placeholder="Headline accent"
                aria-label="Headline accent" className="h-11 w-full rounded-lg border border-slate-200 px-3 text-base text-slate-800 sm:text-sm outline-none focus:border-violet-500" />
              <input value={customSub} onChange={(e) => setCustomSub(e.target.value)} placeholder="Subheading"
                aria-label="Subheading" className="h-11 w-full rounded-lg border border-slate-200 px-3 text-base text-slate-800 sm:text-sm outline-none focus:border-violet-500" />
              <input value={customFooter} onChange={(e) => setCustomFooter(e.target.value)} placeholder="Footer note"
                aria-label="Footer note" className="h-11 w-full rounded-lg border border-slate-200 px-3 text-base text-slate-800 sm:text-sm outline-none focus:border-violet-500" />
            </div>
              <button type="button" onClick={resetCustomText} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <RotateCcw size={13} /> Reset text
              </button>
            </div>
          ) : null}

          {tab === 'Features' ? (
            <div>
              <div className="flex justify-end gap-3 text-xs font-semibold text-slate-500">
                <button type="button" onClick={() => setSelectedFeatures(FLYER_FEATURE_OPTIONS)}>Select all</button>
                <button type="button" onClick={() => setSelectedFeatures([])}>Clear</button>
              </div>
            <p className="mt-1 text-[11px] text-slate-500">Tick the features you want on the flyer.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {FLYER_FEATURE_OPTIONS.map((feature) => {
                const on = selectedFeatures.includes(feature)
                return (
                  <button
                    key={feature}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleFeature(feature)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold ${on ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-500'}`}
                  >
                    {on ? <Check size={12} /> : null}
                    {feature}
                  </button>
                )
              })}
            </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Copy-Paste Captions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <h2 className="text-sm font-bold text-slate-900">Captions to post with your flyer</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {captions.map((item) => (
            <div key={item.id} className="flex flex-col rounded-lg bg-slate-50 p-3.5">
              <h3 className="text-xs font-bold text-slate-700">{item.label}</h3>
              <p className="mt-2 flex-1 break-words text-xs leading-relaxed text-slate-600">{item.text}</p>
              <button type="button" onClick={() => copyText(item.id, item.text)} className="mt-3 inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700">
                {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
                {copiedId === item.id ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {materials.length ? (
        <section>
          <h2 className="mb-3 text-sm font-bold text-slate-900">Downloadable assets</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {materials.map((material) => (
              <article key={material.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-violet-700">
                  {material.asset_type === 'link' ? <Link2 size={17} /> : <FileText size={17} />}
                  <h3 className="text-xs font-bold text-slate-800">{material.title}</h3>
                </div>
                <p className="mt-2 text-xs text-slate-500">{material.description || 'Official UniHelp promotional resource.'}</p>
                <a href={material.asset_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600">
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