import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CategoryCard from '../components/categories/CategoryCard'
import CategoryForm from '../components/categories/CategoryForm'
import CategoryTabs from '../components/categories/CategoryTabs'
import { createCategory, deleteCategory, getCategories, updateCategory } from '../services/categories'

export default function CategoriesPage() {
  const [type, setType] = useState('depense')
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const loadCategories = useCallback(async (selectedType = type) => {
    setLoading(true)
    setError('')
    try {
      const data = await getCategories(selectedType)
      setCategories(data.data || [])
    } catch {
      setError('Impossible de charger les catégories. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }, [type])

  useEffect(() => {
    const timer = window.setTimeout(() => loadCategories(type), 0)
    return () => window.clearTimeout(timer)
  }, [loadCategories, type])

  const changeType = (nextType) => {
    setType(nextType)
    setFormOpen(false)
    setEditing(null)
    setFormErrors({})
  }

  const openCreate = () => {
    setEditing(null)
    setFormErrors({})
    setFormOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setFormErrors({})
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
    setFormErrors({})
  }

  const submitForm = async (form) => {
    setSubmitting(true)
    setFormErrors({})
    try {
      if (editing) await updateCategory(editing.id, form)
      else await createCategory(form)
      closeForm()
      await loadCategories(type)
    } catch (requestError) {
      const response = requestError.response
      if (response?.status === 422) setFormErrors(response.data.errors || {})
      else setError('Impossible d’enregistrer la catégorie. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  const removeCategory = async (category) => {
    if (!window.confirm(`Voulez-vous supprimer la catégorie « ${category.name} » ?`)) return
    try {
      await deleteCategory(category.id)
      await loadCategories(type)
    } catch {
      setError('Impossible de supprimer la catégorie. Veuillez réessayer.')
    }
  }

  return (
    <main className="min-h-screen bg-[#f2f4f1] p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
          <div>
            <Link to="/dashboard" className="text-sm font-semibold text-[#004331] hover:underline">← Tableau de bord</Link>
            <h1 className="mt-2 text-2xl font-bold text-[#191c1a]">Mes catégories</h1>
          </div>
          <button type="button" onClick={openCreate} className="rounded-lg border border-[#004331] bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0d5c46]">
            Ajouter une catégorie
          </button>
        </header>

        <section className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <CategoryTabs type={type} onChange={changeType} />
          <p className="text-sm text-[#6f7974]">Les catégories par défaut sont visibles mais non modifiables.</p>
        </section>

        {error && <div role="alert" className="mt-5 rounded-lg border border-[#ba1a1a] bg-[#ffdad6] p-3 text-sm text-[#93000a]">{error}</div>}

        {formOpen && (
          <section className="mt-5 rounded-xl border border-[#dfe4e1] bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-[#191c1a]">{editing ? 'Modifier la catégorie' : 'Ajouter une catégorie'}</h2>
            <CategoryForm key={editing?.id || 'new'} type={type} category={editing} onSubmit={submitForm} onCancel={closeForm} errors={formErrors} submitting={submitting} />
          </section>
        )}

        <section className="mt-5">
          {loading ? (
            <div className="flex min-h-40 items-center justify-center rounded-xl bg-white"><span className="loading loading-spinner loading-lg" /></div>
          ) : categories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#bfc9c2] bg-white p-8 text-center">
              <h2 className="text-lg font-bold text-[#191c1a]">Aucune catégorie pour le moment</h2>
              <p className="mt-2 text-sm text-[#6f7974]">Ajoutez une catégorie personnelle pour commencer.</p>
              <button type="button" onClick={openCreate} className="mt-4 rounded-lg border border-[#004331] bg-[#004331] px-4 py-2.5 text-sm font-semibold text-white">Ajouter une catégorie</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} onEdit={openEdit} onDelete={removeCategory} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
