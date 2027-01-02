import { useState } from 'react'

const defaultTransactionDate = new Date().toISOString().slice(0, 16)

export default function TransactionForm({ channels, categories, onSubmit, onCancel, errors = {}, submitting = false }) {
  const [form, setForm] = useState({
    type: 'revenu',
    amount: '',
    fees: '0',
    description: '',
    channel_id: '',
    category_id: '',
    destination_channel_id: '',
    transaction_date: defaultTransactionDate,
  })

  const change = (event) => {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'type' && value === 'transfert' ? { category_id: '' } : {}),
    }))
  }

  const submit = (event) => {
    event.preventDefault()
    const payload = {
      ...form,
      amount: String(form.amount),
      fees: String(form.fees || 0),
      channel_id: Number(form.channel_id),
      category_id: form.type === 'transfert' ? null : Number(form.category_id),
      destination_channel_id: form.type === 'transfert' ? Number(form.destination_channel_id) : null,
      transaction_date: new Date(form.transaction_date).toISOString(),
    }
    onSubmit(payload)
  }

  const fieldError = (name) => errors[name]?.[0]
  const visibleCategories = categories.filter((category) => category.type === (form.type === 'revenu' ? 'revenu' : 'depense'))

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2" noValidate>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Type</span>
        <select name="type" value={form.type} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5">
          <option value="revenu">Revenu</option>
          <option value="depense">Dépense</option>
          <option value="transfert">Transfert</option>
        </select>
        {fieldError('type') && <span className="text-sm text-[#ba1a1a]">{fieldError('type')}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Montant</span>
        <input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5" />
        {fieldError('amount') && <span className="text-sm text-[#ba1a1a]">{fieldError('amount')}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Frais</span>
        <input name="fees" type="number" min="0" step="0.01" value={form.fees} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5" />
        {fieldError('fees') && <span className="text-sm text-[#ba1a1a]">{fieldError('fees')}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Date</span>
        <input name="transaction_date" type="datetime-local" value={form.transaction_date} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5" />
        {fieldError('transaction_date') && <span className="text-sm text-[#ba1a1a]">{fieldError('transaction_date')}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Canal source</span>
        <select name="channel_id" value={form.channel_id} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5">
          <option value="">Choisir</option>
          {channels.filter((channel) => channel.is_active).map((channel) => <option key={channel.id} value={channel.id}>{channel.label}</option>)}
        </select>
        {fieldError('channel_id') && <span className="text-sm text-[#ba1a1a]">{fieldError('channel_id')}</span>}
      </label>

      {form.type === 'transfert' ? (
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Canal destination</span>
          <select name="destination_channel_id" value={form.destination_channel_id} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5">
            <option value="">Choisir</option>
            {channels.filter((channel) => channel.is_active && String(channel.id) !== String(form.channel_id)).map((channel) => <option key={channel.id} value={channel.id}>{channel.label}</option>)}
          </select>
          {fieldError('destination_channel_id') && <span className="text-sm text-[#ba1a1a]">{fieldError('destination_channel_id')}</span>}
        </label>
      ) : (
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Catégorie</span>
          <select name="category_id" value={form.category_id} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5">
            <option value="">Choisir</option>
            {visibleCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          {fieldError('category_id') && <span className="text-sm text-[#ba1a1a]">{fieldError('category_id')}</span>}
        </label>
      )}

      <label className="flex flex-col gap-1 md:col-span-2">
        <span className="text-sm font-semibold">Description</span>
        <input name="description" value={form.description} onChange={change} maxLength={255} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5" />
      </label>

      <div className="flex justify-end gap-2 md:col-span-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-[#bfc9c2] px-4 py-2.5 text-sm font-semibold">Annuler</button>
        <button type="submit" disabled={submitting} className="rounded-lg border border-[#004331] bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {submitting ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  )
}
