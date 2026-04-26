<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import SidebarNav from '../components/ui/SidebarNav.vue'
import AdvancedChart from '../components/ui/AdvancedChart.vue'
import SignalBadge from '../components/ui/SignalBadge.vue'
import AlertModal from '../components/ui/AlertModal.vue'
import SentimentPanel from '../components/ui/SentimentPanel.vue'
import Skeleton from '../components/ui/Skeleton.vue'
import { useMarketData } from '../composables/useMarketData'
import { ChevronLeft, Info, TrendingUp } from 'lucide-vue-next'

const route = useRoute()
const symbol = route.params.symbol as string
const { getAssetDetail } = useMarketData()

const asset = ref<any>(null)
const loading = ref(true)
const showAlertModal = ref(false)
const alertSuccess = ref(false)

onMounted(async () => {
  asset.value = await getAssetDetail(symbol)
  loading.value = false
})

const onAlertCreated = () => {
  alertSuccess.value = true
  setTimeout(() => {
    alertSuccess.value = false
  }, 3000)
}


const chartData = computed(() => {
  if (!asset.value) return []
  return asset.value.series.map((v: number, i: number) => {
    const date = new Date()
    date.setDate(date.getDate() - (asset.value.series.length - i))
    return {
      time: date.toISOString().split('T')[0],
      value: v
    }
  })
})
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <!-- Header / Back -->
        <div class="flex items-center justify-between">
          <router-link to="/" class="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
            <ChevronLeft class="h-4 w-4" />
            Back to Dashboard
          </router-link>
          <div class="flex items-center gap-2">
             <div v-if="alertSuccess" class="mr-4 animate-fade-in text-xs font-bold text-signal-green flex items-center gap-1">
               <span class="h-1.5 w-1.5 rounded-full bg-signal-green animate-pulse" />
               Alert active
             </div>
             <button 
               @click="showAlertModal = true"
               class="rounded-full bg-white/5 px-4 py-2 text-xs font-medium text-text-secondary hover:bg-white/10 transition-colors"
             >
               Set Alert
             </button>
             <button class="rounded-full bg-primary px-4 py-2 text-xs font-medium text-on-dark transition-colors hover:bg-primary/90">
               Execute Trade
             </button>
          </div>
        </div>

        <AlertModal 
          v-if="asset"
          :show="showAlertModal"
          :symbol="asset.symbol"
          :current-price="asset.price"
          @close="showAlertModal = false"
          @created="onAlertCreated"
        />

        <!-- Skeleton Loading -->
        <div v-if="loading" class="space-y-6">
          <div class="hero-panel p-8 h-[200px]">
            <div class="flex items-end justify-between">
              <div class="space-y-4">
                <div class="flex gap-3"><div class="h-8 w-24 rounded bg-white/10 animate-pulse" /><div class="h-6 w-32 rounded bg-white/5 animate-pulse" /></div>
                <div class="h-14 w-48 rounded bg-white/10 animate-pulse" />
              </div>
              <div class="grid grid-cols-2 gap-6">
                <div v-for="i in 2" :key="i" class="space-y-2 text-right"><div class="h-3 w-16 rounded bg-white/5 animate-pulse ml-auto" /><div class="h-6 w-20 rounded bg-white/10 animate-pulse ml-auto" /></div>
              </div>
            </div>
          </div>
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-4">
            <div class="lg:col-span-3"><div class="panel p-6"><Skeleton variant="chart" height="400px" /></div></div>
            <div class="lg:col-span-1 space-y-6">
              <div class="panel p-6 space-y-4"><Skeleton variant="text" width="100px" /><div v-for="i in 6" :key="i" class="flex justify-between"><Skeleton variant="text" width="70px" /><Skeleton variant="text" width="50px" /></div></div>
            </div>
          </div>
        </div>

        <template v-else-if="asset">
          <!-- Asset Hero Section -->
          <section class="hero-panel px-8 py-8">
            <div class="flex items-end justify-between">
              <div>
                <div class="flex items-center gap-3">
                  <h1 class="text-3xl font-bold tracking-tight text-on-dark">{{ asset.symbol }}</h1>
                  <span class="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-on-dark/60">
                    {{ asset.name }}
                  </span>
                </div>
                <div class="mt-4 flex items-baseline gap-4">
                  <span class="text-6xl font-light text-on-dark num tracking-tight">
                    ${{ asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
                  </span>
                  <SignalBadge :value="asset.change" class="!bg-white/15 !text-on-dark text-lg py-1 px-3" :show-icon="true" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-x-12 gap-y-4 text-right">
                <div>
                  <div class="text-[10px] uppercase tracking-widest text-on-dark/40">Market Cap</div>
                  <div class="mt-1 text-lg font-medium text-on-dark num">{{ asset.marketCap }}</div>
                </div>
                <div>
                  <div class="text-[10px] uppercase tracking-widest text-on-dark/40">Volume (24H)</div>
                  <div class="mt-1 text-lg font-medium text-on-dark num">{{ asset.volume }}</div>
                </div>
              </div>
            </div>
          </section>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-4">
            <!-- Main Chart Area -->
            <div class="lg:col-span-3 space-y-6">
              <div class="panel p-6">
                <div class="mb-6 flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <TrendingUp class="h-4 w-4 text-text-secondary" />
                    <h2 class="text-sm font-semibold uppercase tracking-wider text-text-secondary">Performance Analysis</h2>
                  </div>
                  <div class="flex gap-1">
                    <button v-for="tf in ['1D', '1W', '1M', '3M', '1Y', 'ALL']" :key="tf" 
                      class="rounded-md px-3 py-1 text-[11px] font-bold transition-colors"
                      :class="tf === '1M' ? 'bg-primary text-on-dark' : 'text-text-secondary hover:bg-black/5 hover:text-text-primary'"
                    >
                      {{ tf }}
                    </button>
                  </div>
                </div>
                <AdvancedChart :data="chartData" :color="asset.color" />
              </div>

              <!-- AI Sentiment Panel -->
              <SentimentPanel :symbol="asset.symbol" :price="asset.price" :change="asset.change" />
            </div>

            <!-- Sidebar Stats -->
            <div class="lg:col-span-1 space-y-6">
              <div class="panel p-6">
                <div class="mb-6 flex items-center gap-2">
                  <Info class="h-4 w-4 text-text-secondary" />
                  <h2 class="text-sm font-semibold uppercase tracking-wider text-text-secondary">Fundamentals</h2>
                </div>
                <div class="space-y-4">
                  <div v-for="stat in [
                    { label: 'P/E Ratio', value: '28.4x' },
                    { label: 'Dividend Yield', value: '1.2%' },
                    { label: 'Beta', value: '1.15' },
                    { label: '52W High', value: '$198.42' },
                    { label: '52W Low', value: '$124.50' },
                    { label: 'Avg Volume', value: '54.2M' },
                  ]" :key="stat.label" class="flex items-center justify-between border-b border-black/5 pb-2 last:border-0">
                    <span class="text-xs text-text-secondary">{{ stat.label }}</span>
                    <span class="text-xs font-semibold num">{{ stat.value }}</span>
                  </div>
                </div>
              </div>

              <div class="panel p-6 bg-primary text-on-dark">
                <h2 class="text-sm font-semibold uppercase tracking-wider opacity-60">Analyst Rating</h2>
                <div class="mt-4 flex items-center justify-between">
                  <div class="text-4xl font-light">Strong Buy</div>
                  <div class="text-xs font-bold bg-white/20 px-2 py-1 rounded">94%</div>
                </div>
                <p class="mt-4 text-xs opacity-70 leading-relaxed">
                  Consensus suggests 15.4% upside potential over the next 12 months based on 42 analyst reports.
                </p>
              </div>
            </div>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>
