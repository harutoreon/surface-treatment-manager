import type { RouteRecordRaw } from 'vue-router'

const SampleViewHistories = () => import('@/components/sample_view_histories/SampleViewHistoriesIndexView.vue')

const sampleViewHistoryRoutes: RouteRecordRaw[] = [
  {
    path: '/sample_view_histories',
    component: SampleViewHistories,
    meta: { title: 'SampleViewHistory Index'},
  },
]
export default sampleViewHistoryRoutes
