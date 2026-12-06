import { defineStore } from 'pinia'

export const useCompare = defineStore('compare', {
  state: () => ({ ids: [], categoryId: '' }),
  actions: {
    add(product) {
      if (!product || this.ids.includes(product.id)) return
      if (this.ids.length && product.categoryId !== this.categoryId) return 'Selecciona componentes de la misma categoría.'
      if (this.ids.length >= 3) return 'El comparador admite hasta tres componentes.'
      this.categoryId = product.categoryId
      this.ids.push(product.id)
    },
    remove(id) {
      this.ids = this.ids.filter((item) => item !== id)
      if (this.ids.length === 0) this.categoryId = ''
    },
    reconcile(products) {
      const valid = new Set(products.filter((item) => item.categoryId === this.categoryId).map(({ id }) => id))
      for (const id of this.ids) if (!valid.has(id)) this.remove(id)
    },
  },
})
