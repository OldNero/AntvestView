<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import SidebarNav from '../components/ui/SidebarNav.vue'
import SignalBadge from '../components/ui/SignalBadge.vue'
import { useMarketData } from '../composables/useMarketData'
import { usePortfolio } from '../composables/usePortfolio'
import { calculateCorrelation, calculateVolatility } from '../services/quant'
import { 
  Zap, 
  Target, 
  BarChart3, 
  ShieldAlert, 
  Flame, 
  Wind, 
  TrendingUp, 
  Activity,
  Info,
  ChevronRight,
  RefreshCw
} from 'lucide-vue-next'

const { loading, equityWatchlist, cryptoWatchlist, spyData } = useMarketData()
const { holdings } = usePortfolio()

// --- Alpha Signals (Semi-dynamic based on Volatility) ---
const signals = computed(() => {
  const btcSeries = cryptoWatchlist.value.find(c => c.symbol === 'BTC')?.series || []
  const spySeries = spyData.value || []
  
  const btcVol = calculateVolatility(btcSeries)
  const spyVol = calculateVolatility(spySeries)

  return [
    { id: 1, name: 'S&P 500 Momentum', horizon: 'Short', confidence: Math.min(Math.round(80 - spyVol), 95), return: '+2.4%', status: spyVol > 15 ? 'Volatile' : 'Stable' },
    { id: 2, name: 'BTC Breakout Trend', horizon: 'Intra-day', confidence: Math.min(Math.round(70 - btcVol/2), 90), return: '+4.1%', status: btcVol > 40 ? 'High Risk' : 'Neutral' },
    { id: 3, name: 'Cross-Asset Hedge Ratio', horizon: 'Medium', confidence: 92, return: '+1.2%', status: 'Defensive' },
    { id: 4, name: 'Institutional Squeeze', horizon: 'Tactical', confidence: 45, return: '+0.8%', status: 'Neutral' },
  ]
})

// --- Correlation Logic ---
const getCorrelationMatrix = (assetList: string[]) => {
  const allData = [...equityWatchlist.value, ...cryptoWatchlist.value]
  
  const getS = (sym: string) => {
    if (sym === 'SPY') return spyData.value
    return allData.find(a => a.symbol === sym)?.series || []
  }

  return assetList.map(rowSym => {
    return assetList.map(colSym => {
      if (rowSym === colSym) return 1.0
      const s1 = getS(rowSym)
      const s2 = getS(colSym)
      if (s1.length === 0 || s2.length === 0) return 0
      return calculateCorrelation(s1, s2)
    })
  })
}

// Matrix 1: Benchmarks
const benchmarkAssets = ['SPY', 'QQQ', 'BTC', 'ETH', 'NVDA']
const benchmarkCorrelations = computed(() => getCorrelationMatrix(benchmarkAssets))

// Matrix 2: Portfolio
const portfolioAssets = computed(() => {
  // Only include assets we have data for
  const allData = [...equityWatchlist.value, ...cryptoWatchlist.value]
  return holdings.value
    .filter(h => h.symbol !== '$CASH' && allData.some(a => a.symbol === h.symbol))
    .map(h => h.symbol)
    .slice(0, 5) // limit to 5 for UI clarity
})
const portfolioCorrelations = computed(() => getCorrelationMatrix(portfolioAssets.value))

const getCorrelationColor = (val: number) => {
  if (val > 0.8) return 'bg-signal-green/20 text-signal-green'
  if (val > 0.4) return 'bg-signal-green/10 text-signal-green/80'
  if (val < -0.6) return 'bg-signal-red/20 text-signal-red'
  if (val < -0.3) return 'bg-signal-red/10 text-signal-red/80'
  return 'bg-black/[0.03] text-text-secondary'
}

// --- Stress Tests ---
const selectedScenario = ref('Standard')
const scenarios = [
  { name: 'Standard', spy: 0.5, btc: 1.2, eth: -0.2, nvda: 1.5 },
  { name: 'Tech Correction', spy: -4.2, btc: -8.5, eth: -9.2, nvda: -12.8 },
  { name: 'Inflation Spike', spy: -2.1, btc: 3.4, eth: 5.2, nvda: -1.1 },
  { name: 'Institutional Squeeze', spy: 1.4, btc: 12.5, eth: 11.1, nvda: 17.4 },
]

const currentScenario = computed(() => scenarios.find(s => s.name === selectedScenario.value) || scenarios[0])

</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <!-- Header -->
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold tracking-tight text-text-primary flex items-center gap-3">
              <Zap class="h-8 w-8 text-primary" />
              Strategy & Quantitative Outlook
            </h1>
            <p class="mt-1 text-sm text-text-secondary">
              Real-time alpha signals and multi-asset correlation analytics.
            </p>
          </div>
          <button class="panel px-4 py-2 flex items-center gap-2 hover:bg-black/[0.02] transition-colors group">
            <RefreshCw class="h-4 w-4 text-text-secondary group-hover:rotate-180 transition-transform duration-500" />
            <span class="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Recompute Models</span>
          </button>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- Column 1: Alpha Signals -->
          <div class="lg:col-span-2 space-y-6">
            <div class="panel overflow-hidden">
              <div class="p-6 border-b border-black/5 flex items-center justify-between bg-black/[0.01]">
                <div class="flex items-center gap-3">
                  <Target class="h-5 w-5 text-primary" />
                  <h2 class="text-sm font-bold uppercase tracking-widest">Alpha Signal Engine</h2>
                </div>
                <div class="text-[10px] text-text-secondary flex items-center gap-2">
                  <div class="h-2 w-2 rounded-full bg-signal-green animate-pulse" />
                  Live Feed Active
                </div>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left">
                  <thead>
                    <tr class="text-[10px] uppercase tracking-widest text-text-secondary border-b border-black/5">
                      <th class="px-6 py-4 font-bold">Strategy / Model</th>
                      <th class="px-6 py-4 font-bold">Horizon</th>
                      <th class="px-6 py-4 font-bold">Confidence</th>
                      <th class="px-6 py-4 font-bold text-right">Target Δ</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-black/5">
                    <tr v-for="s in signals" :key="s.id" class="hover:bg-black/[0.01] transition-colors group cursor-pointer">
                      <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                          <div class="h-8 w-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-dark transition-colors">
                            <Activity class="h-4 w-4" />
                          </div>
                          <div>
                            <div class="text-sm font-bold text-text-primary">{{ s.name }}</div>
                            <div class="text-[10px] text-text-secondary">{{ s.status }} Bias</div>
                          </div>
                        </div>
                      </td>
                      <td class="px-6 py-4">
                        <span class="text-xs font-medium text-text-secondary">{{ s.horizon }}</span>
                      </td>
                      <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                          <div class="w-24 h-1.5 bg-black/5 rounded-full overflow-hidden">
                            <div 
                              class="h-full bg-primary transition-all duration-1000" 
                              :style="{ width: `${s.confidence}%` }"
                            />
                          </div>
                          <span class="text-xs font-bold num">{{ s.confidence }}%</span>
                        </div>
                      </td>
                      <td class="px-6 py-4 text-right">
                        <div class="text-sm font-bold num" :class="s.return.startsWith('+') ? 'text-signal-green' : 'text-signal-red'">
                          {{ s.return }}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="p-4 bg-black/[0.02] text-center">
                <button class="text-[10px] font-bold uppercase tracking-widest text-text-secondary hover:text-primary transition-colors flex items-center justify-center gap-2 mx-auto">
                  View Full Quantitative Methodology
                  <ChevronRight class="h-3 w-3" />
                </button>
              </div>
            </div>

            <!-- Heatmap 1: Benchmarks -->
            <div class="panel p-6">
              <div class="flex items-center justify-between mb-8">
                <div class="flex items-center gap-3">
                  <BarChart3 class="h-5 w-5 text-text-secondary" />
                  <h2 class="text-sm font-bold uppercase tracking-widest">Market Benchmarks Correlation</h2>
                </div>
                <div class="flex items-center gap-1">
                  <Info class="h-3 w-3 text-text-secondary" />
                  <span class="text-[9px] uppercase tracking-widest text-text-secondary font-bold">Rolling 30-Day Windows</span>
                </div>
              </div>

              <div class="grid grid-cols-6 gap-2">
                <div class="h-12 w-full" />
                <div v-for="a in benchmarkAssets" :key="a" class="h-12 w-full flex items-center justify-center text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                  {{ a }}
                </div>

                <template v-for="(row, rIdx) in benchmarkCorrelations" :key="rIdx">
                  <div class="h-12 w-full flex items-center justify-end pr-4 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                    {{ benchmarkAssets[rIdx] }}
                  </div>
                  <div 
                    v-for="(val, cIdx) in row" 
                    :key="cIdx"
                    class="h-12 w-full rounded-sm flex items-center justify-center text-xs font-bold num transition-all hover:scale-105 hover:shadow-lg cursor-default"
                    :class="getCorrelationColor(val)"
                  >
                    {{ val.toFixed(2) }}
                  </div>
                </template>
              </div>
            </div>

            <!-- Heatmap 2: Portfolio -->
            <div class="panel p-6">
              <div class="flex items-center justify-between mb-8">
                <div class="flex items-center gap-3">
                  <Brain class="h-5 w-5 text-primary" />
                  <h2 class="text-sm font-bold uppercase tracking-widest">My Portfolio Correlation</h2>
                </div>
                <div v-if="portfolioAssets.length < 2" class="text-[10px] text-signal-amber font-bold uppercase tracking-widest">
                  Insufficient Holdings
                </div>
              </div>

              <div v-if="portfolioAssets.length >= 2" class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${portfolioAssets.length + 1}, 1fr)` }">
                <div class="h-12 w-full" />
                <div v-for="a in portfolioAssets" :key="a" class="h-12 w-full flex items-center justify-center text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                  {{ a }}
                </div>

                <template v-for="(row, rIdx) in portfolioCorrelations" :key="rIdx">
                  <div class="h-12 w-full flex items-center justify-end pr-4 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                    {{ portfolioAssets[rIdx] }}
                  </div>
                  <div 
                    v-for="(val, cIdx) in row" 
                    :key="cIdx"
                    class="h-12 w-full rounded-sm flex items-center justify-center text-xs font-bold num transition-all hover:scale-105 hover:shadow-lg cursor-default"
                    :class="getCorrelationColor(val)"
                  >
                    {{ val.toFixed(2) }}
                  </div>
                </template>
              </div>
              
              <div v-else class="h-40 flex flex-col items-center justify-center text-center p-8 bg-black/[0.01] rounded-2xl border border-dashed border-black/10">
                 <p class="text-[10px] text-text-secondary uppercase tracking-widest leading-relaxed">
                   Add at least two supported assets to your portfolio to analyze internal diversification risks.
                 </p>
              </div>

              <div class="mt-8 flex items-center justify-center gap-6">
                <div class="flex items-center gap-2">
                  <div class="h-3 w-3 rounded-sm bg-signal-green/20" />
                  <span class="text-[10px] uppercase font-bold text-text-secondary">Positive Corr</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="h-3 w-3 rounded-sm bg-signal-red/20" />
                  <span class="text-[10px] uppercase font-bold text-text-secondary">Inverse Corr</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="h-3 w-3 rounded-sm bg-black/[0.03]" />
                  <span class="text-[10px] uppercase font-bold text-text-secondary">Neutral</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Column 2: Macro & Stress Test -->
          <div class="lg:col-span-1 space-y-6">
            <div class="panel p-6 bg-primary text-on-dark relative overflow-hidden">
               <!-- Background Decor -->
              <div class="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div class="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-black/20 blur-2xl" />

              <h3 class="text-sm font-bold uppercase tracking-widest mb-6 opacity-80 relative z-10">Scenario Stress Test</h3>
              
              <div class="space-y-3 relative z-10">
                <button 
                  v-for="s in scenarios" 
                  :key="s.name"
                  @click="selectedScenario = s.name"
                  class="w-full flex items-center justify-between p-3 rounded-xl transition-all border"
                  :class="selectedScenario === s.name ? 'bg-white text-primary border-white' : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'"
                >
                  <span class="text-xs font-bold">{{ s.name }}</span>
                  <component :is="selectedScenario === s.name ? Target : Wind" class="h-4 w-4" />
                </button>
              </div>

              <div class="mt-8 p-4 rounded-xl bg-black/20 border border-white/10 relative z-10">
                <div class="text-[10px] uppercase tracking-widest text-white/60 mb-4 font-bold">Modeled Impact</div>
                <div class="space-y-4">
                   <div v-for="key in ['spy', 'btc', 'eth', 'nvda']" :key="key" class="flex items-center justify-between">
                     <span class="text-[10px] uppercase font-bold text-white/80">{{ key }}</span>
                     <div class="flex items-center gap-2">
                        <SignalBadge :value="(currentScenario as any)[key]" class="!bg-white/10 !text-white" />
                     </div>
                   </div>
                </div>
              </div>
            </div>

            <!-- Macro Gauges -->
            <div class="panel p-6">
              <h3 class="text-sm font-bold uppercase tracking-widest text-text-secondary mb-6 flex items-center gap-2">
                <Wind class="h-4 w-4" />
                Macro Environment
              </h3>
              
              <div class="space-y-6">
                <div>
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-[10px] font-bold uppercase text-text-secondary">Fear/Greed (VIX)</span>
                    <span class="text-sm font-bold num text-signal-amber">14.52</span>
                  </div>
                  <div class="h-2 w-full bg-black/5 rounded-full relative overflow-hidden">
                    <div class="h-full bg-signal-amber w-[35%] rounded-full" />
                  </div>
                  <div class="mt-1 flex justify-between text-[8px] uppercase font-bold text-text-secondary opacity-40">
                    <span>Low</span>
                    <span>Extreme</span>
                  </div>
                </div>

                <div>
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-[10px] font-bold uppercase text-text-secondary">Yield Curve Gap</span>
                    <span class="text-sm font-bold num text-signal-red">-0.42</span>
                  </div>
                  <div class="h-2 w-full bg-black/5 rounded-full relative overflow-hidden">
                    <div class="h-full bg-signal-red w-[80%] rounded-full" />
                  </div>
                  <div class="mt-1 flex justify-between text-[8px] uppercase font-bold text-text-secondary opacity-40">
                    <span>Neutral</span>
                    <span>Inverted</span>
                  </div>
                </div>

                <div>
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-[10px] font-bold uppercase text-text-secondary">Market Breadth</span>
                    <span class="text-sm font-bold num text-signal-green">68%</span>
                  </div>
                  <div class="h-2 w-full bg-black/5 rounded-full relative overflow-hidden">
                    <div class="h-full bg-signal-green w-[68%] rounded-full" />
                  </div>
                  <div class="mt-1 flex justify-between text-[8px] uppercase font-bold text-text-secondary opacity-40">
                    <span>Weak</span>
                    <span>Strong</span>
                  </div>
                </div>
              </div>

              <div class="mt-8 p-4 rounded-xl bg-black/[0.02] border border-black/5">
                <div class="flex items-center gap-3 mb-2 text-text-secondary">
                  <ShieldAlert class="h-4 w-4" />
                  <span class="text-[10px] uppercase font-bold tracking-widest">Risk Outlook</span>
                </div>
                <p class="text-[11px] leading-relaxed text-text-secondary">
                  Environment remains "Cautiously Constructive". Technical breadth is supporting the rally, but macro headwinds from inversion persist.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.num {
  font-variant-numeric: tabular-nums;
}
</style>
