import api from '../api'

export async function getCategories(type) {
  const { data } = await api.get('/categories', { params: type ? { type } : {} })
  return data
}

export async function createCategory(payload) {
  const { data } = await api.post('/categories', payload)
  return data
}

export async function updateCategory(id, payload) {
  const { data } = await api.put(`/categories/${id}`, payload)
  return data
}

export async function deleteCategory(id) {
  const { data } = await api.delete(`/categories/${id}`)
  return data
}
