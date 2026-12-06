import api from './api'

export async function getCategories() {
  return (await api.get('/categories')).data
}
