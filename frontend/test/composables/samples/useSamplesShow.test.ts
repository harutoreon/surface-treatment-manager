import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useSamplesShow } from '@/composables/samples/useSamplesShow.ts'
import type { Sample, User, Comment } from '@/composables/samples/useSamplesShow.ts'
import type { MessageEmit } from '@/env'
import axios from 'axios'

const { replaceMock, getItemMock } = vi.hoisted(() => {
  return {
    replaceMock: vi.fn(),
    getItemMock: vi.fn(),
  }
})

vi.mock('axios')
vi.mock('vue-router', () => {
  return {
    useRouter: () => {
      return {
        replace: replaceMock,
      }
    }
  }
})

describe('useSamplesShow', (): void => {
  const emitMock: MessageEmit = vi.fn()

  beforeEach((): void => {
    vi.resetAllMocks()
    getItemMock.mockReturnValue('test-token')
    vi.stubGlobal('localStorage', { getItem: getItemMock })
  })

  afterEach((): void => {
    vi.unstubAllGlobals()
  })

  describe('初期値の検証', (): void => {
    it('sampleComments の初期値が空の配列であること', (): void => {
      const { sampleComments } = useSamplesShow(emitMock)
      expect(sampleComments.value).toEqual([])
    })

    it('isAdmin の初期値が false であること', (): void => {
      const { isAdmin } = useSamplesShow(emitMock)
      expect(isAdmin.value).toBe(false)
    })

    it('sample の初期値が null であること', (): void => {
      const { sample } = useSamplesShow(emitMock)
      expect(sample.value).toBeNull()
    })

    it('user の初期値が空のオブジェクトであること', (): void => {
      const { user } = useSamplesShow(emitMock)
      expect(user.value).toBeNull()
    })
  })

  describe('ロジックの検証', (): void => {
    const adminUserId: number = 49

    const mockUserResponse: User = {
      id: adminUserId,
      name: 'admin user',
      department: 'sample department',
      admin: true
    }

    const mockSampleResponse: Sample = {
      id: 1,
      name: 'sample name',
      color: 'sample color',
      hardness: 'sample hardness',
      film_thickness: 'sample hardness',
      feature: 'sample feature',
      summary: 'sample summary',
      maker_id: 1,
      category_id: 1,
      image_url: 'http://example.com',
    }

    describe('fetchSampleData', (): void => {
      beforeEach((): void => {
        vi.mocked(axios.get).mockResolvedValueOnce({ data: { payload: { user_id: mockUserResponse.id } } })
        vi.mocked(axios.get).mockResolvedValueOnce({ data: mockUserResponse })
      })

      describe('リクエストに成功した場合', (): void => {
        it('レスポンスにサンプル情報が含まれること', async (): Promise<void> => {
          vi.mocked(axios.get).mockResolvedValueOnce({ data: mockSampleResponse })

          const { sample, fetchSampleData } = useSamplesShow(emitMock)
          await fetchSampleData('1')

          expect(sample.value).toEqual(mockSampleResponse)
        })

        it('ログインユーザーの情報と管理者フラグが反映されること', async (): Promise<void> => {
          vi.mocked(axios.get).mockResolvedValueOnce({ data: mockSampleResponse})

          const { user, isAdmin, fetchSampleData } = useSamplesShow(emitMock)
          await fetchSampleData('1')

          expect(user.value).toEqual(mockUserResponse)
          expect(isAdmin.value).toBe(true)
        })

        it('正しいURLとヘッダーで順にリクエストすること', async (): Promise<void> => {
          vi.mocked(axios.get).mockResolvedValueOnce({ data: mockSampleResponse})

          const { fetchSampleData } = useSamplesShow(emitMock)
          await fetchSampleData('1')

          expect(getItemMock).toHaveBeenCalledWith('token')
          expect(axios.get).toHaveBeenCalledTimes(3)
          expect(axios.get).toHaveBeenNthCalledWith(
            1,
            expect.stringContaining('/logged_in'),
            { headers: { Authorization: 'Bearer test-token' } }
          )
          expect(axios.get).toHaveBeenNthCalledWith(
            2,
            expect.stringContaining(`/users/${adminUserId}`),
          )
          expect(axios.get).toHaveBeenNthCalledWith(
            3,
            expect.stringContaining('/samples/1'),
            { headers: { Authorization: 'Bearer test-token' }, params: {} }
          )
        })

        it('recordView が false の場合は、パラメータに record_view プロパティが入る', async (): Promise<void> => {
          vi.mocked(axios.get).mockResolvedValueOnce({ data: mockSampleResponse})

          const { fetchSampleData } = useSamplesShow(emitMock)
          await fetchSampleData('1', { recordView: false })

          expect(axios.get).toHaveBeenNthCalledWith(
            3,
            expect.stringContaining('/samples/1'),
            { headers: { Authorization: 'Bearer test-token' }, params: { record_view: false } }
          )
        })
      })

      describe('リクエストに失敗した場合', (): void => {
        it('レスポンスにエラーメッセージを含み、NotFound ルートに遷移すること', async (): Promise<void> => {
          vi.mocked(axios.get).mockRejectedValueOnce({ response: { status: 404 } })
          vi.mocked(axios.isAxiosError).mockReturnValue(true)

          const { fetchSampleData } = useSamplesShow(emitMock)
          await fetchSampleData('1')

          expect(emitMock).toHaveBeenCalledWith(
            'message',
            { type: 'danger', text: '表面処理情報の取得に失敗しました。' }
          )
          expect(replaceMock).toHaveBeenCalledWith({ name: 'NotFound' })
        })
      })
    })

    describe('fetchSampleCommentData', (): void => {
      const mockResponse: Comment[] = [
        {
          id: 1,
          commenter: 'sample commenter',
          body: 'sample body',
          sample_id: 1,
          department: 'sample department',
          created_at: '2026/12/29'
        }
      ]

      describe('リクエストに成功した場合', (): void => {
        it('レスポンスがコメント一覧であること', async (): Promise<void> => {
          vi.mocked(axios.get).mockResolvedValueOnce({ data: mockResponse })

          const {
            sample,
            sampleComments,
            fetchSampleCommentsData
          } = useSamplesShow(emitMock)
          sample.value = mockSampleResponse
          await fetchSampleCommentsData('1')

          expect(sampleComments.value).toEqual(mockResponse)
        })
      })

      describe('リクエストに失敗した場合', (): void => {
        it('レスポンスにエラーメッセージが含まれ、NotFound ルートに遷移すること', async (): Promise<void> => {
          vi.mocked(axios.get).mockRejectedValue({ response: { status: 404 } })
          vi.mocked(axios.isAxiosError).mockReturnValue(true)

          const { sample, fetchSampleCommentsData } = useSamplesShow(emitMock)
          sample.value = mockSampleResponse
          await fetchSampleCommentsData('1')

          expect(emitMock).toHaveBeenCalledWith(
            'message',
            { type: 'danger', text: 'コメントの取得に失敗しました。' }
          )
          expect(replaceMock).toHaveBeenCalledWith({ name: 'NotFound' })
        })
      })
    })
  })
})
