import type { RouteRecordRaw } from 'vue-router'

const LoginView = () => import('@/components/sessions/LoginView.vue')

const sessionRoutes: RouteRecordRaw[] = [
  { path: '/',
    component: LoginView,
    meta: { title: 'Login' },
  },
]
export default sessionRoutes
