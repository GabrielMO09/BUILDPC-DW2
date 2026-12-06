<script setup>
import { computed } from 'vue'
import CatalogStatus from '../components/CatalogStatus.vue'
import { useCatalog } from '../stores/catalog'
import { useQuotes } from '../stores/quotes'
import { formatMoney } from '../utils/money'

const catalog = useCatalog()
const quotes = useQuotes()
quotes.load()
const lowStock = computed(() => catalog.products.filter(({ stock }) => stock <= 3)
  .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name, 'es')))
const totals = computed(() => catalog.categories.map((category) => ({
  ...category, count: catalog.products.filter(({ categoryId }) => categoryId === category.id).length,
})))
const quotedValue = computed(() => quotes.items.reduce((cents, item) => cents + Math.round(item.total * 100), 0) / 100)
</script>

<template>
  <header class="page-heading"><h1>Administración</h1>
    <p class="intro">Indicadores del catálogo y de las cotizaciones en la API de demostración.</p>
    <RouterLink class="button primary" to="/admin/componentes">Gestionar componentes</RouterLink>
  </header>
  <CatalogStatus>
    <div class="product-grid">
      <article class="panel stat-card"><h2>Componentes</h2><strong>{{ catalog.products.length }}</strong></article>
      <article class="panel stat-card"><h2>Stock bajo o agotado</h2><strong>{{ lowStock.length }}</strong><p>Hasta 3 unidades</p></article>
      <article class="panel stat-card">
        <h2>Cotizaciones guardadas</h2>
        <template v-if="quotes.status === 'ready'"><strong>{{ quotes.items.length }}</strong><p>Importe histórico {{ formatMoney(quotedValue) }}</p></template>
        <div v-else-if="quotes.status === 'error'"><p role="alert">No se pudieron cargar las cotizaciones.</p><button class="button" @click="quotes.load()">Reintentar</button></div>
        <p v-else role="status">Cargando…</p>
      </article>
    </div>
    <div class="preset-grid section-block">
      <section class="panel">
        <h2>Componentes por categoría</h2>
        <ul><li v-for="category in totals" :key="category.id" class="metric-row"><span>{{ category.name }}</span><strong>{{ category.count }}</strong></li></ul>
      </section>
      <section class="panel">
        <h2>Inventario con stock bajo</h2>
        <p v-if="!lowStock.length">Todas las existencias superan el umbral.</p>
        <ul v-else><li v-for="item in lowStock" :key="item.id" class="metric-row">
          <RouterLink :to="'/componentes/' + item.id">{{ item.name }}</RouterLink><strong>{{ item.stock }}</strong>
        </li></ul>
      </section>
    </div>
  </CatalogStatus>
</template>
