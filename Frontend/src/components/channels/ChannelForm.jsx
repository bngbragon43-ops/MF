import { useState } from 'react'

const channelTypes = [
  { value: 'especes', label: 'Espèces' },
  { value: 'mtn_momo', label: 'MTN MoMo' },
  { value: 'orange_money', label: 'Orange Money' },
  { value: 'banque', label: 'Banque' },
]

export default function ChannelForm({ channel, onSubmit, onCancel, errors = {}, submitting = false }) {
  const [form, setForm] = useState({
    type: channel?.type || 'especes',
    label: channel?.label || '',
    initial_balance: channel?.initial_balance ?? '0',
  })

  const change = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const submit = (event) => {
    event.preventDefault()
    onSubmit(form)
  }

  const fieldError = (name) => errors[name]?.[0]

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[#191c1a]">Type de canal</span>
        <select name="type" value={form.type} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5 py-2.5 text-base outline-none focus:border-[#004331] focus:ring-2 focus:ring-[#004331]">
          {channelTypes.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        {fieldError('type') && <span className="text-sm text-[#ba1a1a]">{fieldError('type')}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[#191c1a]">Nom du canal</span>
        <input name="label" value={form.label} onChange={change} maxLength={100} placeholder="Ex. Portefeuille principal" className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5 py-2.5 text-base outline-none focus:border-[#004331] focus:ring-2 focus:ring-[#004331]" />
        {fieldError('label') && <span className="text-sm text-[#ba1a1a]">{fieldError('label')}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[#191c1a]">Solde initial</span>
        <input name="initial_balance" type="number" min="0" step="0.01" value={form.initial_balance} onChange={change} inputMode="decimal" className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5 py-2.5 text-base outline-none focus:border-[#004331] focus:ring-2 focus:ring-[#004331]" />
        {fieldError('initial_balance') && <span className="text-sm text-[#ba1a1a]">{fieldError('initial_balance')}</span>}
      </label>

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-[#bfc9c2] px-4 py-2.5 text-sm font-semibold text-[#3f4944] hover:bg-[#f2f4f1]">
          Annuler
        </button>
        <button type="submit" disabled={submitting} className="rounded-lg border border-[#004331] bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0d5c46] disabled:opacity-60">
          {submitting ? 'Enregistrement…' : channel ? 'Enregistrer' : 'Créer le canal'}
        </button>
      </div>
    </form>
  )
}
