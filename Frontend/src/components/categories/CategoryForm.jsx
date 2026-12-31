import { useState } from 'react'

export default function CategoryForm({ type, category, onSubmit, onCancel, errors = {}, submitting = false }) {
  const [form, setForm] = useState({
    name: category?.name || '',
    type: category?.type || type,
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
        <span className="text-sm font-semibold text-[#191c1a]">Nom</span>
        <input name="name" value={form.name} onChange={change} maxLength={100} placeholder="Ex. Vente en ligne" className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5 py-2.5 text-base outline-none focus:border-[#004331] focus:ring-2 focus:ring-[#004331]" />
        {fieldError('name') && <span className="text-sm text-[#ba1a1a]">{fieldError('name')}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[#191c1a]">Type</span>
        <select name="type" value={form.type} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5 py-2.5 text-base outline-none focus:border-[#004331] focus:ring-2 focus:ring-[#004331]">
          <option value="depense">Dépense</option>
          <option value="revenu">Revenu</option>
        </select>
        {fieldError('type') && <span className="text-sm text-[#ba1a1a]">{fieldError('type')}</span>}
      </label>

      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-[#bfc9c2] px-4 py-2.5 text-sm font-semibold text-[#3f4944] hover:bg-[#f2f4f1]">Annuler</button>
        <button type="submit" disabled={submitting} className="rounded-lg border border-[#004331] bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0d5c46] disabled:opacity-60">
          {submitting ? 'Enregistrement…' : category ? 'Enregistrer' : 'Ajouter'}
        </button>
      </div>
    </form>
  )
}
