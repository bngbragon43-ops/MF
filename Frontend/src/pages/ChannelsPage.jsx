import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ChannelForm from '../components/channels/ChannelForm'
import ChannelList from '../components/channels/ChannelList'
import { createChannel, getChannels, updateChannel, updateChannelStatus } from '../services/channels'

function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value))
}

export default function ChannelsPage() {
  const [channels, setChannels] = useState([])
  const [globalBalance, setGlobalBalance] = useState('0.00')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const loadChannels = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getChannels()
      setChannels(data.data || [])
      setGlobalBalance(data.meta?.global_balance || '0.00')
    } catch {
      setError('Impossible de charger vos canaux. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadChannels, 0)
    return () => window.clearTimeout(timer)
  }, [loadChannels])

  const openCreate = () => {
    setEditing(null)
    setFormErrors({})
    setFormOpen(true)
  }

  const openEdit = (channel) => {
    setEditing(channel)
    setFormErrors({})
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
    setFormErrors({})
  }

  const submitForm = async (form) => {
    setSubmitting(true)
    setFormErrors({})
    try {
      if (editing) await updateChannel(editing.id, form)
      else await createChannel(form)
      closeForm()
      await loadChannels()
    } catch (requestError) {
      const response = requestError.response
      if (response?.status === 422) setFormErrors(response.data.errors || {})
      else setError('Impossible d’enregistrer le canal. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  const toggleChannel = async (channel) => {
    const action = channel.is_active ? 'désactiver' : 'activer'
    if (!window.confirm(`Voulez-vous ${action} le canal « ${channel.label} » ?`)) return
    try {
      await updateChannelStatus(channel.id, !channel.is_active)
      await loadChannels()
    } catch {
      setError('Impossible de changer le statut du canal. Veuillez réessayer.')
    }
  }

  return (
    <main className="min-h-screen bg-[#f2f4f1] p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
          <div>
            <Link to="/dashboard" className="text-sm font-semibold text-[#004331] hover:underline">← Tableau de bord</Link>
            <h1 className="mt-2 text-2xl font-bold text-[#191c1a]">Mes canaux</h1>
          </div>
          <button type="button" onClick={openCreate} className="rounded-lg border border-[#004331] bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0d5c46]">
            Ajouter un canal
          </button>
        </header>

        <section className="mt-5 rounded-xl bg-[#004331] p-5 text-white shadow-sm">
          <p className="text-sm text-white/75">Solde global consolidé</p>
          <p className="mt-1 text-3xl font-bold">{formatMoney(globalBalance)} FCFA</p>
          <p className="mt-2 text-xs text-white/70">Les canaux désactivés restent inclus dans le solde global.</p>
        </section>

        {error && <div role="alert" className="mt-5 rounded-lg border border-[#ba1a1a] bg-[#ffdad6] p-3 text-sm text-[#93000a]">{error}</div>}

        {formOpen && (
          <section className="mt-5 rounded-xl border border-[#dfe4e1] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-[#191c1a]">{editing ? 'Modifier le canal' : 'Créer un canal'}</h2>
            <ChannelForm key={editing?.id || 'new'} channel={editing} onSubmit={submitForm} onCancel={closeForm} errors={formErrors} submitting={submitting} />
          </section>
        )}

        <section className="mt-5">
          {loading ? (
            <div className="flex min-h-40 items-center justify-center rounded-xl bg-white"><span className="loading loading-spinner loading-lg" /></div>
          ) : channels.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#bfc9c2] bg-white p-8 text-center">
              <h2 className="text-lg font-bold text-[#191c1a]">Aucun canal pour le moment</h2>
              <p className="mt-2 text-sm text-[#6f7974]">Ajoutez votre premier canal pour suivre son solde.</p>
              <button type="button" onClick={openCreate} className="mt-4 rounded-lg border border-[#004331] bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white">Créer un canal</button>
            </div>
          ) : (
            <ChannelList channels={channels} onEdit={openEdit} onToggle={toggleChannel} />
          )}
        </section>
      </div>
    </main>
  )
}
