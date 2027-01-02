import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import BalanceCards from '../components/dashboard/BalanceCards'
import BudgetAlerts from '../components/dashboard/BudgetAlerts'
import CategoryChart from '../components/dashboard/CategoryChart'
import ChannelChart from '../components/dashboard/ChannelChart'
import RecentTransactions from '../components/dashboard/RecentTransactions'
import TotalsCards from '../components/dashboard/TotalsCards'
import { getDashboard } from '../services/dashboard'

const now = new Date()
const defaultMonth = now.getMonth() + 1
const defaultYear = now.getFullYear()

export default function DashboardStatsPage() {
  const navigate = useNavigate()
  const [month, setMonth] = useState(defaultMonth)
  const [year, setYear] = useState(defaultYear)
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getDashboard(month, year)
      .then((data) => active && setDashboard(data))
      .catch(() => active && setError('Impossible de charger le tableau de bord. Veuillez réessayer.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [month, year])

  const changeMonth = (value) => {
    setLoading(true)
    setError('')
    setMonth(Number(value))
  }

  const changeYear = (value) => {
    setLoading(true)
    setError('')
    setYear(Number(value))
  }

  const logout = async () => {
    try {
      await api.post('/logout')
    } finally {
      localStorage.removeItem('myfinance_token')
      localStorage.removeItem('myfinance_user')
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className="min-h-screen bg-[#f2f4f1] p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
          <div><Link to="/account-dashboard" className="text-sm font-semibold text-[#004331]">← Compte</Link><h1 className="mt-2 text-2xl font-bold">Tableau de bord</h1></div>
          <div className="flex gap-2"><select value={month} onChange={(event) => changeMonth(event.target.value)} className="min-h-11 rounded-lg border border-[#bfc9c2] px-3">{Array.from({ length: 12 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select><input type="number" min="1000" max="9999" value={year} onChange={(event) => changeYear(event.target.value)} className="min-h-11 w-24 rounded-lg border border-[#bfc9c2] px-3" /><button type="button" onClick={logout} className="rounded-lg border border-[#bfc9c2] px-3 text-sm font-semibold">Déconnexion</button></div>
        </header>
        {error && <div role="alert" className="mt-5 rounded-lg border border-[#ba1a1a] bg-[#ffdad6] p-3 text-sm text-[#93000a]">{error}</div>}
        {loading ? <div className="mt-5 flex min-h-60 items-center justify-center rounded-xl bg-white"><span className="loading loading-spinner loading-lg" /></div> : dashboard ? (
          <div className="mt-5 flex flex-col gap-5">
            <BalanceCards balance={dashboard.balance} />
            <TotalsCards totals={dashboard.totals} />
            <ChannelChart byChannel={dashboard.by_channel} />
            <CategoryChart categories={dashboard.by_category} />
            <BudgetAlerts budgets={dashboard.budgets} alerts={dashboard.alerts} />
            <RecentTransactions recent={dashboard.recent} />
            <div className="flex flex-wrap gap-3"><Link to="/transactions" className="rounded-lg bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white">Ajouter une transaction</Link><Link to="/transactions" className="rounded-lg border border-[#004331] px-4 py-2.5 text-sm font-semibold text-[#004331]">Transférer</Link></div>
          </div>
        ) : null}
      </div>
    </main>
  )
}
