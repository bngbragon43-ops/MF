function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value))
}

export default function TotalsCards({ totals }) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <article className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-[#6f7974]">Revenus</p><p className="mt-2 text-2xl font-bold text-[#15803d]">{formatMoney(totals?.income || 0)} FCFA</p></article>
      <article className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-[#6f7974]">Dépenses</p><p className="mt-2 text-2xl font-bold text-[#93000a]">{formatMoney(totals?.expenses || 0)} FCFA</p></article>
      <article className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-[#6f7974]">Frais</p><p className="mt-2 text-2xl font-bold text-[#725900]">{formatMoney(totals?.fees || 0)} FCFA</p></article>
    </section>
  )
}
