import UsersShowView from '@/components/users/UsersShowView.vue'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import UsersDestroyView from '@/components/users/UsersDestroyView.vue'
import type { UserResponse } from '@/composables/users/useUsersShow'
import type { Comment } from '@/composables/users/useUserComments'
import axios from 'axios'  // useUserComments.ts を fetch で書き直したら削除すること

const {
  replaceMock,
  pushMock,
  requireLoginMock,
} = vi.hoisted(() => {
  return {
    replaceMock: vi.fn(),
    pushMock: vi.fn(),
    requireLoginMock: vi.fn(),
  }
})

vi.mock('axios')  // useUserComments.ts を fetch で書き直したら削除すること
vi.mock('vue-router', () => {
  return {
    useRoute: () => {
      return {
        params: { id: '1' },
      }
    },
    useRouter: () => {
      return {
        replace: replaceMock,
        push: pushMock
      }
    }
  }
})
vi.mock('@/composables/auth/useAuthGuard', () => {
  return {
    useAuthGuard: () => {
      return {
        requireLogin: requireLoginMock,
      }
    }
  }
})

describe('UsersShowView', (): void => {
  const fetchMock = vi.fn<typeof fetch>()

  const mockUserResponse: UserResponse = {
    id: 1,
    name: '渡辺 陸斗',
    department: '開発部',
    admin: false
  }

  const mockUserCommentsResponse: Comment[] = [
    {
      id: 1,
      body: 'sample body',
      commenter: 'sample commenter',
      department: 'sample department',
      sample_id: 1,
      user_id: 1,
    },
  ]

  const mountComponent = () => mount(UsersShowView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub
      }
    }
  })

  const jsonResponse = (body: unknown, status = 200): Response =>
    new Response(JSON.stringify(body), { status })

  const setupLoggedIn = (): void => {
    requireLoginMock.mockResolvedValue(true)
    fetchMock.mockResolvedValueOnce(jsonResponse(mockUserResponse))
    // useUserComments.ts を fetch で書き直したら fetch 仕様 に変更すること
    vi.mocked(axios.get).mockResolvedValueOnce({ data: mockUserCommentsResponse })
  }

  beforeEach((): void => {
    vi.resetAllMocks()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach((): void => {
    vi.unstubAllGlobals()
  })

  describe('Mount', (): void => {
    it('ログイン済みの場合、ルートの id でユーザー情報とコメントを順に取得する', async (): Promise<void> => {
      setupLoggedIn()

      mountComponent()
      await flushPromises()

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/users/1'),
        { headers: { Accept: 'application/json' } }
      )

      // useUserComments.ts を fetch で書き直したら fetchMock に統合
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('user_comment_count/user_id/1')
      )
      // useUserComments.ts を fetch で書き直したら
      expect(fetchMock.mock.invocationCallOrder[0]!)
        .toBeLessThan(vi.mocked(axios.get).mock.invocationCallOrder[0]!)
    })

    it('未ログインの場合、取得処理を呼ばないこと', async (): Promise<void> => {
      requireLoginMock.mockResolvedValue(false)

      mountComponent()
      await flushPromises()

      expect(requireLoginMock).toHaveBeenCalledOnce()
      expect(fetchMock).not.toHaveBeenCalled()

      // useUserComments.ts を fetch で書き直したら fetchMock に統合
      expect(axios.get).not.toHaveBeenCalled()
    })
  })

  describe('Rendering', (): void => {
    it('ユーザー情報を表示する', async (): Promise<void> => {
      setupLoggedIn()

      const wrapper = mountComponent()
      await flushPromises()

      expect(wrapper.text()).toContain('渡辺 陸斗')
      expect(wrapper.text()).toContain('開発部')
      expect(wrapper.find('#comment-count').text()).toBe('1')
    })

    it('user が null の場合、何も表示せず、取得後に表示する', async (): Promise<void> => {
      setupLoggedIn()

      const wrapper = mountComponent()
      expect(wrapper.find('.container').exists()).toBe(false)

      await flushPromises()
      expect(wrapper.find('.container').exists()).toBe(true)
    })

    it('編集画面とユーザーリストへのリンクがある', async (): Promise<void> => {
      setupLoggedIn()

      const wrapper = mountComponent()
      await flushPromises()

      const links = wrapper.findAllComponents(RouterLinkStub)
        .map((link) => link.props('to'))

      expect(links).toEqual(['/users/1/edit', '/users'])
    })
  })

  describe('Event', (): void => {
    it('UsersDestroyView の message を親へ伝播する', async (): Promise<void> => {
      setupLoggedIn()

      const wrapper = mountComponent()
      await flushPromises()

      const message = { type: 'success', text: 'test message' }
      wrapper.findComponent(UsersDestroyView).vm.$emit('message', message)

      expect(wrapper.emitted('message')).toEqual([[message]])
    })
  })

  describe('Error', (): void => {
    it('ユーザー情報の取得が 404 の場合、message を発火して NotFound に遷移する', async (): Promise<void> => {
      requireLoginMock.mockResolvedValue(true)

      fetchMock.mockResolvedValueOnce(jsonResponse({}, 404))

      // useUserComments.ts を fetch で書き直したら fetch 仕様 に変更すること
      vi.mocked(axios.get).mockResolvedValueOnce({ data: mockUserCommentsResponse })

      const wrapper = mountComponent()
      await flushPromises()

      expect(wrapper.emitted('message')).toEqual([[
        { type: 'danger', text: '指定したユーザーが見つかりませんでした。' }
      ]])
      expect(replaceMock).toHaveBeenCalledWith({ name: 'NotFound'})
      expect(wrapper.find('.container').exists()).toBe(false)
    })
  })
})
