export default function CategoryCard({ category, onEdit, onDelete }) {
  return (
    <article className="rounded-xl border border-[#dfe4e1] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#191c1a]">{category.name}</h3>
          <p className="mt-1 text-sm text-[#6f7974]">{category.is_default ? 'Catégorie par défaut' : 'Catégorie personnelle'}</p>
        </div>
        {category.is_default ? (
          <span className="rounded-full bg-[#dbe5de] px-2.5 py-1 text-xs font-semibold text-[#004331]">Par défaut</span>
        ) : (
          <span className="rounded-full bg-[#e8ebe9] px-2.5 py-1 text-xs font-semibold text-[#3f4944]">Personnelle</span>
        )}
      </div>
      {!category.is_default && (
        <div className="mt-4 flex gap-2 border-t border-[#e3e7e4] pt-3">
          <button type="button" onClick={() => onEdit(category)} className="rounded-lg border border-[#004331] px-3 py-2 text-sm font-semibold text-[#004331] hover:bg-[#dbe5de]">
            Modifier
          </button>
          <button type="button" onClick={() => onDelete(category)} className="rounded-lg border border-[#ba1a1a] px-3 py-2 text-sm font-semibold text-[#93000a] hover:bg-[#ffdad6]">
            Supprimer
          </button>
        </div>
      )}
    </article>
  )
}
