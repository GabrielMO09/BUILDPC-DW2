import { defineStore } from 'pinia'
import { createComponent, deleteComponent, getComponents, updateComponent } from '../services/components.service'
import { getCategories } from '../services/categories.service'

export const useCatalog = defineStore('catalog', {
  state: () => ({ products: [], categories: [], status: 'idle' }),
  actions: {
    async saveComponent(id, payload) {
      const product = id ? await updateComponent(id, payload) : await createComponent(payload)
      this.products = id ? this.products.map((item) => item.id === id ? product : item) : [...this.products, product]
    },
    async removeComponent(id) {
      await deleteComponent(id)
      this.products = this.products.filter((item) => item.id !== id)
    },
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
