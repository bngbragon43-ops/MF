import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/me')
      .then(({ data }) => setProfile(data))
      .catch(() => {
        localStorage.removeItem('myfinance_token')
        localStorage.removeItem('myfinance_user')
        navigate('/login', { replace: true })
      })
      .finally(() => setLoading(false))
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
          </div>
        </section>
      </div>
    </main>
  )
}
