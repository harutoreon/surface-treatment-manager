<script setup lang="ts">
import { onMounted } from 'vue'
import experimentIcon from '@/assets/icons/experiment.svg'
import categoryIcon from '@/assets/icons/category.svg'
import factoryIcon from '@/assets/icons/factory.svg'
import listIcon from '@/assets/icons/list.svg'
import libraryAddIcon from '@/assets/icons/library_add.svg'
import categoryAddIcon from '@/assets/icons/category_add.svg'
import makerAddIcon from '@/assets/icons/maker_add.svg'
import userAddIcon from '@/assets/icons/user_add.svg'
import settingsIcon from '@/assets/icons/settings.svg'
import department from '@/assets/icons/department.svg'
import commentIcon from '@/assets/icons/comment.svg'
import filmThickness from '@/assets/icons/film_thickness.svg'
import historyIcon from '@/assets/icons/history.svg'
import CardComponent from '@/components/static_pages/CardComponent.vue'
import { useHome } from '@/composables/static_pages/useHome'
import { useAuthGuard } from '@/composables/auth/useAuthGuard'
import type { MessageEmit } from '@/env'

const emit = defineEmits<MessageEmit>()
const { isAdmin, containerSize, handleLogin } = useHome()
const { requireLogin } = useAuthGuard(emit)

type UserCard = {
  id: string
  alt: string
  icon: string
  cardTitle: string
  cardText: string
  toAttribute: string
  linkText: string
}

const generalUserCard: UserCard[] = [
  {
    id: 'search-name',
    alt: 'experiment icon',
    icon: experimentIcon,
    cardTitle: '処理名で検索',
    cardText: '処理名を入力して表面処理を検索します。',
    toAttribute: '/static_pages/name',
    linkText: '検索ページへ'
  },
  {
    id: 'search-category',
    alt: 'category icon',
    icon: categoryIcon,
    cardTitle: 'カテゴリーで検索',
    cardText: 'カテゴリーを選択して表面処理を検索します。',
    toAttribute: '/static_pages/category',
    linkText: '検索ページへ'
  },
  {
    id: 'search-maker',
    alt: 'factory icon',
    icon: factoryIcon,
    cardTitle: 'メーカー名で検索',
    cardText: 'メーカー名を入力して表面処理を検索します。',
    toAttribute:'/static_pages/maker',
    linkText: '検索ページへ'
  },
  {
    id: 'search-list',
    alt: 'list icon',
    icon: listIcon,
    cardTitle: '処理一覧から検索',
    cardText: '表面処理一覧から目的の処理を検索します。',
    toAttribute: '/list_search_results',
    linkText: '検索ページへ'
  },
  {
    id: 'search-film-thickness',
    alt: 'film-thickness icon',
    icon: filmThickness,
    cardTitle: '変寸量で検索',
    cardText: '変寸量を指定して目的の処理を検索します。',
    toAttribute: '/static_pages/film_thickness',
    linkText: '検索ページへ'
  },
  {
    id: 'history',
    alt: 'history icon',
    icon: historyIcon,
    cardTitle: '表面処理情報の閲覧履歴',
    cardText: '直近 10 件までの閲覧履歴を表示します。',
    toAttribute: '/sample_view_histories',
    linkText: '閲覧ページへ',
  }
]

const adminUserCard: UserCard[] = [
  {
    id: 'manage-samples',
    alt: 'library add icon',
    icon: libraryAddIcon,
    cardTitle: '表面処理の管理',
    cardText: '表面処理に関する情報を一括管理します。',
    toAttribute: '/samples',
    linkText: '管理ページへ'
  },
  {
    id: 'manage-categories',
    alt: 'category add icon',
    icon: categoryAddIcon,
    cardTitle: 'カテゴリーの管理',
    cardText: 'カテゴリーに関する情報を一括管理します。',
    toAttribute: '/categories',
    linkText: '管理ページへ'
  },
  {
    id: 'manage-makers',
    alt: 'maker add icon',
    icon: makerAddIcon,
    cardTitle: 'メーカーの管理',
    cardText: 'メーカーに関する情報を一括管理します。',
    toAttribute: '/makers',
    linkText: '管理ページへ'
  },
  {
    id: 'manage-users',
    alt: 'user add icon',
    icon: userAddIcon,
    cardTitle: 'ユーザーの管理',
    cardText: 'ユーザーに関する情報を一括管理します。',
    toAttribute: '/users',
    linkText: '管理ページへ'
  },
  {
    id: 'manage-departments',
    alt: 'department add icon',
    icon: department,
    cardTitle: '部署の管理',
    cardText: '部署に関する情報を一括管理します。',
    toAttribute: '/departments',
    linkText: '管理ページへ'
  },
  {
    id: 'manage-comments',
    alt: 'comment icon',
    icon: commentIcon,
    cardTitle: 'コメントの管理',
    cardText: 'コメントに関する情報を一括管理します。',
    toAttribute: '/comments',
    linkText: '管理ページへ'
  },
]

onMounted(async () => {
  const loggedIn = await requireLogin()

  if (loggedIn) {
    await handleLogin()
  }
})
</script>

<template>
  <div :class="containerSize">
    <h3 class="text-center m-5">
      メインメニュー
    </h3>

    <div class="row row-cols-3 gx-5 gy-4 mb-4">
      <div
        v-for="card in (isAdmin ? adminUserCard : generalUserCard)"
        :key="card.id"
        class="col"
      >
        <CardComponent v-bind="card" class="h-100" />
      </div>
    </div>
    <div class="row gx-0 mb-4">
      <div class="col">
        <CardComponent
          id="manage-settings"
          alt="settings icon"
          :icon="settingsIcon"
          card-title="アプリケーションの管理"
          card-text="アプリケーションの設定やログアウトを行います。"
          to-attribute="/settings"
          link-text="管理ページへ"
        />
      </div>
    </div>
  </div>
</template>
