const typeLabels = {
  especes: 'Espèces',
  mtn_momo: 'MTN MoMo',
  orange_money: 'Orange Money',
  banque: 'Banque',
}

const typeColors = {
  especes: 'bg-[#dbe5de] text-[#004331]',
  mtn_momo: 'bg-[#fff2b3] text-[#725900]',
  orange_money: 'bg-[#ffddd2] text-[#8a2f00]',
  banque: 'bg-[#d7e7f6] text-[#14507a]',
}

function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value))
}

export default function ChannelCard({ channel, onEdit, onToggle }) {
  return (
    <article className={`rounded-xl border p-5 shadow-sm ${channel.is_active ? 'border-[#dfe4e1] bg-white' : 'border-[#dfe4e1] bg-[#f7f8f7] opacity-75'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${typeColors[channel.type] || 'bg-[#e8ebe9] text-[#3f4944]'}`}>
            {typeLabels[channel.type] || channel.type}
          </span>
          <h3 className="mt-3 truncate text-lg font-bold text-[#191c1a]">{channel.label}</h3>
          <p className="mt-1 text-sm text-[#6f7974]">{channel.is_active ? 'Canal actif' : 'Canal désactivé'}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#6f7974]">Solde</p>
          <p className="mt-1 text-xl font-bold text-[#004331]">{formatMoney(channel.balance)} FCFA</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2 border-t border-[#e3e7e4] pt-4">
        <button type="button" onClick={() => onEdit(channel)} className="rounded-lg border border-[#004331] px-3 py-2 text-sm font-semibold text-[#004331] hover:bg-[#dbe5de]">
          Modifier
        </button>
        <button type="button" onClick={() => onToggle(channel)} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${channel.is_active ? 'border-[#ba1a1a] text-[#93000a] hover:bg-[#ffdad6]' : 'border-[#004331] text-[#004331] hover:bg-[#dbe5de]'}`}>
          {channel.is_active ? 'Désactiver' : 'Activer'}
        </button>
      </div>
    </article>
  )
}
