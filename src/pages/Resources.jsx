import { useEffect, useState } from 'react'
import { Download, FileText, Link2 } from 'lucide-react'
import { getPartnerMaterials } from '../services/partnerApi'

export default function Resources() {
  const [materials, setMaterials] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getPartnerMaterials().then((result) => { if (active) setMaterials(result.materials || []) })
      .catch((caught) => { if (active) setError(caught.message || 'Unable to load resources.') })
    return () => { active = false }
  }, [])

  return (
    <>
      <div><p className="mb-1.5 text-[10px] text-slate-400">Approved UniHelp materials</p><h1 className="text-2xl font-bold text-slate-900">Resources</h1></div>
      {error ? <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div> : null}
      {materials.length ? <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{materials.map((material) => <article key={material.id} className="rounded-lg border border-slate-200 bg-white p-4"><div className="flex items-center gap-2"><div className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-700">{material.asset_type === 'link' ? <Link2 size={17} /> : <FileText size={17} />}</div><h2 className="text-xs font-bold text-slate-800">{material.title}</h2></div><p className="mt-3 text-[10px] leading-5 text-slate-500">{material.description || 'Official UniHelp promotional resource.'}</p><a href={material.asset_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex h-8 items-center gap-2 rounded-lg border border-slate-200 px-3 text-[10px] font-bold text-slate-600"><Download size={14} />Open resource</a></article>)}</section> : <section className="mt-6 grid min-h-56 place-items-center rounded-lg border border-slate-200 bg-white px-6 text-center"><div><div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-700"><FileText size={20} /></div><h2 className="mt-4 text-sm font-bold text-slate-800">No materials available</h2><p className="mt-2 text-xs text-slate-500">UniHelp promotional assets will appear here when published for partners.</p></div></section>}
    </>
  )
}
