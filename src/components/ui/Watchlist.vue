<script setup lang="ts">
import Sparkline from './Sparkline.vue'
import SignalBadge from './SignalBadge.vue'

interface Row {
  symbol: string
  name: string
  price: number
  d1: number
  d7: number
  mcap: string
  vol: string
  series: number[]
  glyph: string
  color: string
}

defineProps<{
  rows: Row[]
}>()

function fmtPrice(p: number) {
  return p >= 1000
    ? p.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
    : p.toFixed(2)
}
</script>

<template>
  <div class="panel p-6 animate-fade-in">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-lg font-semibold tracking-tight">Watchlist</h2>
        <p class="mt-1 text-xs text-text-secondary">
          Tracked assets across stocks and crypto · sorted by market cap
        </p>
      </div>
      <div class="flex items-center gap-1">
        <button
          v-for="(t, i) in ['All', 'Stocks', 'Crypto']"
          :key="t"
          class="rounded-full px-3 py-1 text-xs font-medium transition-colors"
          :class="i === 0 ? 'bg-text-primary text-background' : 'text-text-secondary hover:text-text-primary'"
        >
          {{ t }}
        </button>
      </div>
    </div>

    <div class="mt-5 overflow-x-auto">
      <table class="w-full min-w-[760px] text-sm">
        <thead>
          <tr class="border-b border-black/5 text-[11px] uppercase tracking-wider text-text-secondary">
            <th class="py-3 pl-2 text-left font-medium">Asset</th>
            <th class="py-3 text-right font-medium">Price</th>
            <th class="py-3 text-right font-medium">24h %</th>
            <th class="py-3 text-right font-medium">7d %</th>
            <th class="hidden py-3 text-right font-medium md:table-cell">Market Cap</th>
            <th class="hidden py-3 text-right font-medium lg:table-cell">Volume</th>
            <th class="py-3 pr-2 text-right font-medium">7d Trend</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(r, i) in rows"
            :key="r.symbol"
            class="transition-colors hover:bg-black/[0.025]"
            :class="i % 2 === 1 ? 'bg-black/[0.015]' : ''"
          >
            <td class="py-3 pl-2">
              <div class="flex items-center gap-3">
                <div
                  class="grid h-8 w-8 place-items-center rounded-full text-[11px] font-semibold text-on-dark"
                  :style="{ backgroundColor: r.color }"
                >
                  {{ r.glyph || r.symbol[0] }}
                </div>
                <div class="leading-tight">
                  <div class="text-sm font-medium">{{ r.symbol }}</div>
                  <div class="text-[11px] text-text-secondary">{{ r.name }}</div>
                </div>
              </div>
            </td>
            <td class="py-3 text-right font-light num">${{ fmtPrice(r.price) }}</td>
            <td class="py-3 text-right">
              <SignalBadge :value="r.d1" />
            </td>
            <td class="py-3 text-right">
              <SignalBadge :value="r.d7" :show-icon="false" />
            </td>
            <td class="hidden py-3 text-right text-text-secondary num md:table-cell">
              {{ r.mcap }}
            </td>
            <td class="hidden py-3 text-right text-text-secondary num lg:table-cell">
              {{ r.vol }}
            </td>
            <td class="py-3 pr-2 text-right">
              <div class="ml-auto flex w-[100px] justify-end">
                <Sparkline :data="r.series" :positive="r.d7 >= 0" :width="100" :height="32" :fill="false" />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
