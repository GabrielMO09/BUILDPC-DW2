import api from './api'

export async function getComponents() {
  return (await api.get('/components')).data
}
export async function createComponent(payload) {
  return (await api.post('/components', payload)).data
}
export async function updateComponent(id, payload) {
  return (await api.patch('/components/' + encodeURIComponent(id), payload)).data
}
export async function deleteComponent(id) {
  await api.delete('/components/' + encodeURIComponent(id))
}
