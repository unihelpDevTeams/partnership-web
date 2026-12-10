import { useEffect, useState } from 'react'
import { PackagePlus, Search, ShoppingBag } from 'lucide-react'
import { fetchPartnerData } from '../services/partnerData'

export default function Marketplace() {
  const [listings, setListings] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchPartnerData().then((data) => {
      if (active) setListings(data.marketplace)
    }).catch(() => {}).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const filteredListings = listings.filter((listing) => `${listing.title} ${listing.category}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <><div className="flex items-end justify-between"><div><p className="mb-1.5 text-[10px] text-slate-400">Student store</p><h1 className="text-2xl font-bold text-slate-900">Marketplace</h1></div><button className="flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-[11px] font-bold text-white"><PackagePlus size={16} />Add listing</button></div>
      <section className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-400">Your listings</p><strong className="mt-2 block text-2xl">{loading ? '...' : listings.length.toLocaleString()}</strong></div><div className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-400">Orders and partner revenue</p><strong className="mt-2 block text-sm text-slate-500">Not available from current API</strong></div></section>
      <section className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="flex h-17 items-center justify-between border-b border-slate-100 px-4"><h2 className="text-[13px] font-bold">Your listings</h2><div className="flex h-9 w-48 items-center gap-2 rounded-lg border border-slate-200 px-2.5 text-slate-400"><Search size={15} /><input aria-label="Search listings" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 text-[11px] outline-none" placeholder="Search listings" /></div></div><div className="overflow-x-auto"><div className="min-w-[600px]"><div className="grid h-10 grid-cols-[2fr_1fr_0.8fr_0.7fr] items-center px-4 text-[9px] font-bold text-slate-400"><span>Listing</span><span>Category</span><span>Price</span><span>Status</span></div>{filteredListings.map((listing) => <div key={listing.id} className="grid h-16 grid-cols-[2fr_1fr_0.8fr_0.7fr] items-center border-t border-slate-100 px-4 text-[10px]"><div className="flex items-center gap-2"><div className="grid h-8 w-8 place-items-center rounded-lg bg-orange-50 text-orange-600"><ShoppingBag size={16} /></div><strong className="text-slate-800">{listing.title}</strong></div><span className="text-slate-500">{listing.category}</span><span className="text-slate-600">{listing.price ? `₦${Number(listing.price).toLocaleString()}` : 'Not set'}</span><span className="w-fit rounded-full bg-slate-100 px-2 py-1 text-[9px] text-slate-600">{listing.status}</span></div>)}</div>{!loading && filteredListings.length === 0 ? <p className="px-4 py-10 text-center text-xs text-slate-400">{search ? 'No listings match your search.' : 'No marketplace listings found for this account.'}</p> : null}</div></section></>
  )
}
