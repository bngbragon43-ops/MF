import { Bar } from 'react-chartjs-2'
import { BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

function formatMoney(value) {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value))
}

export default function ChannelChart({ byChannel }) {
  const channels = byChannel?.channels || []
  const data = {
    labels: channels.map((channel) => channel.label),
    datasets: [
      { label: 'Revenus', data: channels.map((channel) => Number(channel.income)), backgroundColor: '#15803d' },
      { label: 'Dépenses', data: channels.map((channel) => Number(channel.expenses)), backgroundColor: '#ba1a1a' },
      { label: 'Frais', data: channels.map((channel) => Number(channel.fees)), backgroundColor: '#c69200' },
    ],
  }
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">Canaux</h2>
      <p className="mt-1 text-sm text-[#6f7974]">Canal le plus utilisé : {byChannel?.most_used || 'Aucun'}</p>
      <div className="mt-4 h-72"><Bar data={data} options={{ maintainAspectRatio: false, responsive: true, scales: { y: { beginAtZero: true } } }} /></div>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {channels.map((channel) => <div key={channel.channel_id} className="rounded-lg bg-[#f2f4f1] p-3 text-sm"><p className="font-semibold">{channel.label}</p><p>{channel.operations} opérations · {channel.share}% des dépenses</p><p>{formatMoney(channel.expenses)} FCFA dépenses</p></div>)}
      </div>
    </section>
  )
}
