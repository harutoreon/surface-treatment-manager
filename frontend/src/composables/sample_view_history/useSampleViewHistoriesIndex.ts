import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { MessageEmit } from '@/env'
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string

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

export function useSampleViewHistoryIndex(emit: MessageEmit) {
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
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        emit('message', { type: 'danger', text: '閲覧履歴の取得に失敗しました' })
        router.replace({ name: 'NotFound' })
      }
    }
  }

  return {
    histories,
    formatDate,
    fetchSampleViewHistories,
  }
}
