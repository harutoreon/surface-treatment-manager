import type { RouteRecordRaw } from 'vue-router'

const SettingsView = () => import('@/components/settings/SettingsView.vue')

const settingsRoutes: RouteRecordRaw[] = [
  {
    path: '/settings',
    component: SettingsView,
    meta: { title: 'Settings' },
  },
]

export default settingsRoutes
