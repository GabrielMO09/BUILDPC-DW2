<script setup>
import { computed, ref, watchEffect } from 'vue'
import CatalogStatus from '../components/CatalogStatus.vue'
import HardwareImage from '../components/HardwareImage.vue'
import { useCatalog } from '../stores/catalog'
import { useCompare } from '../stores/compare'
import { componentFields } from '../utils/componentFields'
import { formatMoney } from '../utils/money'

const catalog = useCatalog()
const compare = useCompare()
const category = ref('')
const candidate = ref('')
const categoryId = computed(() => compare.categoryId || category.value)
const options = computed(() => catalog.products.filter((item) => item.categoryId === categoryId.value && !compare.ids.includes(item.id)))
const selected = computed(() => compare.ids.map((id) => catalog.products.find((item) => item.id === id)).filter(Boolean))
const fields = computed(() => componentFields[categoryId.value] ?? [])

watchEffect(() => {
  if (catalog.status === 'ready') compare.reconcile(catalog.products)
})

function add() {
  compare.add(options.value.find(({ id }) => id === candidate.value))
  candidate.value = ''
}

function valueLabel(value) {
  if (Array.isArray(value)) return value.join(', ') || 'Ninguno'
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  return value ?? 'Sin datos'
}
</script>

<template>
  <header class="page-heading"><h1>Comparador</h1><p class="intro">Compara hasta tres piezas de la misma categoría.</p></header>
  <CatalogStatus>
    <form class="panel form-grid" @submit.prevent="add">
      <label>Categoría
        <select :value="categoryId" :disabled="Boolean(compare.ids.length)" @change="category = $event.target.value; candidate = ''">
          <option value="">Elige una categoría</option>
          <option v-for="item in catalog.categories" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <label>Componente
        <select v-model="candidate" :disabled="!options.length || compare.ids.length >= 3">
          <option value="">Elige un componente</option>
          <option v-for="item in options" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <button class="button primary" :disabled="!candidate || compare.ids.length >= 3">Añadir al comparador</button>
    </form>
    <p v-if="selected.length < 2" class="muted" role="status">Añade al menos dos componentes para comparar sus atributos.</p>
    <div v-if="selected.length" class="table-scroll panel" role="region" aria-label="Comparación de componentes" tabindex="0">
      <table class="data-table compare-table">
        <caption class="sr-only">Comparación de componentes</caption>
        <thead><tr><th scope="col">Atributo</th>
          <th v-for="item in selected" :key="item.id" scope="col">
            <HardwareImage :category="item.categoryId" />
            <RouterLink :to="'/componentes/' + item.id">{{ item.name }}</RouterLink>
            <button class="button" type="button" :aria-label="'Quitar ' + item.name" @click="compare.remove(item.id)">Quitar</button>
          </th>
        </tr></thead>
        <tbody v-if="selected.length >= 2">
          <tr><th scope="row">Marca</th><td v-for="item in selected" :key="item.id">{{ item.brand }}</td></tr>
          <tr><th scope="row">Precio</th><td v-for="item in selected" :key="item.id">{{ formatMoney(item.price) }}</td></tr>
          <tr><th scope="row">Disponibilidad</th><td v-for="item in selected" :key="item.id">{{ item.stock > 0 ? item.stock + ' disponibles' : 'Agotado' }}</td></tr>
          <tr v-for="[key, label] in fields" :key="key"><th scope="row">{{ label }}</th>
            <td v-for="item in selected" :key="item.id">{{ valueLabel(item.specs?.[key]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </CatalogStatus>
</template>
