import { useEffect, useState } from 'react'

export default function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const goOffline = () => setOffline(true)
    const goOnline = () => setOffline(false)
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])

  if (!offline) return null
  return (
    <div role="alert" className="fixed z-50 inset-x-0 top-0 px-4 py-3 bg-[#93000a] text-white text-center text-sm font-semibold shadow">
      Vous êtes hors ligne. Vérifiez votre connexion Internet.
    </div>
  )
}
