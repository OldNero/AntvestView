<script setup lang="ts">
import { ref, computed } from 'vue'

import SidebarNav from '../components/ui/SidebarNav.vue'
import Skeleton from '../components/ui/Skeleton.vue'
import SignalBadge from '../components/ui/SignalBadge.vue'
import { useMarketData } from '../composables/useMarketData'
import { useRouter } from 'vue-router'
import { TrendingUp, TrendingDown, Activity, Flame, BarChart3 } from 'lucide-vue-next'

const router = useRouter()
const { equityWatchlist, cryptoWatchlist, loading } = useMarketData()
const activeTab = ref<'all' | 'gainers' | 'losers' | 'volatile'>('all')

const allAssets = computed(() => {
  return [
    ...equityWatchlist.value.map((a: any) => ({ ...a, type: 'Equity' })),
    ...cryptoWatchlist.value.map((a: any) => ({ ...a, type: 'Crypto' }))
  ]
})

const filteredAssets = computed(() => {
  const assets = [...allAssets.value]
  switch (activeTab.value) {
    case 'gainers':
      return assets.filter(a => a.d1 > 0).sort((a, b) => b.d1 - a.d1)
    case 'losers':
      return assets.filter(a => a.d1 < 0).sort((a, b) => a.d1 - b.d1)
    case 'volatile':
      return assets.sort((a, b) => Math.abs(b.d1) - Math.abs(a.d1))
    default:
      return assets.sort((a, b) => b.d1 - a.d1)
  }
})

const topGainer = computed(() => filteredAssets.value[0])
const topLoser = computed(() => [...allAssets.value].sort((a, b) => a.d1 - b.d1)[0])
const mostVolatile = computed(() => [...allAssets.value].sort((a, b) => Math.abs(b.d1) - Math.abs(a.d1))[0])

const tabs = [
  { key: 'all', label: 'All Assets', icon: BarChart3 },
  { key: 'gainers', label: 'Gainers', icon: TrendingUp },
  { key: 'losers', label: 'Losers', icon: TrendingDown },
  { key: 'volatile', label: 'High Volatility', icon: Activity },
]
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <header>
          <h1 class="text-3xl font-bold tracking-tight">Market Screener</h1>
          <p class="mt-1 text-sm text-text-secondary">Discover leaders, laggards, and volatility spikes across global markets.</p>
        </header>

        <!-- Skeleton Loading -->
        <template v-if="loading">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div v-for="i in 3" :key="i" class="panel p-6 space-y-3">
              <Skeleton variant="text" width="80px" />
              <Skeleton variant="title" width="60px" height="32px" />
              <Skeleton variant="text" width="120px" />
            </div>
          </div>
          <div class="panel p-6 space-y-4">
            <div v-for="i in 8" :key="i" class="flex items-center justify-between py-3 border-b border-black/5">
              <div class="flex items-center gap-4">
                <Skeleton variant="text" width="50px" />
                <Skeleton variant="text" width="100px" />
              </div>
              <div class="flex gap-6">
                <Skeleton variant="text" width="70px" />
                <Skeleton variant="badge" />
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <!-- Flash Cards -->
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div v-if="topGainer" class="panel p-6 border-l-4 border-signal-green group cursor-pointer hover:shadow-panel-hover transition-all" @click="router.push(`/asset/${topGainer.symbol}`)">
              <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1 flex items-center gap-2">
                <Flame class="h-3 w-3 text-signal-green" />
                Top Gainer
              </div>
              <div class="text-2xl font-bold">{{ topGainer.symbol }}</div>
              <div class="flex items-center gap-2 mt-1">
                <SignalBadge :value="topGainer.d1" />
                <span class="text-xs text-text-secondary">{{ topGainer.name }}</span>
              </div>
            </div>
            <div v-if="topLoser" class="panel p-6 border-l-4 border-signal-red group cursor-pointer hover:shadow-panel-hover transition-all" @click="router.push(`/asset/${topLoser.symbol}`)">
              <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1 flex items-center gap-2">
                <TrendingDown class="h-3 w-3 text-signal-red" />
                Top Loser
              </div>
              <div class="text-2xl font-bold">{{ topLoser.symbol }}</div>
              <div class="flex items-center gap-2 mt-1">
                <SignalBadge :value="topLoser.d1" />
                <span class="text-xs text-text-secondary">{{ topLoser.name }}</span>
              </div>
            </div>
            <div v-if="mostVolatile" class="panel p-6 border-l-4 border-signal-amber group cursor-pointer hover:shadow-panel-hover transition-all" @click="router.push(`/asset/${mostVolatile.symbol}`)">
              <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1 flex items-center gap-2">
                <Activity class="h-3 w-3 text-signal-amber" />
                Most Volatile
              </div>
              <div class="text-2xl font-bold">{{ mostVolatile.symbol }}</div>
              <div class="flex items-center gap-2 mt-1">
                <span class="text-xs font-bold num" :class="mostVolatile.d1 >= 0 ? 'text-signal-green' : 'text-signal-red'">
                  {{ Math.abs(mostVolatile.d1).toFixed(2) }}% swing
                </span>
                <span class="text-xs text-text-secondary">{{ mostVolatile.name }}</span>
              </div>
            </div>
          </div>

          <!-- Filter Tabs -->
          <div class="flex items-center gap-2">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              @click="activeTab = tab.key as any"
              class="flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all"
              :class="activeTab === tab.key ? 'bg-primary text-on-dark' : 'bg-black/5 text-text-secondary hover:bg-black/10'"
            >
              <component :is="tab.icon" class="h-3.5 w-3.5" />
              {{ tab.label }}
            </button>
          </div>

          <!-- Data Table -->
          <div class="panel overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="text-[10px] uppercase tracking-widest text-text-secondary border-b border-black/5">
                    <th class="px-6 py-4 font-medium">#</th>
                    <th class="px-6 py-4 font-medium">Asset</th>
                    <th class="px-6 py-4 font-medium">Type</th>
                    <th class="px-6 py-4 font-medium text-right">Price</th>
                    <th class="px-6 py-4 font-medium text-right">24h Change</th>
                    <th class="px-6 py-4 font-medium text-right">7d Change</th>
                    <th class="px-6 py-4 font-medium text-right">Market Cap</th>
                    <th class="px-6 py-4 font-medium text-right">Volume</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-black/5">
                  <tr
                    v-for="(asset, i) in filteredAssets"
                    :key="asset.symbol"
                    @click="router.push(`/asset/${asset.symbol}`)"
                    class="cursor-pointer hover:bg-black/[0.01] transition-colors group"
                  >
                    <td class="px-6 py-4 text-xs text-text-secondary num">{{ i + 1 }}</td>
                    <td class="px-6 py-4">
                      <div class="font-bold">{{ asset.symbol }}</div>
                      <div class="text-xs text-text-secondary">{{ asset.name }}</div>
                    </td>
                    <td class="px-6 py-4">
                      <span
                        class="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded"
                        :class="asset.type === 'Crypto' ? 'bg-signal-amber/10 text-signal-amber' : 'bg-primary/10 text-primary'"
                      >{{ asset.type }}</span>
                    </td>
                    <td class="px-6 py-4 text-right num font-semibold">${{ asset.price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</td>
                    <td class="px-6 py-4 text-right">
                      <SignalBadge :value="asset.d1" />
                    </td>
                    <td class="px-6 py-4 text-right">
                      <span class="text-xs num font-medium" :class="(asset.d7 || 0) >= 0 ? 'text-signal-green' : 'text-signal-red'">
                        {{ (asset.d7 || 0) >= 0 ? '+' : '' }}{{ (asset.d7 || 0).toFixed(2) }}%
                      </span>
                    </td>
                    <td class="px-6 py-4 text-right text-xs text-text-secondary num">{{ asset.marketCap }}</td>
                    <td class="px-6 py-4 text-right text-xs text-text-secondary num">{{ asset.volume }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>
