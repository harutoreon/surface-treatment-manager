<script setup lang="ts">
import { onMounted } from 'vue'
import type { MessageEmit } from '@/env'
import { useSampleViewHistoryIndex } from '@/composables/sample_view_history/useSampleViewHistoriesIndex.ts'

const emit = defineEmits<MessageEmit>()
const { histories, formatDate, fetchSampleViewHistories } = useSampleViewHistoryIndex(emit)

onMounted(async (): Promise<void> => {
  await fetchSampleViewHistories()
})
</script>

<template>
  <div class="container text-center w-50">
    <h3 class="m-5">
      表面処理閲覧履歴
    </h3>

    <div class="list-group list-group-flush mb-2">
      <div class="list-group-item list-group-item-action">
        <div class="d-flex w-100 justify-content-between">
          <span class="mb-1">サンプル ID / 閲覧件数</span>
          <span class="mb-1">最終の閲覧日</span>
        </div>
      </div>

      <RouterLink
        v-for="history in histories"
        :key="history.id"
        class="list-group-item list-group-item-action"
        :to="`/samples/${history.sample_id}`"
      >
        <div class="d-flex w-100 justify-content-between">
          <div :id="`history-sample-name-${history.id}`" class="mb-1">
            {{ history.sample.name }}
          </div>
          <div :id="`history-last-viewed-at-${history.id}`">
            {{ formatDate(history.last_viewed_at) }}
          </div>
        </div>
        <div class="d-flex w-100 justify-content-between">
          <div :id="`history-view-count-${history.id}`" class="mb-1">
            {{ history.view_count }} 回
          </div>
        </div>
      </RouterLink>
    </div>

    <ul class="nav justify-content-evenly">
      <li class="nav-item">
        <RouterLink to="/home">
          メインメニューへ
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
