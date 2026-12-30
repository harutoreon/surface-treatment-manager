import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { MessageEmit } from '@/env'

export type UserResponse = {
  id: number
  name: string
  department: string
  admin: boolean
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export function useUsersShow(emit: MessageEmit) {
  const router = useRouter()
  const user = ref<UserResponse | null>(null)

  const fetchUserData = async (id: string): Promise<void> => {
    const failedMessage = 'ユーザー情報を取得できませんでした。時間をおいて、もう一度お試しください。'
    user.value = null  // 再取得に失敗したときに前のユーザーの情報が残るのを防ぐため

    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        headers: { Accept: 'application/json' }
      })

      if (response.status === 404) {
        emit('message', { type: 'danger', text: '指定したユーザーが見つかりませんでした。' })
        router.replace({ name: 'NotFound' })
        return
      }

      if (!response.ok) {
        emit('message', { type: 'danger', text: `${failedMessage}（エラーコード：${response.status}）` })
        return
      }

      user.value = (await response.json()) as UserResponse
    } catch {
      emit('message', { type: 'danger', text: failedMessage })  // ステータスコードが無い通信エラーなどに対応
    }
  }

  return { user, fetchUserData }
}
