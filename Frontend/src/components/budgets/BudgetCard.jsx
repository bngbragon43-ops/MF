function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value))
}

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const percentage = Math.min(100, Number(budget.percentage))
  const exceeded = Number(budget.spent) > Number(budget.monthly_limit)
  const approach = !exceeded && Number(budget.percentage) >= 80
  return (
    <article className="rounded-xl border border-[#dfe4e1] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div><h3 className="text-lg font-bold">{budget.category?.name || 'Catégorie'}</h3><p className="mt-1 text-sm text-[#6f7974]">{budget.period_month}/{budget.period_year}</p></div>
        <p className="text-lg font-bold text-[#004331]">{formatMoney(budget.spent)} / {formatMoney(budget.monthly_limit)} FCFA</p>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#e3e7e4]"><div className={`h-full ${exceeded ? 'bg-[#ba1a1a]' : approach ? 'bg-[#c69200]' : 'bg-[#004331]'}`} style={{ width: `${percentage}%` }} /></div>
      <p className={`mt-2 text-sm font-semibold ${exceeded ? 'text-[#93000a]' : approach ? 'text-[#725900]' : 'text-[#004331]'}`}>
        {exceeded ? 'Budget dépassé' : approach ? 'Attention : 80 % du budget atteint' : 'Budget dans la limite'}
      </p>
      <p className="mt-1 text-sm text-[#6f7974]">Reste : {formatMoney(budget.remaining)} FCFA</p>
      <div className="mt-4 flex gap-2 border-t border-[#e3e7e4] pt-3">
        <button type="button" onClick={() => onEdit(budget)} className="rounded-lg border border-[#004331] px-3 py-2 text-sm font-semibold text-[#004331]">Modifier</button>
        <button type="button" onClick={() => onDelete(budget)} className="rounded-lg border border-[#ba1a1a] px-3 py-2 text-sm font-semibold text-[#93000a]">Supprimer</button>
      </div>
    </article>
  )
}
