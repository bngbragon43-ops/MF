import api from '../api'

export async function getBudgets(month, year) {
  const { data } = await api.get('/budgets', { params: { month, year } })
  return data
}

export async function createBudget(payload) {
  const { data } = await api.post('/budgets', payload)
  return data
}

export async function updateBudget(id, payload) {
  const { data } = await api.put(`/budgets/${id}`, payload)
  return data
}

export async function deleteBudget(id) {
  const { data } = await api.delete(`/budgets/${id}`)
  return data
}

export async function getAlerts() {
  const { data } = await api.get('/alerts')
  return data
}

export async function markAlertRead(id) {
  const { data } = await api.patch(`/alerts/${id}/read`)
  return data
}
