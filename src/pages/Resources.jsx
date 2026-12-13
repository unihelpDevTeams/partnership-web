import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, FileText, Link2, Sparkles } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useAuth } from '../context/useAuth'
import { getPartnerMaterials } from '../services/partnerApi'

export default function Resources() {
  const { partnerProfile } = useAuth()
  const [materials, setMaterials] = useState([])
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState('')
  const qrWrapRef = useRef(null)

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
      grad.addColorStop(0, '#6d28d9')
      grad.addColorStop(0.5, '#4338ca')
      grad.addColorStop(1, '#312e81')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 1080, 1350)

      ctx.fillStyle = '#ffffff'
      ctx.font = '800 68px Inter, system-ui, sans-serif'
      ctx.fillText('Study Smarter', 88, 220)
      ctx.fillText('with UniHelp', 88, 305)

      ctx.fillStyle = '#e0e7ff'
      ctx.font = '600 32px Inter, system-ui, sans-serif'
      ctx.fillText('Past Questions  •  Formula Hub  •  Campus Chat', 88, 385)

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(88, 500, 904, 520, 36)
      ctx.fill()

      ctx.drawImage(img, 148, 560, 400, 400)

      ctx.fillStyle = '#64748b'
      ctx.font = '700 26px Inter, system-ui, sans-serif'
      ctx.fillText('SCAN TO DOWNLOAD', 590, 680)

      ctx.fillStyle = '#0f172a'
      ctx.font = '800 40px Inter, system-ui, sans-serif'
      ctx.fillText(`Code: ${referralCode}`, 590, 750)

      ctx.fillStyle = '#6d28d9'
      ctx.font = '600 24px Inter, system-ui, sans-serif'
      ctx.fillText('myunihelp.com.ng', 590, 815)

      ctx.fillStyle = '#c7d2fe'
      ctx.font = '500 28px Inter, system-ui, sans-serif'
      ctx.fillText('Join thousands of students studying smarter on UniHelp.', 88, 1220)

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
      grad.addColorStop(0, '#6d28d9')
      grad.addColorStop(0.5, '#4338ca')
      grad.addColorStop(1, '#312e81')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 1080, 1350)

      ctx.fillStyle = '#ffffff'
      ctx.font = '800 68px Inter, system-ui, sans-serif'
      ctx.fillText('Study Smarter', 88, 220)
      ctx.fillText('with UniHelp', 88, 305)

      ctx.fillStyle = '#e0e7ff'
      ctx.font = '600 32px Inter, system-ui, sans-serif'
      ctx.fillText('Past Questions  •  Formula Hub  •  Campus Chat', 88, 385)

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(88, 500, 904, 520, 36)
      ctx.fill()

      ctx.drawImage(img, 148, 560, 400, 400)

      ctx.fillStyle = '#64748b'
      ctx.font = '700 26px Inter, system-ui, sans-serif'
      ctx.fillText('SCAN TO DOWNLOAD', 590, 680)

      ctx.fillStyle = '#0f172a'
      ctx.font = '800 40px Inter, system-ui, sans-serif'
      ctx.fillText(`Code: ${referralCode}`, 590, 750)

      ctx.fillStyle = '#6d28d9'
      ctx.font = '600 24px Inter, system-ui, sans-serif'
      ctx.fillText('myunihelp.com.ng', 590, 815)

      ctx.fillStyle = '#c7d2fe'
      ctx.font = '500 28px Inter, system-ui, sans-serif'
      ctx.fillText('Join thousands of students studying smarter on UniHelp.', 88, 1220)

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
      grad.addColorStop(0, '#6d28d9')
      grad.addColorStop(0.5, '#4338ca')
      grad.addColorStop(1, '#312e81')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 1080, 1350)

      ctx.fillStyle = '#ffffff'
      ctx.font = '800 68px Inter, system-ui, sans-serif'
      ctx.fillText('Study Smarter', 88, 220)
      ctx.fillText('with UniHelp', 88, 305)

      ctx.fillStyle = '#e0e7ff'
      ctx.font = '600 32px Inter, system-ui, sans-serif'
      ctx.fillText('Past Questions  •  Formula Hub  •  Campus Chat', 88, 385)

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.roundRect(88, 500, 904, 520, 36)
      ctx.fill()

      ctx.drawImage(img, 148, 560, 400, 400)

      ctx.fillStyle = '#64748b'
      ctx.font = '700 26px Inter, system-ui, sans-serif'
      ctx.fillText('SCAN TO DOWNLOAD', 590, 680)

      ctx.fillStyle = '#0f172a'
      ctx.font = '800 40px Inter, system-ui, sans-serif'
      ctx.fillText(`Code: ${referralCode}`, 590, 750)

      ctx.fillStyle = '#6d28d9'
      ctx.font = '600 24px Inter, system-ui, sans-serif'
      ctx.fillText('myunihelp.com.ng', 590, 815)

      ctx.fillStyle = '#c7d2fe'
      ctx.font = '500 28px Inter, system-ui, sans-serif'
      ctx.fillText('Join thousands of students studying smarter on UniHelp.', 88, 1220)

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

        {/* Branded Flyer / QR Card */}
        <div className="flex flex-col justify-between rounded-xl border border-violet-200/80 bg-gradient-to-br from-violet-700 via-indigo-700 to-violet-900 p-6 text-white shadow-sm">
          <div>
            <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              Campus Flyer Preview
            </span>
            <h2 className="mt-3 text-xl font-extrabold leading-tight">Study Smarter with UniHelp</h2>
            <p className="mt-1.5 text-xs text-violet-100">
              Past Questions &bull; Formula Hub &bull; Campus Chat
            </p>
          </div>

          <div ref={qrWrapRef} className="my-5 flex items-center gap-4 rounded-xl bg-white p-3.5 text-slate-900">
            <QRCodeSVG value={referralLink} size={84} level="M" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Scan to download</p>
              <p className="mt-1 text-xs font-bold text-slate-800">Use code: {referralCode}</p>
              <p className="mt-1 truncate text-[10px] text-slate-500">{referralLink}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-violet-200">
              Ready for WhatsApp Status, Instagram, or print.
            </p>
            <button
              onClick={downloadFlyerPng}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-[11px] font-bold text-violet-700 shadow-xs transition hover:bg-violet-50"
            >
              <Download size={14} />
              Download Flyer (PNG)
            </button>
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
