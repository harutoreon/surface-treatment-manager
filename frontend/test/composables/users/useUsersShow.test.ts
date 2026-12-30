import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useUsersShow } from '@/composables/users/useUsersShow'
import type { MessageEmit } from '@/env'
import type { UserResponse } from '@/composables/users/useUsersShow'

const { replaceMock } = vi.hoisted(() => {
  return {
    replaceMock: vi.fn(),
  }
})

vi.mock('vue-router', () => {
  return {
    useRouter: () => {
      return {
        replace: replaceMock,
      }
    }
  }
})

describe('useUsersShow', (): void => {
  const emitMock: MessageEmit = vi.fn()
  const fetchMock = vi.fn<typeof fetch>()
  const failedMessage = 'ユーザー情報を取得できませんでした。時間をおいて、もう一度お試しください。'
  const userId = '1'
  const mockUser: UserResponse = {
    id: 1,
    name: 'test user',
    department: 'test department',
    admin: true,
  }

  const jsonResponse = (body: unknown, status = 200): Response =>
    new Response(JSON.stringify(body), { status })

  beforeEach((): void=> {
    vi.resetAllMocks()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach((): void =>{
   vi.unstubAllGlobals()
  })

  describe('変数の初期値', (): void => {
    it('user の初期値が null であること', (): void => {
      const { user } = useUsersShow(emitMock)
      expect(user.value).toBe(null)
    })
  })

  describe('fetchUserData()', (): void => {
    it('成功した場合、user にユーザー情報が入る', async (): Promise<void> => {
      fetchMock.mockResolvedValueOnce(jsonResponse(mockUser))

      const { user, fetchUserData } = useUsersShow(emitMock)
      await fetchUserData(userId)

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining(`/users/${userId}`),
        { headers: { Accept: 'application/json' } }
      )
      expect(user.value).toEqual(mockUser)
      expect(emitMock).not.toHaveBeenCalled()
    })

    it('404 の場合、メッセージを通知して NotFound に遷移する', async (): Promise<void> => {
      fetchMock.mockResolvedValueOnce(jsonResponse({}, 404))

      const { user, fetchUserData } = useUsersShow(emitMock)
      await fetchUserData(userId)

      expect(emitMock).toHaveBeenCalledWith(
        'message',
        { type: 'danger', text: '指定したユーザーが見つかりませんでした。' }
      )
      expect(replaceMock).toHaveBeenCalledWith({ name: 'NotFound' })
      expect(user.value).toBeNull()
    })

    it('404 以外の HTTP エラーの場合、ステータスコード付きで通知すること', async (): Promise<void> => {
      fetchMock.mockResolvedValueOnce(jsonResponse({}, 500))

      const { user, fetchUserData } = useUsersShow(emitMock)
      await fetchUserData(userId)

      expect(emitMock).toHaveBeenCalledWith(
        'message',
        { type: 'danger', text: `${failedMessage}（エラーコード：500）` }
      )
      expect(replaceMock).not.toHaveBeenCalled()
      expect(user.value).toBeNull()
    })

    it('通信エラーの場合、エラーメッセージを通知する', async (): Promise<void> => {
      fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))

      const { fetchUserData } = useUsersShow(emitMock)
      await fetchUserData(userId)

      expect(emitMock).toHaveBeenCalledWith(
        'message',
        { type: 'danger', text: failedMessage }
      )
      expect(replaceMock).not.toHaveBeenCalled()
    })

    it('際取得に失敗した場合、前のユーザー情報が残らない', async (): Promise<void> => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(mockUser))
        .mockResolvedValueOnce(jsonResponse({}, 500))

      const { user, fetchUserData } = useUsersShow(emitMock)
      await fetchUserData(userId)
      await fetchUserData(userId)

      expect(user.value).toBeNull()
    })
  })
})
