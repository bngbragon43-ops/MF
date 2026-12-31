import api from '../api'

export async function getChannels() {
  const { data } = await api.get('/channels')
  return data
}

export async function createChannel(payload) {
  const { data } = await api.post('/channels', payload)
  return data
}

export async function updateChannel(id, payload) {
  const { data } = await api.put(`/channels/${id}`, payload)
  return data
}

export async function updateChannelStatus(id, isActive) {
  const { data } = await api.patch(`/channels/${id}/status`, { is_active: isActive })
  return data
}
