import { defineStore } from 'pinia'

const storageKey = 'buildpc:build:v1'

function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(storageKey))
    const ids = Object.fromEntries(Object.entries(draft?.ids ?? {}).filter(([, id]) => typeof id === 'string'))
    return { ids, budget: Number.isFinite(draft?.budget) && draft.budget > 0 ? draft.budget : 0 }
  } catch {
    return { ids: {}, budget: 0 }
  }
}

export const useBuild = defineStore('build', {
  state: readDraft,
  actions: {
    save() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(this.$state))
      } catch {
        // The current draft remains available in memory.
      }
    },
    select(product) {
      if (!product || product.stock <= 0) return false
      this.ids[product.categoryId] = product.id
      this.save()
      return true
    },
    remove(category) {
      delete this.ids[category]
      this.save()
    },
    setBudget(value) {
      this.budget = Number.isFinite(value) && value > 0 ? value : 0
      this.save()
    },
    reset() {
      this.ids = {}
      this.budget = 0
      this.save()
    },
  },
})
