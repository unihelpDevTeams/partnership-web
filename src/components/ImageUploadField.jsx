import { useEffect, useState } from 'react'
import { ImagePlus } from 'lucide-react'

export default function ImageUploadField({ label, value, onChange, aspect = 'square', disabled = false }) {
  const [objectUrl, setObjectUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [objectUrl])

  const preview = value instanceof File ? objectUrl : value || ''

  const chooseImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.')
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Images must be 5 MB or smaller.')
      event.target.value = ''
      return
    }
    setError('')
    setObjectUrl(URL.createObjectURL(file))
    onChange(file)
  }

  return (
    <label className="block min-w-0 text-[11px] font-semibold text-slate-700">
      <span className="mb-2 block">{label}</span>
      <span className={`relative flex ${aspect === 'banner' ? 'aspect-[16/5]' : 'aspect-square max-w-36'} items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50`}>
        {preview ? <img src={preview} alt={`${label} preview`} className="h-full w-full object-cover" /> : <span className="flex flex-col items-center gap-2 text-slate-400"><ImagePlus size={20} /><span className="text-[10px]">Choose image</span></span>}
        <input type="file" accept="image/*" disabled={disabled} onChange={chooseImage} className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed" aria-label={`Upload ${label.toLowerCase()}`} />
      </span>
      <span className="mt-1.5 block text-[10px] font-normal text-slate-400">PNG, JPG or WebP · up to 5 MB</span>
      {error ? <span role="alert" className="mt-1 block text-[10px] font-normal text-red-600">{error}</span> : null}
    </label>
  )
}