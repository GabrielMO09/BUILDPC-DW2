<script setup>
import { computed, watchEffect } from 'vue'
import { Heart } from 'lucide-vue-next'
import CatalogStatus from '../components/CatalogStatus.vue'
import ProductCard from '../components/ProductCard.vue'
import { useCatalog } from '../stores/catalog'
import { useFavorites } from '../stores/favorites'

const catalog = useCatalog()
const favorites = useFavorites()
const products = computed(() => catalog.products.filter(({ id }) => favorites.ids.includes(id)))
watchEffect(() => {
  if (catalog.status === 'ready') favorites.reconcile(catalog.products)
})
</script>

<template>
  <header class="page-heading"><h1>Favoritos</h1><p class="intro">Piezas guardadas en este dispositivo.</p></header>
  <CatalogStatus>
    <div v-if="!products.length" class="panel state-panel">
      <Heart aria-hidden="true" /><h2>Aún no has guardado componentes</h2>
      <p>Puedes añadir favoritos desde el detalle de cualquier pieza.</p>
      <RouterLink class="button primary" to="/catalogo">Explorar catálogo</RouterLink>
    </div>
    <div v-else class="product-grid">
      <div v-for="product in products" :key="product.id" class="favorite-item">
        <ProductCard :product="product" :category="catalog.categories.find(({ id }) => id === product.categoryId)?.name" />
        <button class="button" type="button" :aria-label="'Quitar de favoritos ' + product.name" @click="favorites.toggle(product.id)">Quitar de favoritos</button>
      </div>
    </div>
  </CatalogStatus>
</template>
