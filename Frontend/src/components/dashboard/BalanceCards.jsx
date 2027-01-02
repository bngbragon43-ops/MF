function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value))
}

export default function BalanceCards({ balance }) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <article className="rounded-xl bg-[#004331] p-5 text-white shadow-sm">
        <p className="text-sm text-white/70">Solde global</p>
        <p className="mt-2 text-3xl font-bold">{formatMoney(balance?.global || 0)} FCFA</p>
      </article>
      <article className="rounded-xl bg-white p-5 shadow-sm">
        <p className="text-sm text-[#6f7974]">Soldes des canaux</p>
        <div className="mt-3 flex flex-col gap-2">
          {(balance?.channels || []).map((channel) => (
            <div key={channel.id} className="flex items-center justify-between gap-3 border-b border-[#e3e7e4] pb-2 last:border-0">
              <span className="text-sm font-semibold text-[#191c1a]">{channel.label}</span>
              <span className="text-sm font-bold text-[#004331]">{formatMoney(channel.balance)} FCFA</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  )
}
