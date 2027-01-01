import UsersIndexView from '@/components/users/UsersIndexView.vue'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { enableAutoUnmount, flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import type { UsersResponse } from '@/composables/users/useUsersIndex'
import { reactive } from 'vue'

enableAutoUnmount(afterEach)

const routeMock = reactive({ path: '/users', query: { page: '1' } })

const { replaceMock, requireLoginMock } = vi.hoisted(() => {
  return {
    replaceMock: vi.fn(),
    requireLoginMock: vi.fn(),
  }
})

vi.mock('vue-router', () => {
  return {
    useRoute: () => routeMock,
    useRouter: () => {
      return {
        replace: replaceMock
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

describe('UsersIndexView', (): void => {
  const fetchMock = vi.fn<typeof fetch>()

  const mockResponse: UsersResponse = {
    users: [
      { id: 1, name: '佐藤 海翔', department: '品質管理部', admin: false }
    ],
    current_page: 1,
    total_pages: 1
  }

  const mountComponent = () => mount(UsersIndexView, {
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
    fetchMock.mockResolvedValueOnce(jsonResponse(mockResponse))
  }

  beforeEach((): void => {
    vi.resetAllMocks()
    routeMock.query = { page: '1' }
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach((): void => {
    vi.unstubAllGlobals()
  })

  describe('Mount', (): void => {
    it('ログイン済みの場合、ユーザーリストを取得する', async (): Promise<void> => {
      setupLoggedIn()

      mountComponent()
      await flushPromises()

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/users?page=1'),
        { headers: { Accept: 'application/json' } }
      )
    })

    it('未ログインの場合、ユーザーリストは取得されない', async (): Promise<void> => {
      requireLoginMock.mockResolvedValueOnce(false)

      mountComponent()
      await flushPromises()

      expect(requireLoginMock).toHaveBeenCalledOnce()
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('URL で指定したページを取得する', async (): Promise<void> => {
      routeMock.query = { page: '2' }

      setupLoggedIn()

      mountComponent()
      await flushPromises()

      expect(fetchMock).toHaveBeenCalledOnce()
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/users?page=2'),
        expect.any(Object)
      )
    })
  })

  describe('Rendering', (): void => {
    it('ページの見出しを表示する', async (): Promise<void> => {
      setupLoggedIn()

      const wrapper = mountComponent()
      await flushPromises()

      expect(wrapper.find('h3').text()).toBe('ユーザーリスト')
    })

    it('ユーザーリストを表示する', async (): Promise<void> => {
      setupLoggedIn()

      const wrapper = mountComponent()
      await flushPromises()

      expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/users/1')
      expect(wrapper.text()).toContain('佐藤 海翔')
      expect(wrapper.text()).toContain('品質管理部')
    })

    it('ページネーションを表示する', async (): Promise<void> => {
      setupLoggedIn()

      const wrapper = mountComponent()
      await flushPromises()

      const pagination = wrapper.find('.pagination')
      expect(pagination.exists()).toBe(true)

      const active = pagination.find('.active')
      expect(active.text()).toBe('1')

      const pagers = pagination.findAll('.disabled')
        .map((pager) => pager.text())

      expect(pagers).toEqual(['前ページ', '次ページ'])
    })

    it('複数ページの場合、前後のページへのリンクを表示する。', async (): Promise<void> => {
      requireLoginMock.mockResolvedValueOnce(true)

      fetchMock.mockResolvedValueOnce(
        jsonResponse({ ...mockResponse, current_page: 2, total_pages: 3})
      )

      const wrapper = mountComponent()
      await flushPromises()

      const links = wrapper.find('.pagination').findAllComponents(RouterLinkStub)

      const toOf = (label: string) =>
        links.find((link) => link.text() === label)?.props('to')

      expect(toOf('前ページ')).toMatchObject({ query: { page: 1 } })
      expect(toOf('次ページ')).toMatchObject({ query: { page: 3 } })
    })

    it('ユーザー情報の登録とメインメニューへのリンクを表示する', async (): Promise<void> => {
      setupLoggedIn()

      const wrapper = mountComponent()
      await flushPromises()

      const links = wrapper.find('.nav').findAllComponents(RouterLinkStub)
        .map((link) => link.props('to'))

      expect(links).toEqual(['/users/new', '/home'])
    })
  })

  describe('Error', (): void => {
    it('ユーザーリストの取得が 404 の場合、メッセージを通知して NotFound に遷移する', async (): Promise<void> => {
      requireLoginMock.mockResolvedValue(true)

      fetchMock.mockResolvedValueOnce(jsonResponse({}, 404))

      const wrapper = mountComponent()
      await flushPromises()

      expect(wrapper.emitted('message')).toEqual([[
        { type: 'danger', text: 'ユーザーリストの取得に失敗しました。' }
      ]])
      expect(replaceMock).toHaveBeenCalledWith({ name: 'NotFound' })
    })
  })

  describe('Watch', (): void => {
    it('クエリの page が変わると、そのページを取得する', async (): Promise<void> => {
      setupLoggedIn()

      mountComponent()
      await flushPromises()

      fetchMock.mockResolvedValueOnce(
        jsonResponse({ ...mockResponse, current_page: 2, total_pages: 2 })
      )

      routeMock.query = { page: '2' }
      await flushPromises()

      expect(fetchMock).toHaveBeenCalledTimes(2)
      expect(fetchMock).toHaveBeenLastCalledWith(
        expect.stringContaining('/users?page=2'),
        expect.any(Object)
      )
    })
  })
})
