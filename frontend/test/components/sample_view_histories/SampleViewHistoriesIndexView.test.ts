import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import SampleViewHistoriesIndexView from '@/components/sample_view_histories/SampleViewHistoriesIndexView.vue'
import type { VueWrapper } from '@vue/test-utils'
import type { MessageEmit } from '@/env'
import type { History } from '@/composables/sample_view_history/useSampleViewHistoriesIndex'
import axios from 'axios'

const { replaceMock } = vi.hoisted(() => {
  return {
    replaceMock: vi.fn(),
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

describe('SampleViewHistories', () => {
  const mountComponent = () => mount(SampleViewHistoriesIndexView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
      }
    }
  })

  const mockHistoryResponse: History[] = [
    {
      id: 1,
      user_id: 1,
      sample_id: 1,
      view_count: 1,
      last_viewed_at: '2026-12-16T06:07:45.278Z',
      sample: {
        name: '無電解ニッケルめっき'
      }
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('初期レンダリング', () => {
    it('成功時は表面処理関連履歴ページが表示される', async () => {
      vi.mocked(axios.get).mockResolvedValueOnce({ data: mockHistoryResponse })

      const wrapper: VueWrapper = mountComponent()
      await flushPromises()

      expect(wrapper.find('h3').text()).toBe('表面処理閲覧履歴')
      expect(wrapper.find('#history-sample-name-1').text()).toBe('無電解ニッケルめっき')
      expect(wrapper.find('#history-last-viewed-at-1').text()).toBe('2026/12/16')
      expect(wrapper.find('#history-view-count-1').text()).toBe('1 回')
    })

    it('失敗時はエラーメッセージを emit する', async () => {
      vi.mocked(axios.isAxiosError).mockReturnValue(true)
      vi.mocked(axios.get).mockRejectedValueOnce({ response: { status: 401 } })

      const wrapper: VueWrapper = mountComponent()
      await flushPromises()

      const emittedMessage = wrapper.emitted<MessageEmit>('message')

      expect(emittedMessage![0][0]).toEqual(
        { type: 'danger', text: '閲覧履歴の取得に失敗しました' }
      )
      expect(replaceMock).toHaveBeenCalledWith({ name: 'NotFound' })
    })
  })
})
