<script setup>
import { CircuitBoard } from 'lucide-vue-next'
</script>

<template>
  <a class="skip-link" href="#contenido">Saltar al contenido</a>
  <header class="site-header">
    <div class="shell header-inner">
      <RouterLink class="brand" to="/" aria-label="BuildPC, inicio">
        <CircuitBoard aria-hidden="true" /> Build<span>PC</span>
      </RouterLink>
      <nav aria-label="Principal">
        <RouterLink to="/">Inicio</RouterLink>
        <RouterLink to="/catalogo">Catálogo</RouterLink>
        <RouterLink to="/configurador">Configurador</RouterLink>
        <RouterLink to="/cotizaciones">Cotizaciones</RouterLink>
        <RouterLink to="/favoritos">Favoritos</RouterLink>
        <RouterLink to="/comparador">Comparador</RouterLink>
        <RouterLink to="/admin">Administración</RouterLink>
      </nav>
    </div>
  </header>
  <main id="contenido" class="shell main-content" tabindex="-1">
    <RouterView />
  </main>
  <footer class="site-footer">
    <div class="shell">BuildPC · Proyecto académico. Imágenes, componentes, especificaciones y precios ilustrativos.</div>
  </footer>
</template>
