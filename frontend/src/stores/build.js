import { defineStore } from 'pinia'
import { useCatalog } from './catalog'
import { evaluateCompatibility } from '../utils/compatibility'
import { selectionFromIds, totalCents } from '../utils/quotes'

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
  getters: {
    selection: (state) => selectionFromIds(state.ids, useCatalog().products),
    compatibility() {
      return evaluateCompatibility(this.selection)
    },
    total() {
      return totalCents(Object.values(this.selection)) / 100
    },
    selectedCount() {
      return Object.keys(this.selection).length
    },
  },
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
    replaceSelection(selection, budget = this.budget) {
      this.ids = Object.fromEntries(Object.entries(selection)
        .filter(([, product]) => product.stock > 0)
        .map(([category, product]) => [category, product.id]))
      this.setBudget(budget)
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
