<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { MessageEmit } from '@/env'
import axios from 'axios'

type Sample = {
  name: string
}

export type History = {
  id: number
  user_id: number
  sample_id: number
  view_count: number
  last_viewed_at: string
  sample: Sample
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string
const emit = defineEmits<MessageEmit>()
const router = useRouter()
const histories = ref<History[]>([])

const formatDate = (isoString: string): string => {
  const date = new Date(isoString)
  const [year, month, day] = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  return `${year}/${month}/${day}`
}

const fetchSampleViewHistories = async (): Promise<void> => {
  const token = localStorage.getItem('token')

  try {
    const response = await axios.get<History[]>(`${API_BASE_URL}/sample_view_histories`, {
        headers: { Authorization: `Bearer ${token}`}
      }
    )
    histories.value = response.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      emit('message', { type: 'danger', text: '閲覧履歴の取得に失敗しました' })
      router.replace({ name: 'NotFound' })
    }
  }
}

onMounted(async (): Promise<void> => {
  await fetchSampleViewHistories()
})
</script>

<template>
  <div class="container text-center w-50">
    <h3 class="m-5">
      表面処理閲覧履歴
    </h3>

    <div class="list-group list-group-flush mb-2">
      <div class="list-group-item list-group-item-action">
        <div class="d-flex w-100 justify-content-between">
          <span class="mb-1">サンプル ID / 閲覧件数</span>
          <span class="mb-1">最終の閲覧日</span>
        </div>
      </div>

      <RouterLink
        v-for="history in histories"
        :key="history.id"
        class="list-group-item list-group-item-action"
        :to="`/samples/${history.sample_id}`"
      >
        <div class="d-flex w-100 justify-content-between">
          <div :id="`history-sample-name-${history.id}`" class="mb-1">
            {{ history.sample.name }}
          </div>
          <div :id="`history-last-viewed_at-${history.id}`">
            {{ formatDate(history.last_viewed_at) }}
          </div>
        </div>
        <div class="d-flex w-100 justify-content-between">
          <div :id="`history-view-count-${history.id}`" class="mb-1">
            {{ history.view_count }} 回
          </div>
        </div>
      </RouterLink>
    </div>

    <ul class="nav justify-content-evenly">
      <li class="nav-item">
        <RouterLink to="/home">
          メインメニューへ
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
