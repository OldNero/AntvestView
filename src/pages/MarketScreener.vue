<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import SidebarNav from '../components/ui/SidebarNav.vue'
import Skeleton from '../components/ui/Skeleton.vue'
import SignalBadge from '../components/ui/SignalBadge.vue'
import { useMarketData } from '../composables/useMarketData'
import { calculateVolatility } from '../services/quant'
import { useRouter } from 'vue-router'
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Flame, 
  BarChart3, 
  ShieldAlert, 
  Zap,
  LayoutGrid,
  Search
} from 'lucide-vue-next'

const router = useRouter()
const { equityWatchlist, cryptoWatchlist, loading } = useMarketData()
const activeTab = ref<'all' | 'gainers' | 'losers' | 'volatile' | 'alpha'>('all')
const searchQuery = ref('')
const viewType = ref<'list' | 'heatmap'>('list')

const assetAnalysis = computed(() => {
  return [
    ...equityWatchlist.value.map((a: any) => ({ ...a, type: 'Equity' })),
    ...cryptoWatchlist.value.map((a: any) => ({ ...a, type: 'Crypto' }))
  ].map(asset => {
    // Inject Quantitative Intelligence
    const volatility = calculateVolatility(asset.history || [])
    
    // Simple Signal Engine
    let signal = 'Neutral'
    let signalColor = 'text-text-secondary'
    
    if (asset.d1 > 2 && volatility > 15) {
      signal = 'Breakout'
      signalColor = 'text-signal-green'
    } else if (asset.d1 < -4) {
      signal = 'Oversold'
      signalColor = 'text-signal-amber'
    } else if (volatility > 30) {
      signal = 'Extreme'
      signalColor = 'text-signal-red'
    }

    return {
      ...asset,
      volatility,
      signal,
      signalColor,
      riskRating: volatility > 25 ? 'High' : (volatility > 12 ? 'Med' : 'Low')
    }
  })
})

const filteredAssets = computed(() => {
  let assets = assetAnalysis.value.filter(a => 
    a.symbol.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    a.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  )

  switch (activeTab.value) {
    case 'gainers':
      return assets.filter(a => a.d1 > 0).sort((a, b) => b.d1 - a.d1)
    case 'losers':
      return assets.filter(a => a.d1 < 0).sort((a, b) => a.d1 - b.d1)
    case 'volatile':
      return assets.sort((a, b) => b.volatility - a.volatility)
    case 'alpha':
      return assets.filter(a => a.signal === 'Breakout').sort((a, b) => b.d1 - a.d1)
    default:
      return assets.sort((a, b) => b.marketCapValue - a.marketCapValue || 0)
  }
})

const stats = computed(() => {
  const assets = assetAnalysis.value
  return {
    topGainer: [...assets].sort((a, b) => b.d1 - a.d1)[0],
    topLoser: [...assets].sort((a, b) => a.d1 - b.d1)[0],
    mostVolatile: [...assets].sort((a, b) => b.volatility - a.volatility)[0],
    alphaCandidates: assets.filter(a => a.signal === 'Breakout').length
  }
})

const tabs = [
  { key: 'all', label: 'Market Cap', icon: BarChart3 },
  { key: 'gainers', label: 'Top Gainers', icon: TrendingUp },
  { key: 'losers', label: 'Top Losers', icon: TrendingDown },
  { key: 'volatile', label: 'Risk Leaders', icon: ShieldAlert },
  { key: 'alpha', label: 'Alpha Signals', icon: Zap },
]
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <header class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold tracking-tight">Market Intelligence Screener</h1>
            <p class="mt-1 text-sm text-text-secondary">Quant-filtered global assets with volatility-adjusted risk scores.</p>
          </div>
          <div class="flex items-center gap-3">
             <div class="relative">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-secondary" />
                <input 
                  v-model="searchQuery"
                  type="text" 
                  placeholder="Search symbol..."
                  class="bg-black/5 rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary/20 w-48 transition-all focus:w-64"
                />
             </div>
             <div class="flex items-center bg-black/5 p-1 rounded-xl">
               <button @click="viewType = 'list'" :class="viewType === 'list' ? 'bg-white shadow-sm text-primary' : 'text-text-secondary'" class="p-1.5 rounded-lg transition-all">
                 <BarChart3 class="h-4 w-4" />
               </button>
               <button @click="viewType = 'heatmap'" :class="viewType === 'heatmap' ? 'bg-white shadow-sm text-primary' : 'text-text-secondary'" class="p-1.5 rounded-lg transition-all">
                 <LayoutGrid class="h-4 w-4" />
               </button>
             </div>
          </div>
        </header>

        <!-- Skeleton Loading -->
        <template v-if="loading">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div v-for="i in 4" :key="i" class="panel p-6 space-y-3">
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
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div v-if="stats.topGainer" class="panel p-5 border-l-4 border-signal-green group cursor-pointer hover:shadow-panel-hover transition-all" @click="router.push(`/asset/${stats.topGainer.symbol}`)">
              <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1 flex items-center gap-2">
                <Flame class="h-3 w-3 text-signal-green" />
                Top Gainer
              </div>
              <div class="text-xl font-bold">{{ stats.topGainer.symbol }}</div>
              <div class="flex items-center gap-2 mt-1">
                <SignalBadge :value="stats.topGainer.d1" />
              </div>
            </div>
            <div v-if="stats.topLoser" class="panel p-5 border-l-4 border-signal-red group cursor-pointer hover:shadow-panel-hover transition-all" @click="router.push(`/asset/${stats.topLoser.symbol}`)">
              <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1 flex items-center gap-2">
                <TrendingDown class="h-3 w-3 text-signal-red" />
                Top Loser
              </div>
              <div class="text-xl font-bold">{{ stats.topLoser.symbol }}</div>
              <div class="flex items-center gap-2 mt-1">
                <SignalBadge :value="stats.topLoser.d1" />
              </div>
            </div>
            <div v-if="stats.mostVolatile" class="panel p-5 border-l-4 border-signal-amber group cursor-pointer hover:shadow-panel-hover transition-all" @click="router.push(`/asset/${stats.mostVolatile.symbol}`)">
              <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1 flex items-center gap-2">
                <ShieldAlert class="h-3 w-3 text-signal-amber" />
                Risk Leader
              </div>
              <div class="text-xl font-bold">{{ stats.mostVolatile.symbol }}</div>
              <div class="mt-1 text-[10px] font-bold text-signal-red uppercase">{{ stats.mostVolatile.volatility.toFixed(1) }}% VOL</div>
            </div>
            <div class="panel p-5 border-l-4 border-primary group bg-primary/[0.02]">
              <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1 flex items-center gap-2">
                <Zap class="h-3 w-3 text-primary" />
                Alpha Signals
              </div>
              <div class="text-xl font-bold">{{ stats.alphaCandidates }}</div>
              <div class="mt-1 text-[10px] font-bold text-primary uppercase">Candidates Detected</div>
            </div>
          </div>

          <!-- Filter Tabs -->
          <div class="flex items-center gap-2">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              @click="activeTab = tab.key as any"
              class="flex items-center gap-2 rounded-xl px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-all"
              :class="activeTab === tab.key ? 'bg-primary text-on-dark shadow-lg shadow-primary/20' : 'bg-black/5 text-text-secondary hover:bg-black/10'"
            >
              <component :is="tab.icon" class="h-3.5 w-3.5" />
              {{ tab.label }}
            </button>
          </div>

          <!-- List View -->
          <div v-if="viewType === 'list'" class="panel overflow-hidden border-black/5">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="text-[10px] uppercase tracking-widest text-text-secondary border-b border-black/5 bg-black/[0.01]">
                    <th class="px-6 py-4 font-bold">Asset</th>
                    <th class="px-6 py-4 font-bold">Type</th>
                    <th class="px-6 py-4 font-bold text-right">Price</th>
                    <th class="px-6 py-4 font-bold text-right">24h Chg</th>
                    <th class="px-6 py-4 font-bold text-center">Volatility</th>
                    <th class="px-6 py-4 font-bold text-center">Signal</th>
                    <th class="px-6 py-4 font-bold text-right">Market Cap</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-black/5">
                  <tr
                    v-for="asset in filteredAssets"
                    :key="asset.symbol"
                    @click="router.push(`/asset/${asset.symbol}`)"
                    class="cursor-pointer hover:bg-black/[0.01] transition-colors group"
                  >
                    <td class="px-6 py-4">
                      <div class="font-bold text-text-primary">{{ asset.symbol }}</div>
                      <div class="text-[10px] text-text-secondary truncate max-w-[120px]">{{ asset.name }}</div>
                    </td>
                    <td class="px-6 py-4">
                      <span class="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-black/5">{{ asset.type }}</span>
                    </td>
                    <td class="px-6 py-4 text-right num font-bold text-sm">${{ asset.price?.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}</td>
                    <td class="px-6 py-4 text-right">
                      <SignalBadge :value="asset.d1" />
                    </td>
                    <td class="px-6 py-4 text-center">
                      <div class="flex flex-col items-center">
                        <span class="text-[10px] font-bold num" :class="asset.volatility > 25 ? 'text-signal-red' : 'text-text-primary'">{{ asset.volatility.toFixed(1) }}%</span>
                        <div class="w-12 h-1 bg-black/5 rounded-full mt-1 overflow-hidden">
                           <div class="h-full" :class="asset.volatility > 25 ? 'bg-signal-red' : 'bg-primary'" :style="{ width: `${Math.min(asset.volatility * 2, 100)}%` }" />
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-center">
                       <span class="text-[10px] font-bold uppercase tracking-widest" :class="asset.signalColor">{{ asset.signal }}</span>
                    </td>
                    <td class="px-6 py-4 text-right text-[10px] text-text-secondary num font-bold">{{ asset.marketCap }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Heatmap View -->
          <div v-else class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
             <div 
               v-for="asset in filteredAssets" 
               :key="asset.symbol"
               @click="router.push(`/asset/${asset.symbol}`)"
               class="aspect-square panel p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:scale-[1.02] transition-all group"
               :style="{ backgroundColor: asset.d1 > 0 ? `rgba(34, 197, 94, ${Math.min(asset.d1 / 10, 0.4)})` : `rgba(239, 68, 68, ${Math.min(Math.abs(asset.d1) / 10, 0.4)})` }"
             >
                <div class="text-xl font-bold tracking-tighter">{{ asset.symbol }}</div>
                <div class="text-[10px] font-bold num mt-1">{{ asset.d1 > 0 ? '+' : '' }}{{ asset.d1.toFixed(2) }}%</div>
                <div class="mt-2 text-[8px] uppercase tracking-widest text-text-secondary font-bold opacity-60">Vol: {{ asset.volatility.toFixed(0) }}%</div>
             </div>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>
