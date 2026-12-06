import { defineStore } from 'pinia'

const key = 'buildpc:favorites:v1'

export const useFavorites = defineStore('favorites', {
  state: () => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      return { ids: Array.isArray(saved) ? [...new Set(saved.filter((id) => typeof id === 'string'))] : [] }
    } catch {
      return { ids: [] }
    }
  },
  actions: {
    setIds(ids) {
      this.ids = ids
      try {
        localStorage.setItem(key, JSON.stringify(ids))
      } catch {
        // Favorites remain available for the current session.
      }
    },
    toggle(id) {
      this.setIds(this.ids.includes(id) ? this.ids.filter((item) => item !== id) : [...this.ids, id])
    },
    reconcile(products) {
      const availableIds = new Set(products.map(({ id }) => id))
      this.setIds(this.ids.filter((id) => availableIds.has(id)))
    },
  },
})
