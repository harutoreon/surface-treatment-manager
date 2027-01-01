import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { MessageEmit } from '@/env'

export type User = {
  id: number
  name: string
  department: string
  admin: boolean
}

export type UsersResponse = {
  users: User[]
  current_page: number
  total_pages: number
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export function useUsersIndex(emit: MessageEmit) {
  const router = useRouter()
  const users = ref<User[]>([])
  const currentPage = ref<number>(1)
  const totalPages = ref<number>(1)

  const fetchUserList = async (): Promise<void> => {
    const failedMessage = 'ユーザーリストの取得に失敗しました。時間をおいて、もう一度お試しください。'
    const resetList = (): void => {
      users.value = []
      totalPages.value = 1
    }

    try {
      const query = new URLSearchParams({ page: String(currentPage.value) })
      const response = await fetch(`${API_BASE_URL}/users?${query}`, {
        headers: { Accept: 'application/json' }
      })

      if (response.status === 404) {
        resetList()
        emit('message', { type: 'danger', text: 'ユーザーリストの取得に失敗しました。' })
        router.replace({ name: 'NotFound' })
        return
      }

      if (!response.ok) {
        resetList()
        emit('message', { type: 'danger', text: `${failedMessage}（エラーコード：${response.status}）` })
        return
      }

      const data: UsersResponse = await response.json()
      users.value = data.users
      currentPage.value = data.current_page
      totalPages.value = data.total_pages
    } catch {
      resetList()
      emit('message', { type: 'danger', text: failedMessage })  // 通信エラーやレスポンスの解析失敗に対応
    }
  }

  return {
    users,
    currentPage,
    totalPages,
    fetchUserList,
  }
}
