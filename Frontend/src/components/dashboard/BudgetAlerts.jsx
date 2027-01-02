function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value))
}

export default function BudgetAlerts({ budgets, alerts }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">Budgets et alertes</h2>
      {(budgets || []).length === 0 ? <p className="mt-4 text-sm text-[#6f7974]">Aucun budget ce mois.</p> : (
        <div className="mt-4 flex flex-col gap-3">
          {(budgets || []).map((budget) => <div key={budget.id}><div className="flex justify-between gap-3 text-sm"><span className="font-semibold">{budget.category}</span><span>{formatMoney(budget.spent)} / {formatMoney(budget.monthly_limit)} FCFA</span></div><div className="mt-2 h-2 rounded-full bg-[#e3e7e4]"><div className="h-full rounded-full bg-[#004331]" style={{ width: `${Math.min(100, Number(budget.percentage))}%` }} /></div></div>)}
        </div>
      )}
      {(alerts || []).length > 0 && <div className="mt-5 flex flex-col gap-2">{(alerts || []).map((alert) => <div key={alert.id} className={`rounded-lg border p-3 text-sm ${alert.level === 'depassement' ? 'border-[#ba1a1a] bg-[#ffdad6] text-[#93000a]' : 'border-[#c69200] bg-[#fff2b3] text-[#725900]'}`}>{alert.message}</div>)}</div>}
    </section>
  )
}
