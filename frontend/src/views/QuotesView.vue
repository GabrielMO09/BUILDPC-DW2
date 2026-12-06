<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Copy, FileText, Printer, Trash2 } from 'lucide-vue-next'
import { useQuotes } from '../stores/quotes'
import { formatMoney } from '../utils/money'
import { productSpecs } from '../utils/productSpecs'

const route = useRoute()
const router = useRouter()
const quotes = useQuotes()
quotes.load()
const ordered = computed(() => [...quotes.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
const active = computed(() => quotes.items.find(({ id }) => id === route.params.id))
const date = new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' })
const pending = ref(false)
const error = ref('')
const message = ref('')
const confirm = ref(null)
const deleting = ref(null)

function printQuote() {
  window.print()
}

async function duplicate(quote) {
  if (pending.value) return
  pending.value = true
  error.value = ''
  message.value = ''
  try {
    const copy = await quotes.duplicate(quote)
    await router.push('/cotizaciones/' + copy.id)
    message.value = 'Copia guardada con los precios históricos.'
  } catch {
    error.value = 'No se pudo duplicar la cotización.'
  } finally {
    pending.value = false
  }
}

async function remove() {
  if (pending.value || !deleting.value) return
  pending.value = true
  error.value = ''
  message.value = ''
  try {
    await quotes.remove(deleting.value.id)
    confirm.value.close()
    if (route.params.id === deleting.value.id) await router.push('/cotizaciones')
    message.value = 'Cotización eliminada.'
  } catch {
    error.value = 'No se pudo eliminar la cotización.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <header class="page-heading no-print">
    <h1>Cotizaciones</h1><p class="intro">Consulta y conserva estimaciones de tus configuraciones.</p>
  </header>
  <p v-if="message" class="stock no-print" role="status">{{ message }}</p>
  <p v-if="error" class="unavailable no-print" role="alert">{{ error }}</p>
  <p v-if="quotes.status === 'loading'" role="status">Cargando cotizaciones…</p>
  <div v-else-if="quotes.status === 'error'" class="panel state-panel">
    <p role="alert">No se pudieron consultar las cotizaciones.</p>
    <button class="button" type="button" @click="quotes.load()">Reintentar</button>
  </div>
  <template v-else>
    <div v-if="active">
      <div class="actions no-print">
        <RouterLink class="button" to="/cotizaciones">Ver todas</RouterLink>
        <button class="button" type="button" @click="printQuote"><Printer aria-hidden="true" /> Imprimir</button>
        <button class="button" type="button" :disabled="pending" @click="duplicate(active)"><Copy aria-hidden="true" /> Duplicar</button>
        <button class="button" type="button" :disabled="pending" @click="deleting = active; confirm.showModal()"><Trash2 aria-hidden="true" /> Eliminar</button>
      </div>
      <article class="panel quote-print">
        <p class="eyebrow">BuildPC · Cotización de demostración</p>
        <h2>{{ active.title }}</h2>
        <p>{{ date.format(new Date(active.createdAt)) }} · Referencia {{ active.id }}</p>
        <div class="table-scroll" role="region" aria-label="Piezas cotizadas" tabindex="0">
          <table class="data-table">
            <thead><tr><th>Componente</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th></tr></thead>
            <tbody>
              <tr v-for="item in active.items" :key="item.id">
                <td><strong>{{ item.name }}</strong><br />{{ item.brand }} · {{ productSpecs(item) }}</td>
                <td>{{ item.quantity }}</td><td>{{ formatMoney(item.price) }}</td><td>{{ formatMoney(item.price * item.quantity) }}</td>
              </tr>
            </tbody>
            <tfoot><tr><th colspan="3">Total estimado</th><td><strong>{{ formatMoney(active.total) }}</strong></td></tr></tfoot>
          </table>
        </div>
        <h3>Compatibilidad registrada</h3>
        <p v-if="active.compatibilitySummary?.estimatedW != null">Consumo orientativo de {{ active.compatibilitySummary.estimatedW }} W.</p>
        <ul v-if="active.compatibilitySummary?.issues?.length" class="plain-list">
          <li v-for="issue in active.compatibilitySummary.issues" :key="issue.code">{{ issue.message }}</li>
        </ul>
        <p>Precios históricos en bolivianos. Estimación académica con datos ilustrativos.</p>
      </article>
    </div>
    <div v-else-if="route.params.id" class="panel state-panel">
      <h2>Cotización no encontrada</h2><RouterLink class="button" to="/cotizaciones">Ver todas</RouterLink>
    </div>
    <div v-else-if="!ordered.length" class="panel state-panel">
      <FileText aria-hidden="true" /><h2>Aún no hay cotizaciones</h2>
      <p>Guarda una configuración desde el configurador.</p>
      <RouterLink class="button primary" to="/configurador">Ir al configurador</RouterLink>
    </div>
    <div v-else class="product-grid">
      <article v-for="quote in ordered" :key="quote.id" class="panel">
        <h2>{{ quote.title }}</h2>
        <p class="muted">{{ date.format(new Date(quote.createdAt)) }} · {{ quote.items.length }} piezas</p>
        <p><strong>{{ formatMoney(quote.total) }}</strong></p>
        <RouterLink class="button" :to="'/cotizaciones/' + quote.id">Abrir cotización</RouterLink>
      </article>
    </div>
  </template>
  <dialog ref="confirm" class="panel no-print" aria-labelledby="quote-delete-title" @cancel.prevent="!pending && confirm.close()">
    <h2 id="quote-delete-title">¿Eliminar cotización?</h2>
    <p>{{ deleting?.title }}</p><p v-if="error" role="alert" class="unavailable">{{ error }}</p>
    <form method="dialog" class="actions">
      <button class="button" autofocus :disabled="pending">Cancelar</button>
      <button class="button primary" type="button" :disabled="pending" @click="remove">Eliminar</button>
    </form>
  </dialog>
</template>
