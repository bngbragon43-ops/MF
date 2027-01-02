import { useState } from 'react'

const defaultMonth = new Date().getMonth() + 1
const defaultYear = new Date().getFullYear()

export default function BudgetForm({ categories, budget, onSubmit, onCancel, errors = {}, submitting = false }) {
  const [form, setForm] = useState({
    category_id: budget?.category_id || '',
    monthly_limit: budget?.monthly_limit || '',
    period_month: budget?.period_month || defaultMonth,
    period_year: budget?.period_year || defaultYear,
  })

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const fieldError = (name) => errors[name]?.[0]
  const submit = (event) => {
    event.preventDefault()
    onSubmit({
      ...form,
      category_id: Number(form.category_id),
      monthly_limit: String(form.monthly_limit),
      period_month: Number(form.period_month),
      period_year: Number(form.period_year),
    })
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2" noValidate>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Catégorie de dépense</span>
        <select name="category_id" value={form.category_id} onChange={change} disabled={Boolean(budget)} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5">
          <option value="">Choisir</option>
          {categories.filter((category) => category.type === 'depense').map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        {fieldError('category_id') && <span className="text-sm text-[#ba1a1a]">{fieldError('category_id')}</span>}
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Limite mensuelle</span>
        <input name="monthly_limit" type="number" min="0.01" step="0.01" value={form.monthly_limit} onChange={change} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5" />
        {fieldError('monthly_limit') && <span className="text-sm text-[#ba1a1a]">{fieldError('monthly_limit')}</span>}
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Mois</span>
        <input name="period_month" type="number" min="1" max="12" value={form.period_month} onChange={change} disabled={Boolean(budget)} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5" />
        {fieldError('period_month') && <span className="text-sm text-[#ba1a1a]">{fieldError('period_month')}</span>}
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Année</span>
        <input name="period_year" type="number" min="1000" max="9999" value={form.period_year} onChange={change} disabled={Boolean(budget)} className="min-h-11 rounded-lg border border-[#bfc9c2] bg-[#f2f4f1] px-3.5" />
        {fieldError('period_year') && <span className="text-sm text-[#ba1a1a]">{fieldError('period_year')}</span>}
      </label>
      <div className="flex justify-end gap-2 md:col-span-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-[#bfc9c2] px-4 py-2.5 text-sm font-semibold">Annuler</button>
        <button type="submit" disabled={submitting} className="rounded-lg border border-[#004331] bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{submitting ? 'Enregistrement…' : budget ? 'Enregistrer' : 'Créer le budget'}</button>
      </div>
    </form>
  )
}
