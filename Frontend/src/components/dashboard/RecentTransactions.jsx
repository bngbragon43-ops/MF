function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value))
}

export default function RecentTransactions({ recent }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">Cinq dernières transactions</h2>
      {(recent || []).length === 0 ? <p className="mt-4 text-sm text-[#6f7974]">Aucune transaction.</p> : (
        <div className="mt-4 flex flex-col gap-3">
          {(recent || []).map((transaction) => (
            <div key={transaction.id} className="flex items-center justify-between gap-3 border-b border-[#e3e7e4] pb-3 last:border-0">
              <div><p className="text-sm font-semibold">{transaction.reference}</p><p className="text-xs text-[#6f7974]">{transaction.type} · {transaction.channel || ''}{transaction.destination_channel ? ` → ${transaction.destination_channel}` : ''}</p></div>
              <p className="text-sm font-bold text-[#004331]">{formatMoney(transaction.amount)} FCFA</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
