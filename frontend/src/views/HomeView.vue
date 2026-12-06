<script setup>
import { ArrowRight, ArrowUpRight, ShieldCheck, SlidersHorizontal } from 'lucide-vue-next'
import CatalogStatus from '../components/CatalogStatus.vue'
import HardwareImage from '../components/HardwareImage.vue'
import { useCatalog } from '../stores/catalog'

const catalog = useCatalog()
const assets = import.meta.env.BASE_URL + 'hardware/'
const builds = [
  { title: 'Estudio y trabajo', description: 'Gráficos integrados y una base para programar y trabajar.', preset: 'estudio', category: 'motherboard' },
  { title: 'Gaming 1080p', description: 'Un punto de partida con tarjeta gráfica dedicada.', preset: 'gaming', category: 'gpu' },
]
</script>

<template>
  <section class="hero">
    <img class="hero-image" :src="assets + 'gaming-pc.jpg'" alt="" fetchpriority="high" width="1440" height="960" />
    <div class="hero-copy">
      <h1>Tu próxima PC,<br /><span>pieza por pieza.</span></h1>
      <p class="intro">Elige tus componentes, comprueba su compatibilidad y construye una PC a la medida de tu presupuesto.</p>
      <div class="actions">
        <RouterLink class="button primary" to="/configurador">Configurar mi PC <ArrowRight aria-hidden="true" /></RouterLink>
        <RouterLink class="button" to="/catalogo">Explorar catálogo</RouterLink>
      </div>
    </div>
    <span class="hero-caption">PC de referencia · Imagen ilustrativa</span>
  </section>

  <div class="benefits">
    <p><ShieldCheck aria-hidden="true" /> Compatibilidad al instante</p>
    <p><SlidersHorizontal aria-hidden="true" /> Presupuesto ajustable en Bs</p>
  </div>

  <section class="section-block">
    <div class="section-heading">
      <h2>Explora por categoría</h2>
      <RouterLink class="text-link" to="/catalogo">Ver catálogo <ArrowRight aria-hidden="true" /></RouterLink>
    </div>
    <CatalogStatus>
      <div class="category-grid">
        <RouterLink v-for="category in catalog.categories" :key="category.id" class="category-tile"
          :to="{ path: '/catalogo', query: { categoria: category.id } }">
          <HardwareImage :category="category.id" />
          <span>{{ category.name }} <ArrowUpRight aria-hidden="true" /></span>
        </RouterLink>
      </div>
    </CatalogStatus>
  </section>

  <section class="section-block">
    <div class="section-heading"><h2>Configuraciones de partida</h2></div>
    <div class="preset-grid">
      <RouterLink v-for="build in builds" :key="build.preset" class="preset-card"
        :to="{ path: '/configurador', query: { propuesta: build.preset } }">
        <HardwareImage :category="build.category" />
        <div>
          <h3>{{ build.title }}</h3>
          <p>{{ build.description }}</p>
          <span class="text-link">Ver configuración <ArrowUpRight aria-hidden="true" /></span>
        </div>
      </RouterLink>
    </div>
  </section>
</template>
