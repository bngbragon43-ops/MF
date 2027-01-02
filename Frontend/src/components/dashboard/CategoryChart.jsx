import { Doughnut } from 'react-chartjs-2'
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

export default function CategoryChart({ categories }) {
  const rows = categories || []
  const data = {
    labels: rows.map((category) => category.name),
    datasets: [{ data: rows.map((category) => Number(category.amount)), backgroundColor: ['#004331', '#15803d', '#c69200', '#ba1a1a', '#14507a', '#725900', '#8a2f00'] }],
  }
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">Dépenses par catégorie</h2>
      {rows.length === 0 ? <p className="mt-4 text-sm text-[#6f7974]">Aucune dépense sur ce mois.</p> : <div className="mt-4 h-72"><Doughnut data={data} options={{ maintainAspectRatio: false, responsive: true }} /></div>}
    </section>
  )
}
