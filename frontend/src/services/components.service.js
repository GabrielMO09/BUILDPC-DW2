import api from './api'

export async function getComponents() {
  return (await api.get('/components')).data
}
