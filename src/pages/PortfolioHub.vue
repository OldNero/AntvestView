<script setup lang="ts">
import { ref, computed } from 'vue'
import SidebarNav from '../components/ui/SidebarNav.vue'
import AdvancedChart from '../components/ui/AdvancedChart.vue'
import { usePortfolio } from '../composables/usePortfolio'
import { useMarketData } from '../composables/useMarketData'
import { PieChart, ShieldCheck, Activity, Layers, ArrowUpRight, ArrowDownRight, Upload, History } from 'lucide-vue-next'



const { holdings, trades, totalValue, dailyPnL, dailyPnLPercent, riskMetrics, allocation, importTrades, addTrade } = usePortfolio()
const { spyData } = useMarketData()

const fileInput = ref<HTMLInputElement | null>(null)
const showTradeModal = ref(false)

const tradeForm = ref({
  symbol: '',
  side: 'Buy' as 'Buy' | 'Sell',
  qty: 0,
  price: 0,
  commission: 0
})

const handleFileImport = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (res) => {
    const text = res.target?.result as string
    importTrades(text)
  }
  reader.readAsText(file)
}

const submitTrade = () => {
  if (!tradeForm.value.symbol || tradeForm.value.qty <= 0) return
  
  addTrade({
    symbol: tradeForm.value.symbol.toUpperCase(),
    side: tradeForm.value.side,
    qty: tradeForm.value.qty,
    price: tradeForm.value.price,
    commission: tradeForm.value.commission,
    time: new Date().toISOString().split('T')[0]
  })
  
  showTradeModal.value = false
  tradeForm.value = { symbol: '', side: 'Buy', qty: 0, price: 0, commission: 0 }
}

const chartData = computed(() => {
  return spyData.value.map((v: number, i: number) => {
    const date = new Date()
    date.setDate(date.getDate() - (spyData.value.length - i))
    return {
      time: date.toISOString().split('T')[0],
      value: v
    }
  })
})

const getHeatmapColor = (_weight: number) => {
  // Mock performance for heatmap colors
  const perf = Math.random() * 10 - 4
  if (perf > 2) return 'bg-signal-green/20 border-signal-green/30'
  if (perf > 0) return 'bg-signal-green/5 border-signal-green/20'
  if (perf < -2) return 'bg-signal-red/20 border-signal-red/30'
  return 'bg-signal-red/5 border-signal-red/20'
}
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <!-- Header / Summary -->
        <header class="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 class="text-3xl font-bold tracking-tight">Portfolio Intelligence</h1>
            <p class="mt-1 text-sm text-text-secondary">Advanced performance analytics and risk management.</p>
          </div>
          <div class="flex items-center gap-4">
            <input 
              type="file" 
              ref="fileInput" 
              class="hidden" 
              accept=".csv" 
              @change="handleFileImport" 
            />
            <button 
              @click="showTradeModal = true"
              class="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-dark hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
            >
              <Activity class="h-3.5 w-3.5" />
              Add Trade
            </button>
            <button 
              @click="fileInput?.click()"
              class="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs font-medium text-text-secondary hover:bg-white/10 transition-colors border border-black/5"
            >
              <Upload class="h-3.5 w-3.5" />
              Import CSV
            </button>
            <div class="flex gap-4 border-l border-black/10 pl-4">
              <div class="text-right">
                <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Total Equity</div>
                <div class="text-2xl font-bold num">${{ totalValue.toLocaleString() }}</div>
              </div>
              <div class="text-right border-l border-black/10 pl-4">
                <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Day Change</div>
                <div class="flex items-center gap-2 justify-end">
                  <span class="text-lg font-semibold text-signal-green num">+${{ dailyPnL.toLocaleString() }}</span>
                  <span class="text-xs font-bold text-signal-green bg-signal-green/10 px-1.5 py-0.5 rounded">
                    {{ dailyPnLPercent }}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <!-- Main Dashboard Content -->
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <!-- Left Column (3/4) -->
          <div class="lg:col-span-3 space-y-6">
            <!-- Performance Chart -->
            <div class="panel p-6">
              <div class="mb-8 flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <Activity class="h-4 w-4 text-primary" />
                  <h2 class="text-sm font-semibold uppercase tracking-wider text-text-secondary">Relative Performance</h2>
                </div>
                <div class="flex items-center gap-4">
                  <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                    <span class="h-2 w-2 rounded-full bg-primary" />
                    Portfolio
                  </div>
                  <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider opacity-40">
                    <span class="h-2 w-2 rounded-full bg-black/40" />
                    S&P 500 Index
                  </div>
                </div>
              </div>
              <AdvancedChart :data="chartData" color="#2563EB" />
            </div>

            <!-- Bento Heatmap -->
            <section>
              <div class="mb-4 flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <Layers class="h-4 w-4 text-text-secondary" />
                  <h2 class="text-sm font-semibold uppercase tracking-wider text-text-secondary">Holdings Heatmap</h2>
                </div>
                <span class="text-[10px] text-text-secondary uppercase tracking-widest">Sized by position weight</span>
              </div>
              <div v-if="holdings.length > 0" class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 h-[400px]">
                <div 
                  v-for="h in holdings" 
                  :key="h.symbol"
                  class="panel p-4 flex flex-col justify-between transition-all hover:scale-[1.02] cursor-pointer group"
                  :class="[getHeatmapColor(h.weight), h.weight > 20 ? 'sm:col-span-2 sm:row-span-2' : '']"
                  @click="$router.push(`/asset/${h.symbol}`)"
                >
                  <div class="flex items-start justify-between">
                    <div>
                      <div class="text-lg font-bold">{{ h.symbol }}</div>
                      <div class="text-[10px] text-text-secondary truncate max-w-[80px]">{{ h.name }}</div>
                    </div>
                    <div class="text-[10px] font-bold opacity-40">{{ h.weight }}%</div>
                  </div>
                  <div class="mt-auto">
                    <div class="text-xs font-semibold num">${{ h.value.toLocaleString(undefined, { maximumFractionDigits: 0 }) }}</div>
                    <div class="flex items-center gap-1 mt-1">
                       <component :is="h.weight > 0 ? ArrowUpRight : ArrowDownRight" class="h-3 w-3" :class="h.weight > 0 ? 'text-signal-green' : 'text-signal-red'" />
                       <span class="text-[10px] font-bold num" :class="h.weight > 0 ? 'text-signal-green' : 'text-signal-red'">{{ h.shares }} units</span>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="panel h-[400px] flex flex-col items-center justify-center text-center p-8 bg-black/[0.01] border-dashed">
                <div class="h-16 w-16 rounded-full bg-black/5 flex items-center justify-center mb-4">
                  <PieChart class="h-8 w-8 text-text-secondary opacity-20" />
                </div>
                <h3 class="text-sm font-bold text-text-primary">No Active Positions</h3>
                <p class="text-xs text-text-secondary mt-2 max-w-[240px]">
                  Import your TradingView CSV to visualize your asset distribution and exposure.
                </p>
              </div>
            </section>

            <!-- Recent Trades -->
            <section class="panel overflow-hidden">
              <div class="border-b border-black/5 p-6 bg-black/[0.01] flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <History class="h-4 w-4 text-text-secondary" />
                  <h2 class="text-sm font-semibold uppercase tracking-wider text-text-secondary">Recent Activity (CSV Import)</h2>
                </div>
                <span v-if="trades.length > 0" class="text-[10px] text-text-secondary uppercase tracking-widest">{{ trades.length }} events imported</span>
              </div>
              
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="text-[10px] uppercase tracking-widest text-text-secondary border-b border-black/5">
                      <th class="px-6 py-4 font-medium">Symbol</th>
                      <th class="px-6 py-4 font-medium">Side</th>
                      <th class="px-6 py-4 font-medium text-right">Qty</th>
                      <th class="px-6 py-4 font-medium text-right">Price</th>
                      <th class="px-6 py-4 font-medium text-right">Comm.</th>
                      <th class="px-6 py-4 font-medium text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-black/5">
                    <tr v-if="trades.length === 0">
                      <td colspan="6" class="px-6 py-12 text-center text-sm text-text-secondary italic">
                        No trade history. Import a TradingView CSV to populate activity.
                      </td>
                    </tr>
                    <tr 
                      v-for="(trade, i) in trades" 
                      :key="i"
                      class="hover:bg-black/[0.01] transition-colors"
                    >
                      <td class="px-6 py-4 font-bold">{{ trade.symbol }}</td>
                      <td class="px-6 py-4">
                        <span 
                          class="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded"
                          :class="{
                            'bg-signal-green/10 text-signal-green': trade.side === 'Buy' || trade.side === 'Deposit',
                            'bg-signal-red/10 text-signal-red': trade.side === 'Sell' || trade.side === 'Withdrawal'
                          }"
                        >
                          {{ trade.side }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-right num font-medium">{{ trade.qty.toLocaleString() }}</td>
                      <td class="px-6 py-4 text-right num text-text-secondary">${{ trade.price.toLocaleString() }}</td>
                      <td class="px-6 py-4 text-right num text-text-secondary">${{ trade.commission }}</td>
                      <td class="px-6 py-4 text-right text-[10px] text-text-secondary whitespace-nowrap">{{ trade.time }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <!-- Right Column (1/4) -->
          <div class="lg:col-span-1 space-y-6">
            <!-- Risk Metrics -->
            <div class="panel p-6 bg-primary text-on-dark relative overflow-hidden">
              <div class="relative z-10">
                <div class="flex items-center gap-2 mb-6">
                  <ShieldCheck class="h-4 w-4 opacity-60" />
                  <h2 class="text-sm font-semibold uppercase tracking-wider opacity-60">Risk Profile</h2>
                </div>
                <div class="space-y-5">
                  <div v-for="(val, key) in riskMetrics" :key="key" class="flex items-center justify-between border-b border-white/10 pb-3 last:border-0">
                    <span class="text-xs capitalize opacity-60">{{ key }}</span>
                    <span class="text-sm font-bold num">{{ val }}</span>
                  </div>
                </div>
                <div class="mt-8 p-3 rounded-lg bg-white/10 text-[10px] leading-relaxed italic opacity-80">
                  "Portfolio beta remains defensive relative to market volatility benchmarks."
                </div>
              </div>
              <div class="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/5 blur-3xl"></div>
            </div>

            <!-- Allocation Pie -->
            <div class="panel p-6">
              <div class="flex items-center gap-2 mb-6">
                <PieChart class="h-4 w-4 text-text-secondary" />
                <h2 class="text-sm font-semibold uppercase tracking-wider text-text-secondary">Allocation</h2>
              </div>
              <div class="space-y-4">
                <div v-for="item in allocation" :key="item.name" class="space-y-2">
                  <div class="flex items-center justify-between text-xs font-medium">
                    <span>{{ item.name }}</span>
                    <span class="num">{{ item.value }}%</span>
                  </div>
                  <div class="h-1.5 w-full rounded-full bg-black/5 overflow-hidden">
                    <div 
                      class="h-full rounded-full transition-all duration-1000"
                      :class="{
                        'bg-primary': item.name === 'Equity',
                        'bg-signal-yellow': item.name === 'Crypto',
                        'bg-black/40': item.name === 'ETF'
                      }"
                      :style="{ width: `${item.value}%` }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Recent Activity -->
            <div class="panel p-6">
               <h2 class="text-sm font-semibold uppercase tracking-wider text-text-secondary mb-4">Rebalancing Alerts</h2>
               <div class="space-y-3">
                  <div class="flex gap-3 p-3 rounded-lg bg-signal-yellow/5 border border-signal-yellow/10">
                    <div class="h-2 w-2 rounded-full bg-signal-yellow mt-1 animate-pulse" />
                    <p class="text-[11px] leading-tight text-text-primary">
                      <span class="font-bold">NVDA</span> exposure exceeds 25% threshold. Consider partial profit taking.
                    </p>
                  </div>
                  <div class="flex gap-3 p-3 rounded-lg bg-signal-green/5 border border-signal-green/10">
                    <div class="h-2 w-2 rounded-full bg-signal-green mt-1" />
                    <p class="text-[11px] leading-tight text-text-primary">
                      Dividend reinvestment for <span class="font-bold">VOO</span> completed ($12,450).
                    </p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Manual Trade Modal -->
    <Transition name="fade">
      <div v-if="showTradeModal" class="fixed inset-0 z-50 flex items-center justify-center p-6">
        <div class="absolute inset-0 bg-background/80 backdrop-blur-md" @click="showTradeModal = false"></div>
        <div class="panel relative w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
          <div class="p-6 border-b border-black/5 bg-black/[0.01]">
            <h2 class="text-lg font-bold tracking-tight">Execute Manual Entry</h2>
            <p class="text-[10px] text-text-secondary uppercase tracking-widest mt-1">Record on-chain or off-exchange activity</p>
          </div>
          
          <div class="p-6 space-y-6">
            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Asset Symbol</label>
                <input v-model="tradeForm.symbol" type="text" placeholder="e.g. BTC, NVDA" class="w-full rounded-lg bg-black/5 p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/20" />
              </div>
              <div>
                <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Transaction Side</label>
                <select v-model="tradeForm.side" class="w-full rounded-lg bg-black/5 p-3 text-sm focus:outline-none">
                  <option value="Buy">Buy / Inflow</option>
                  <option value="Sell">Sell / Outflow</option>
                </select>
              </div>
              <div>
                <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Quantity</label>
                <input v-model.number="tradeForm.qty" type="number" step="any" class="w-full rounded-lg bg-black/5 p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/20" />
              </div>
              <div>
                <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Execution Price</label>
                <input v-model.number="tradeForm.price" type="number" step="any" class="w-full rounded-lg bg-black/5 p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/20" />
              </div>
              <div>
                <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Commission</label>
                <input v-model.number="tradeForm.commission" type="number" step="any" class="w-full rounded-lg bg-black/5 p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/20" />
              </div>
            </div>

            <div class="flex gap-3 pt-2">
              <button @click="showTradeModal = false" class="flex-1 px-4 py-3 rounded-xl border border-black/5 text-xs font-bold hover:bg-black/5 transition-colors">
                Cancel
              </button>
              <button @click="submitTrade" class="flex-1 px-4 py-3 rounded-xl bg-primary text-on-dark text-xs font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
                Log Trade
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
