import type { RouteRecordRaw } from 'vue-router'

const NotFound = () => import('@/components/not_found/NotFound.vue')

const notFoundRoute: RouteRecordRaw[] = [
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: { title: 'NotFound (404)' },
  },
]

export default notFoundRoute
