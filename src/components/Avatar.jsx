import { useState } from 'react'

// Shows the partner logo, then the account photo, then the name initials.
export default function Avatar({ user, partnerProfile, size = 'h-7 w-7', textClass = 'text-[10px]', rounded = 'rounded-full' }) {
  const src = partnerProfile?.logo_url || user?.photoURL || ''
  const [broken, setBroken] = useState(false)
  const initials = String(user?.displayName || user?.email || 'P').slice(0, 2).toUpperCase()

  if (src && !broken) {
    return (
      <img
        src={src}
        alt={user?.displayName || 'Profile picture'}
        onError={() => setBroken(true)}
        className={`${size} shrink-0 object-cover ${rounded}`}
      />
    )
  }

  return (
    <div className={`${size} grid shrink-0 place-items-center bg-gradient-to-br from-violet-600 to-indigo-600 font-bold text-white ${textClass} ${rounded}`}>
      {initials}
    </div>
  )
}
