<script setup>
import { computed, ref } from 'vue'
import { Pencil, Plus, Trash2 } from 'lucide-vue-next'
import CatalogStatus from '../components/CatalogStatus.vue'
import ProductForm from '../components/ProductForm.vue'
import { useCatalog } from '../stores/catalog'
import { formatMoney } from '../utils/money'

const catalog = useCatalog()
const editing = ref(null)
const formOpen = ref(false)
const formVersion = ref(0)
const deleting = ref(null)
const confirm = ref(null)
const pending = ref(false)
const message = ref('')
const error = ref('')
const term = ref('')
const products = computed(() => catalog.products.filter((item) =>
  (item.name + ' ' + item.brand).toLocaleLowerCase('es').includes(term.value.trim().toLocaleLowerCase('es'))))

function openForm(product) {
  editing.value = product
  formVersion.value++
  formOpen.value = true
  error.value = ''
}

async function save(payload) {
  if (pending.value) return
  pending.value = true
  error.value = ''
  message.value = ''
  try {
    await catalog.saveComponent(editing.value?.id, payload)
    message.value = editing.value ? 'Componente actualizado.' : 'Componente creado.'
    formOpen.value = false
  } catch {
    error.value = 'No se pudo guardar el componente. Inténtalo de nuevo.'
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
    await catalog.removeComponent(deleting.value.id)
    if (editing.value?.id === deleting.value.id) formOpen.value = false
    message.value = 'Componente eliminado.'
    confirm.value.close()
  } catch {
    error.value = 'No se pudo eliminar el componente. Inténtalo de nuevo.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <header class="page-heading">
    <h1>Administrar componentes</h1>
    <p class="intro">Administración de demostración con datos ficticios.</p>
  </header>
  <CatalogStatus>
    <p v-if="message" role="status" class="stock">{{ message }}</p>
    <p v-if="error" role="alert" class="unavailable">{{ error }}</p>
    <section v-if="formOpen" class="panel section-block" aria-labelledby="admin-form-title">
      <h2 id="admin-form-title">{{ editing ? 'Editar componente' : 'Nuevo componente' }}</h2>
      <ProductForm :key="formVersion" :categories="catalog.categories" :product="editing || undefined" :pending="pending"
        @save="save" @cancel="formOpen = false" />
    </section>
    <section class="panel section-block" aria-label="Componentes del catálogo">
      <div class="card-bottom">
        <label>Buscar componente <input v-model="term" type="search" /></label>
        <button class="button primary" type="button" :disabled="pending" @click="openForm(null)"><Plus aria-hidden="true" /> Nuevo componente</button>
      </div>
      <p v-if="!products.length" role="status">No hay componentes que coincidan con la búsqueda.</p>
      <div v-else class="table-scroll" tabindex="0" role="region" aria-label="Listado de componentes">
        <table class="data-table">
          <thead><tr><th>Componente</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>
          <tbody>
            <tr v-for="item in products" :key="item.id">
              <td><strong>{{ item.name }}</strong><br />{{ item.brand }}</td>
              <td>{{ catalog.categories.find(({ id }) => id === item.categoryId)?.name }}</td>
              <td>{{ formatMoney(item.price) }}</td><td>{{ item.stock }}</td>
              <td><div class="actions">
                <button class="button icon-button" type="button" :disabled="pending" :aria-label="'Editar ' + item.name" @click="openForm(item)"><Pencil aria-hidden="true" /></button>
                <button class="button icon-button" type="button" :disabled="pending" :aria-label="'Eliminar ' + item.name" @click="deleting = item; confirm.showModal()"><Trash2 aria-hidden="true" /></button>
              </div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </CatalogStatus>
  <dialog ref="confirm" class="panel" aria-labelledby="delete-component-title" @cancel.prevent="!pending && confirm.close()">
    <h2 id="delete-component-title">¿Eliminar componente?</h2><p>{{ deleting?.name }}</p>
    <p v-if="error" class="unavailable" role="alert">{{ error }}</p>
    <form method="dialog" class="actions">
      <button class="button" autofocus :disabled="pending">Cancelar</button>
      <button class="button primary" type="button" :disabled="pending" @click="remove">Eliminar</button>
    </form>
  </dialog>
</template>
