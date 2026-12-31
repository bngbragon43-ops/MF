export default function CategoryTabs({ type, onChange }) {
  return (
    <div className="inline-flex rounded-lg border border-[#bfc9c2] bg-white p-1">
      <button
        type="button"
        onClick={() => onChange('depense')}
        className={`rounded-md px-4 py-2 text-sm font-semibold ${type === 'depense' ? 'bg-[#004331] text-white' : 'text-[#3f4944] hover:bg-[#f2f4f1]'}`}
      >
        Dépenses
      </button>
      <button
        type="button"
        onClick={() => onChange('revenu')}
        className={`rounded-md px-4 py-2 text-sm font-semibold ${type === 'revenu' ? 'bg-[#004331] text-white' : 'text-[#3f4944] hover:bg-[#f2f4f1]'}`}
      >
        Revenus
      </button>
    </div>
  )
}
