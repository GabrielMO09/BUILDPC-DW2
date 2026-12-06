<script setup>
import { CloudOff, RotateCw } from 'lucide-vue-next'
import { useCatalog } from '../stores/catalog'

const catalog = useCatalog()
catalog.load()
</script>

<template>
  <div v-if="catalog.status === 'loading'" class="catalog-loading" role="status">
    <p>Cargando componentes…</p>
    <div class="loading-grid" aria-hidden="true"><span v-for="index in 4" :key="index"></span></div>
  </div>
  <div v-else-if="catalog.status === 'error'" class="panel state-panel">
    <CloudOff aria-hidden="true" />
    <h2>Catálogo no disponible</h2>
    <p role="alert">Comprueba la conexión y vuelve a intentar.</p>
    <button class="button" type="button" @click="catalog.load()"><RotateCw aria-hidden="true" /> Reintentar</button>
  </div>
  <slot v-else-if="catalog.status === 'ready'" />
</template>
