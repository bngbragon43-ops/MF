function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value))
}

export default function TransactionList({ transactions, onDetail, onDelete }) {
  return (
    <div className="flex flex-col gap-3">
      {transactions.map((transaction) => (
        <article key={transaction.id} className="rounded-xl border border-[#dfe4e1] bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase text-[#6f7974]">{transaction.type}</p>
              <p className="mt-1 text-sm text-[#3f4944]">{transaction.channel?.label || 'Canal'}{transaction.destination_channel ? ` → ${transaction.destination_channel.label}` : ''}</p>
              <p className="mt-1 text-xs text-[#6f7974]">{transaction.reference}</p>
            </div>
            <p className="text-lg font-bold text-[#004331]">{formatMoney(transaction.amount)} FCFA</p>
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => onDetail(transaction)} className="rounded-lg border border-[#004331] px-3 py-2 text-sm font-semibold text-[#004331]">Détail</button>
            <button type="button" onClick={() => onDelete(transaction)} className="rounded-lg border border-[#ba1a1a] px-3 py-2 text-sm font-semibold text-[#93000a]">Supprimer</button>
          </div>
        </article>
      ))}
    </div>
  )
}
