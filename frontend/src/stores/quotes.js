import { defineStore } from 'pinia'
import { createQuote, deleteQuote, getQuotes } from '../services/quotes.service'

export const useQuotes = defineStore('quotes', {
  state: () => ({ items: [], status: 'idle' }),
  actions: {
    async load() {
      if (this.status === 'loading' || this.status === 'ready') return
      this.status = 'loading'
      try {
        this.items = await getQuotes()
        this.status = 'ready'
      } catch {
        this.status = 'error'
      }
    },
    async add(payload) {
      const quote = await createQuote(payload)
      this.items = [...this.items.filter(({ id }) => id !== quote.id), quote]
      return quote
    },
    async duplicate({ title, items, total, compatibilitySummary }) {
      return this.add({ title: title.slice(0, 72) + ' · copia', items, total, compatibilitySummary,
        createdAt: new Date().toISOString() })
    },
    async remove(id) {
      await deleteQuote(id)
      this.items = this.items.filter((quote) => quote.id !== id)
    },
  },
})
