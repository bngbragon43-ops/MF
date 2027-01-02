import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import { getAlerts, markAlertRead } from '../services/budgets'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [alerts, setAlerts] = useState([])
  const [alertsError, setAlertsError] = useState('')

  useEffect(() => {
    api.get('/me')
      .then(({ data }) => setProfile(data))
      .catch(() => {
        localStorage.removeItem('myfinance_token')
        localStorage.removeItem('myfinance_user')
        navigate('/login', { replace: true })
      })
      .finally(() => setLoading(false))
    getAlerts()
      .then((data) => setAlerts((data.data || []).filter((alert) => !alert.is_read)))
      .catch(() => setAlertsError('Impossible de charger les alertes.'))
  }, [navigate])

  const logout = async () => {
    try {
      await api.post('/logout')
    } finally {
      localStorage.removeItem('myfinance_token')
      localStorage.removeItem('myfinance_user')
      navigate('/login', { replace: true })
    }

  }

  const readAlert = async (id) => {
    try {
      await markAlertRead(id)
      setAlerts((current) => current.filter((alert) => alert.id !== id))
    } catch {
      setAlertsError('Impossible de marquer l’alerte comme lue.')
    }
  }

  if (loading) {
    return <main className="min-h-screen flex items-center justify-center"><span className="loading loading-spinner loading-lg" /></main>
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <header className="navbar bg-white rounded-box shadow-sm px-4">
          <span className="text-xl font-bold text-primary flex-1">MYFINANCE</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={logout}>Déconnexion</button>
        </header>
        <section className="card bg-white shadow mt-6">
          <div className="card-body">
            <h1 className="card-title">Tableau de bord</h1>
            <p>Bienvenue, {profile?.user?.first_name} {profile?.user?.last_name}.</p>
            <div className="badge badge-primary mt-2">{profile?.role}</div>
            <Link to="/canaux" className="btn btn-primary mt-5">Mes canaux</Link>
            <Link to="/categories" className="btn btn-outline btn-primary mt-5 ml-2">Mes catégories</Link>
            <Link to="/transactions" className="btn btn-outline btn-primary mt-5 ml-2">Transactions</Link>
            <Link to="/budgets" className="btn btn-outline btn-primary mt-5 ml-2">Budgets</Link>
            <Link to="/dashboard" className="btn btn-outline btn-primary mt-5 ml-2">Statistiques</Link>
            {alertsError && <p role="alert" className="mt-3 text-sm text-[#93000a]">{alertsError}</p>}
            {alerts.length > 0 && <div className="mt-5 flex flex-col gap-2">{alerts.map((alert) => <div key={alert.id} className={`rounded-lg border p-3 text-sm ${alert.level === 'depassement' ? 'border-[#ba1a1a] bg-[#ffdad6] text-[#93000a]' : 'border-[#c69200] bg-[#fff2b3] text-[#725900]'}`}><p>{alert.message}</p><button type="button" onClick={() => readAlert(alert.id)} className="mt-2 text-xs font-semibold underline">Marquer comme lue</button></div>)}</div>}
          </div>
        </section>
      </div>
    </main>
  )
}
