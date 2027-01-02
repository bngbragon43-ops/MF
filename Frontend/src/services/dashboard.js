import api from '../api'

export async function getDashboard(month, year) {
  const { data } = await api.get('/dashboard', { params: { month, year } })
  return data
}
