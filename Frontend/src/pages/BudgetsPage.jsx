import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import BudgetCard from '../components/budgets/BudgetCard'
import BudgetForm from '../components/budgets/BudgetForm'
import { createBudget, deleteBudget, getBudgets, updateBudget } from '../services/budgets'

const defaultMonth = new Date().getMonth() + 1
const defaultYear = new Date().getFullYear()

export default function BudgetsPage() {
  const [month, setMonth] = useState(defaultMonth)
  const [year, setYear] = useState(defaultYear)
  const [budgets, setBudgets] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getBudgets(month, year)
      setBudgets(data.data || [])
    } catch {
      setError('Impossible de charger les budgets. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }, [month, year])

  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [load])

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data || [])).catch(() => setError('Impossible de charger les catégories.'))
  }, [])

  const submit = async (payload) => {
    setSubmitting(true)
    setFormErrors({})
    try {
      if (editing) await updateBudget(editing.id, { monthly_limit: payload.monthly_limit })
      else await createBudget(payload)
      setFormOpen(false)
      setEditing(null)
      await load()
    } catch (requestError) {
      const response = requestError.response
      if (response?.status === 422) setFormErrors(response.data.errors || {})
      else setError('Impossible d’enregistrer le budget. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  const remove = async (budget) => {
    if (!window.confirm(`Supprimer le budget ${budget.category?.name || ''} ?`)) return
    try {
      await deleteBudget(budget.id)
      await load()
    } catch {
      setError('Impossible de supprimer le budget.')
    }
  }

  return (
    <main className="min-h-screen bg-[#f2f4f1] p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
          <div><Link to="/dashboard" className="text-sm font-semibold text-[#004331]">← Tableau de bord</Link><h1 className="mt-2 text-2xl font-bold">Budgets</h1></div>
          <button type="button" onClick={() => { setEditing(null); setFormErrors({}); setFormOpen(true) }} className="rounded-lg bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white">Créer un budget</button>
        </header>
        <section className="mt-5 flex gap-3 rounded-xl bg-white p-4 shadow-sm">
          <select value={month} onChange={(event) => setMonth(Number(event.target.value))} className="min-h-11 rounded-lg border border-[#bfc9c2] px-3">{Array.from({ length: 12 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select>
          <input type="number" min="1000" max="9999" value={year} onChange={(event) => setYear(Number(event.target.value))} className="min-h-11 rounded-lg border border-[#bfc9c2] px-3" />
        </section>
        {error && <div role="alert" className="mt-5 rounded-lg border border-[#ba1a1a] bg-[#ffdad6] p-3 text-sm text-[#93000a]">{error}</div>}
        {formOpen && <section className="mt-5 rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 text-xl font-bold">{editing ? 'Modifier le budget' : 'Créer un budget'}</h2><BudgetForm key={editing?.id || 'new'} categories={categories} budget={editing} onSubmit={submit} onCancel={() => { setFormOpen(false); setEditing(null) }} errors={formErrors} submitting={submitting} /></section>}
        <section className="mt-5">
          {loading ? <div className="flex min-h-40 items-center justify-center rounded-xl bg-white"><span className="loading loading-spinner loading-lg" /></div> :
            budgets.length === 0 ? <div className="rounded-xl bg-white p-8 text-center">Aucun budget pour ce mois.</div> :
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{budgets.map((budget) => <BudgetCard key={budget.id} budget={budget} onEdit={(item) => { setEditing(item); setFormErrors({}); setFormOpen(true) }} onDelete={remove} />)}</div>}
        </section>
      </div>
    </main>
  )
}
