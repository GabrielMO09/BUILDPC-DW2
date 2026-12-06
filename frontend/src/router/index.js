import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: () => import('../views/HomeView.vue') },
    { path: '/catalogo', component: () => import('../views/CatalogView.vue') },
    { path: '/componentes/:id', component: () => import('../views/ComponentView.vue') },
    { path: '/configurador', component: () => import('../views/BuilderView.vue') },
    { path: '/smart-builder', component: () => import('../views/SmartBuilderView.vue') },
    { path: '/cotizaciones/:id?', component: () => import('../views/QuotesView.vue') },
    { path: '/favoritos', component: () => import('../views/FavoritesView.vue') },
    { path: '/comparador', component: () => import('../views/CompareView.vue') },
    { path: '/admin', component: () => import('../views/DashboardView.vue') },
    { path: '/admin/componentes', component: () => import('../views/AdminComponentsView.vue') },
    { path: '/:pathMatch(.*)*', component: () => import('../views/NotFoundView.vue') },
  ],
})
