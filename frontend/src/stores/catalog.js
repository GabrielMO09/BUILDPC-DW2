import { defineStore } from 'pinia'
import { getComponents } from '../services/components.service'
import { getCategories } from '../services/categories.service'

export const useCatalog = defineStore('catalog', {
  state: () => ({ products: [], categories: [], status: 'idle' }),
  actions: {
    async load() {
      if (this.status === 'loading' || this.status === 'ready') return
      this.status = 'loading'
      try {
        const [products, categories] = await Promise.all([getComponents(), getCategories()])
        this.products = products
        this.categories = categories
        this.status = 'ready'
      } catch {
        this.status = 'error'
      }
    },
  },
})
