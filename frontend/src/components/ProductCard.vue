<script setup>
import { ArrowUpRight } from 'lucide-vue-next'
import HardwareImage from './HardwareImage.vue'
import { formatMoney } from '../utils/money'
import { productSpecs } from '../utils/productSpecs'

defineProps({
  product: { type: Object, required: true },
  category: { type: String, default: '' },
})
</script>

<template>
  <article class="product-card panel">
    <RouterLink class="product-link" :to="'/componentes/' + product.id">
      <div class="product-media">
        <HardwareImage :category="product.categoryId" />
        <span class="stock-pill" :class="{ unavailable: product.stock === 0 }">
          {{ product.stock > 0 ? 'Disponible' : 'Agotado' }}
        </span>
      </div>
      <div class="product-info">
        <p class="eyebrow">{{ category }} · {{ product.brand }}</p>
        <h2>{{ product.name }}</h2>
        <p class="product-specs">{{ productSpecs(product) }}</p>
        <div class="product-price">
          <strong>{{ formatMoney(product.price) }}</strong>
          <ArrowUpRight aria-hidden="true" />
        </div>
      </div>
    </RouterLink>
  </article>
</template>
