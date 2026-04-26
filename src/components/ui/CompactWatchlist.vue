<script setup lang="ts">
import { useRouter } from 'vue-router'
import Sparkline from './Sparkline.vue'
import SignalBadge from './SignalBadge.vue'

interface Row {
  symbol: string
  name: string
  price: number
  d1: number
  d7: number
  series: number[]
  color: string
}

defineProps<{
  title?: string
  rows: Row[]
}>()

const router = useRouter()
const navigate = (symbol: string) => {
  router.push(`/asset/${symbol}`)
}

function fmtPrice(p: number) {
  return p >= 1000
    ? p.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
    : p.toFixed(2)
}
</script>

<template>
  <div class="panel p-5 animate-fade-in flex flex-col h-full">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-sm font-semibold tracking-tight uppercase text-text-secondary">{{ title || 'Watchlist' }}</h2>
    </div>

    <div class="space-y-1">
      <div
        v-for="r in rows"
        :key="r.symbol"
        @click="navigate(r.symbol)"
        class="group flex items-center justify-between py-2 px-2 -mx-2 rounded-xl transition-colors hover:bg-black/[0.04] cursor-pointer"
      >
        <div class="flex items-center gap-2">
          <div class="leading-tight">
            <div class="text-[13px] font-semibold">{{ r.symbol }}</div>
            <div class="text-[10px] text-text-secondary truncate max-w-[80px]">{{ r.name }}</div>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="text-right leading-tight">
            <div class="text-[13px] font-medium num">${{ fmtPrice(r.price) }}</div>
            <SignalBadge :value="r.d1" :show-icon="false" class="!px-0 !py-0 !bg-transparent text-[10px]" />
          </div>
          <div class="w-12 h-6 hidden sm:block">
            <Sparkline :data="r.series" :positive="r.d1 >= 0" :width="48" :height="24" :fill="false" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
