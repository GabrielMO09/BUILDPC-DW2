import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: () => import('../views/HomeView.vue') },
    { path: '/catalogo', component: () => import('../views/CatalogView.vue') },
    { path: '/componentes/:id', component: () => import('../views/ComponentView.vue') },
    { path: '/configurador', component: () => import('../views/BuilderView.vue') },
    { path: '/:pathMatch(.*)*', component: () => import('../views/NotFoundView.vue') },
  ],
})
