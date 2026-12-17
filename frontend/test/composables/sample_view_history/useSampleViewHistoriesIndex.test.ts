import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useSampleViewHistoryIndex } from '@/composables/sample_view_history/useSampleViewHistoriesIndex.ts'
import type { History } from '@/composables/sample_view_history/useSampleViewHistoriesIndex.ts'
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

describe('useSampleViewHistoriesIndex', () => {
  const emitMock: MessageEmit = vi.fn()

  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe('初期値', () => {
    it('histories は空の配列であること', () => {
      const { histories } = useSampleViewHistoryIndex(emitMock)
      expect(histories.value).toEqual([])
    })
  })

  describe('formatDate', () => {
    it('引数に iso 文字列を渡すとyyyy/m/d 形式で日付が返る', () => {
      const { formatDate } = useSampleViewHistoryIndex(emitMock)
      expect(formatDate('2026-12-16T09:15:39.042Z')).toBe('2026/12/16')
    })
  })

  describe('fetchSampleViewHistories', () => {
    it('リクエストに成功すると、閲覧履歴を取得する', async () => {
      const mockHistoryResponse: History = {
        id: 1,
        user_id: 1,
        sample_id: 1,
        view_count: 1,
        last_viewed_at: '2026-12-16T06:07:45.278Z',
        sample: {
          name: '無電解ニッケルめっき'
        }
      }

      getItemMock.mockReturnValue('test-token')
      vi.stubGlobal('localStorage', { getItem: getItemMock })
      vi.mocked(axios.get).mockResolvedValueOnce({ data: mockHistoryResponse })

      const { histories, fetchSampleViewHistories } = useSampleViewHistoryIndex(emitMock)
      await fetchSampleViewHistories()

      expect(getItemMock).toHaveBeenCalledWith('token')
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/sample_view_histories'),
        { headers: { Authorization: `Bearer test-token`} }
      )
      expect(histories.value).toEqual(mockHistoryResponse)

      vi.unstubAllGlobals()
    })

    it('リクエストに失敗すると、エラーメッセージを emit して NotFound ルートに遷移する', async () => {
      vi.mocked(axios.isAxiosError).mockReturnValue(true)
      vi.mocked(axios.get).mockRejectedValueOnce({ response: { status: 401 } })

      const { fetchSampleViewHistories } = useSampleViewHistoryIndex(emitMock)
      await fetchSampleViewHistories()

      expect(emitMock).toHaveBeenCalledWith(
        'message',
        { type: 'danger', text: '閲覧履歴の取得に失敗しました' },
      )
      expect(replaceMock).toHaveBeenCalledWith({ name: 'NotFound'})
    })
  })
})
