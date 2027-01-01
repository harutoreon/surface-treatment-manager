import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useUsersIndex } from '@/composables/users/useUsersIndex'
import type { MessageEmit } from '@/env'
import type { UsersResponse } from '@/composables/users/useUsersIndex'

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

describe('useUsersIndex', (): void => {
  const emitMock: MessageEmit = vi.fn()
  const fetchMock = vi.fn<typeof fetch>()

  const failedMessage = 'ユーザーリストの取得に失敗しました。時間をおいて、もう一度お試しください。'

  const mockResponse: UsersResponse = {
    users: [
      { id: 1, name: 'test user', department: 'test department', admin: true },
    ],
    current_page: 1,
    total_pages: 3
  }

  const jsonResponse = (body: unknown, status = 200): Response =>
    new Response(JSON.stringify(body), { status })

  beforeEach((): void => {
    vi.resetAllMocks()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach((): void => {
    vi.unstubAllGlobals()
  })

  describe('変数の初期値', (): void => {
    it('users の初期値が空の配列であること', (): void => {
      const { users } = useUsersIndex(emitMock)
      expect(users.value).toEqual([])
    })

    it('currentPage の初期値が数値の 1 であること', (): void => {
      const { currentPage } = useUsersIndex(emitMock)
      expect(currentPage.value).toBe(1)
    })

    it('totalPages の初期値が数値の 1 であること', (): void => {
      const { totalPages } = useUsersIndex(emitMock)
      expect(totalPages.value).toBe(1)
    })
  })

  describe('fetchUserList()', (): void => {
    describe('リクエストが成功した場合', (): void => {
      it('ユーザーリストとページ情報が反映される', async (): Promise<void> => {
        fetchMock.mockResolvedValueOnce(jsonResponse(mockResponse))

        const {
          users,
          currentPage,
          totalPages,
          fetchUserList
        } = useUsersIndex(emitMock)

        await fetchUserList()

        expect(fetchMock).toHaveBeenCalledWith(
          expect.stringContaining('/users?page=1'),
          { headers: { Accept: 'application/json' } }
        )
        expect(users.value).toEqual(mockResponse.users)
        expect(currentPage.value).toBe(mockResponse.current_page)
        expect(totalPages.value).toBe(mockResponse.total_pages)
        expect(emitMock).not.toHaveBeenCalled()
      })

      it('指定した currentPage のページがリクエストされる', async (): Promise<void> => {
        fetchMock.mockResolvedValueOnce(jsonResponse({ ...mockResponse, current_page: 2 }))

        const { currentPage, fetchUserList } = useUsersIndex(emitMock)

        currentPage.value = 2

        await fetchUserList()

        expect(fetchMock).toHaveBeenCalledWith(
          expect.stringContaining('/users?page=2'),
          expect.any(Object)
        )
      })
    })

    describe('リクエストが失敗した場合', (): void => {
      it('404 の場合、メッセージを通知して NotFound へ遷移する', async (): Promise<void> => {
        fetchMock.mockResolvedValueOnce(jsonResponse({}, 404))

        const { users, totalPages, fetchUserList } = useUsersIndex(emitMock)

        users.value = [...mockResponse.users]
        totalPages.value = 3

        await fetchUserList()

        expect(emitMock).toHaveBeenCalledWith(
          'message',
          { text: 'ユーザーリストの取得に失敗しました。', type: 'danger' }
        )
        expect(replaceMock).toHaveBeenCalledWith({ name: 'NotFound' })
        expect(users.value).toEqual([])
        expect(totalPages.value).toBe(1)
      })

      it('500 の場合、エラーコードを通知して遷移しない', async (): Promise<void> => {
        fetchMock.mockResolvedValueOnce(jsonResponse({}, 500))

        const { users, currentPage, totalPages, fetchUserList } = useUsersIndex(emitMock)

        users.value = [...mockResponse.users]
        currentPage.value = 2
        totalPages.value = 3

        await fetchUserList()

        expect(emitMock).toHaveBeenCalledWith(
          'message',
          { type: 'danger', text: `${failedMessage}（エラーコード：500）` }
        )
        expect(replaceMock).not.toHaveBeenCalled()
        expect(users.value).toEqual([])
        expect(currentPage.value).toBe(2)
        expect(totalPages.value).toBe(1)
      })

      it('通信エラーの場合、メッセージを通知して一覧を消す', async (): Promise<void> => {
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))

        const { users, totalPages, fetchUserList } = useUsersIndex(emitMock)

        users.value = [...mockResponse.users]
        totalPages.value = 3

        await fetchUserList()

        expect(emitMock).toHaveBeenCalledWith(
          'message',
          { type: 'danger', text: failedMessage }
        )
        expect(replaceMock).not.toHaveBeenCalled()
        expect(users.value).toEqual([])
        expect(totalPages.value).toBe(1)
      })

      it('JSONの解析失敗の場合、メッセージを通知して一覧を消す', async (): Promise<void> => {
        fetchMock.mockResolvedValueOnce(new Response('not json'))

        const { users, totalPages, fetchUserList } = useUsersIndex(emitMock)

        users.value = [...mockResponse.users]
        totalPages.value = 3

        await fetchUserList()

        expect(emitMock).toHaveBeenCalledWith(
          'message',
          { type: 'danger', text: failedMessage }
        )
        expect(replaceMock).not.toHaveBeenCalled()
        expect(users.value).toEqual([])
        expect(totalPages.value).toBe(1)
      })
    })
  })
})
