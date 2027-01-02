import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TransactionForm from '../components/transactions/TransactionForm'
import TransactionList from '../components/transactions/TransactionList'
import api from '../api'
import { createTransaction, deleteTransaction, getTransaction, getTransactions } from '../services/transactions'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [channels, setChannels] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 })
  const [filters, setFilters] = useState({ type: '', status: '', date_from: '', date_to: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [detail, setDetail] = useState(null)

  const load = useCallback(async (page = 1) => {
    setLoading(true)
    setError('')
    try {
      const data = await getTransactions({ ...filters, page })
      setTransactions(data.data || [])
      setPagination({ current_page: data.meta?.current_page || 1, last_page: data.meta?.last_page || 1 })
    } catch {
      setError('Impossible de charger les transactions. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    const timer = window.setTimeout(() => load(1), 0)
    return () => window.clearTimeout(timer)
  }, [load])

  useEffect(() => {
    Promise.all([api.get('/channels'), api.get('/categories')])
      .then(([channelsResponse, categoriesResponse]) => {
        setChannels(channelsResponse.data.data || [])
        setCategories(categoriesResponse.data.data || [])
      })
      .catch(() => setError('Impossible de charger les canaux ou catégories.'))
  }, [])

  const submitForm = async (payload) => {
    setSubmitting(true)
    setFormErrors({})
    try {
      await createTransaction(payload)
      setFormOpen(false)
      await load(pagination.current_page)
    } catch (requestError) {
      const response = requestError.response
      if (response?.status === 422) setFormErrors(response.data.errors || {})
      else setError('Impossible d’enregistrer la transaction. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  const showDetail = async (transaction) => {
    try {
      const data = await getTransaction(transaction.id)
      setDetail(data.data)
    } catch {
      setError('Impossible de charger le détail.')
    }
  }

  const removeTransaction = async (transaction) => {
    if (!window.confirm(`Supprimer la transaction ${transaction.reference} ?`)) return
    try {
      await deleteTransaction(transaction.id)
      await load(pagination.current_page)
    } catch {
      setError('Impossible de supprimer la transaction.')
    }
  }

  const changeFilter = (event) => setFilters((current) => ({ ...current, [event.target.name]: event.target.value }))

  return (
    <main className="min-h-screen bg-[#f2f4f1] p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
          <div><Link to="/dashboard" className="text-sm font-semibold text-[#004331]">← Tableau de bord</Link><h1 className="mt-2 text-2xl font-bold">Transactions</h1></div>
          <button type="button" onClick={() => setFormOpen(true)} className="rounded-lg bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white">Nouvelle transaction</button>
        </header>

        <section className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-white p-4 shadow-sm md:grid-cols-4">
          <select name="type" value={filters.type} onChange={changeFilter} className="min-h-11 rounded-lg border border-[#bfc9c2] px-3"><option value="">Tous types</option><option value="revenu">Revenu</option><option value="depense">Dépense</option><option value="transfert">Transfert</option></select>
          <select name="status" value={filters.status} onChange={changeFilter} className="min-h-11 rounded-lg border border-[#bfc9c2] px-3"><option value="">Tous statuts</option><option value="en_attente">En attente</option><option value="confirmee">Confirmée</option><option value="echouee">Échouée</option></select>
          <input name="date_from" type="date" value={filters.date_from} onChange={changeFilter} className="min-h-11 rounded-lg border border-[#bfc9c2] px-3" />
          <input name="date_to" type="date" value={filters.date_to} onChange={changeFilter} className="min-h-11 rounded-lg border border-[#bfc9c2] px-3" />
        </section>

        {error && <div role="alert" className="mt-5 rounded-lg border border-[#ba1a1a] bg-[#ffdad6] p-3 text-sm text-[#93000a]">{error}</div>}

        {formOpen && <section className="mt-5 rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 text-xl font-bold">Nouvelle transaction</h2><TransactionForm channels={channels} categories={categories} onSubmit={submitForm} onCancel={() => setFormOpen(false)} errors={formErrors} submitting={submitting} /></section>}

        {detail && <section className="mt-5 rounded-xl bg-white p-5 shadow-sm"><button type="button" onClick={() => setDetail(null)} className="text-sm font-semibold text-[#004331]">Fermer</button><h2 className="mt-3 text-xl font-bold">{detail.reference}</h2><p className="mt-2 text-sm">Type : {detail.type}</p><p className="text-sm">Montant : {detail.amount} FCFA</p><p className="text-sm">Frais : {detail.fees} FCFA</p><p className="text-sm">Statut : {detail.status}</p><p className="text-sm">Historique : {detail.status_histories?.length || 0}</p></section>}

        <section className="mt-5">
          {loading ? <div className="flex min-h-40 items-center justify-center rounded-xl bg-white"><span className="loading loading-spinner loading-lg" /></div> :
            transactions.length === 0 ? <div className="rounded-xl bg-white p-8 text-center">Aucune transaction pour le moment.</div> :
            <TransactionList transactions={transactions} onDetail={showDetail} onDelete={removeTransaction} />}
          {pagination.last_page > 1 && <div className="mt-4 flex justify-center gap-2"><button type="button" disabled={pagination.current_page <= 1} onClick={() => load(pagination.current_page - 1)} className="rounded border px-3 py-2">Précédent</button><span className="px-3 py-2">{pagination.current_page}/{pagination.last_page}</span><button type="button" disabled={pagination.current_page >= pagination.last_page} onClick={() => load(pagination.current_page + 1)} className="rounded border px-3 py-2">Suivant</button></div>}
        </section>
      </div>
    </main>
  )
}
