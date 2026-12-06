<script setup>
import { computed, ref } from 'vue'
import { Search, SearchX, SlidersHorizontal } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import CatalogStatus from '../components/CatalogStatus.vue'
import ProductCard from '../components/ProductCard.vue'
import { useCatalog } from '../stores/catalog'

const route = useRoute()
const router = useRouter()
const catalog = useCatalog()
const search = ref('')
const brand = ref('')
const maxPrice = ref('')
const available = ref(false)
const sort = ref('name')
const category = computed({
  get: () => typeof route.query.categoria === 'string' ? route.query.categoria : '',
  set: (value) => router.replace({ query: value ? { categoria: value } : {} }),
})
const brands = computed(() => [...new Set(catalog.products.map((product) => product.brand))].sort())
const categories = computed(() => Object.fromEntries(catalog.categories.map(({ id, name }) => [id, name])))
const results = computed(() => {
  const term = search.value.trim().toLocaleLowerCase('es')
  return catalog.products.filter((product) =>
    `${product.name} ${product.brand}`.toLocaleLowerCase('es').includes(term)
    && (!category.value || product.categoryId === category.value)
    && (!brand.value || product.brand === brand.value)
    && (maxPrice.value === '' || product.price <= Number(maxPrice.value))
    && (!available.value || product.stock > 0),
  ).sort((a, b) => {
    if (sort.value === 'price-up') return a.price - b.price
    if (sort.value === 'price-down') return b.price - a.price
    return a.name.localeCompare(b.name, 'es')
  })
})

function resetFilters() {
  search.value = ''
  category.value = ''
  brand.value = ''
  maxPrice.value = ''
  available.value = false
  sort.value = 'name'
}
</script>

<template>
  <header class="page-heading">
    <h1>Catálogo de componentes</h1>
    <p class="intro">Encuentra las piezas para tu próxima PC. Imágenes por categoría, precios y disponibilidad ilustrativos.</p>
  </header>
  <CatalogStatus>
    <div class="filters panel" aria-label="Filtros del catálogo">
      <div class="filter-heading"><SlidersHorizontal aria-hidden="true" /><h2>Filtros</h2></div>
      <label class="catalog-search">Buscar <span class="search-wrap"><Search aria-hidden="true" /><input v-model="search" type="search" placeholder="Nombre o marca" /></span></label>
      <label>Categoría
        <select v-model="category">
          <option value="">Todas</option>
          <option v-for="item in catalog.categories" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <label>Marca
        <select v-model="brand">
          <option value="">Todas</option>
          <option v-for="item in brands" :key="item">{{ item }}</option>
        </select>
      </label>
      <label>Precio máximo (Bs) <input v-model="maxPrice" type="number" min="0" step="0.01" placeholder="Sin límite" /></label>
      <label>Ordenar por
        <select v-model="sort">
          <option value="name">Nombre</option>
          <option value="price-up">Menor precio</option>
          <option value="price-down">Mayor precio</option>
        </select>
      </label>
      <label class="checkbox"><input v-model="available" type="checkbox" /> Solo disponibles</label>
    </div>
    <p class="muted result-count" role="status">{{ results.length }} componentes</p>
    <div v-if="results.length" class="product-grid">
      <ProductCard v-for="product in results" :key="product.id" :product="product" :category="categories[product.categoryId]" />
    </div>
    <div v-else class="panel state-panel">
      <SearchX aria-hidden="true" />
      <h2>Sin resultados</h2>
      <p>No hay componentes que coincidan con los filtros.</p>
      <button class="button" type="button" @click="resetFilters">Limpiar filtros</button>
    </div>
  </CatalogStatus>
</template>
