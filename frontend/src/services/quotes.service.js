import api from './api'

export async function getQuotes() {
  return (await api.get('/quotes')).data
}
export async function createQuote(payload) {
  return (await api.post('/quotes', payload)).data
}
export async function deleteQuote(id) {
  await api.delete('/quotes/' + encodeURIComponent(id))
}
