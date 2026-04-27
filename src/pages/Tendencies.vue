<script setup lang="ts">
import { ref, computed } from 'vue'
import SidebarNav from '../components/ui/SidebarNav.vue'
import SignalBadge from '../components/ui/SignalBadge.vue'
import AdvancedChart from '../components/ui/AdvancedChart.vue'
import { usePortfolio, type Trade } from '../composables/usePortfolio'
import { 
  Brain, 
  TrendingUp, 
  Clock, 
  BarChart3, 
  AlertTriangle, 
  Calendar,
  Zap,
  Target,
  LineChart,
  ShieldAlert,
  Flame
} from 'lucide-vue-next'

const { trades } = usePortfolio()

// Behavioral Logic Engine
const analyzedData = computed(() => {
  const closed: any[] = []
  const symbolGroups: Record<string, Trade[]> = {}
  
  // Sort trades by time
  const sorted = [...trades.value].sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime())
  
  sorted.forEach(t => {
    if (!symbolGroups[t.symbol]) symbolGroups[t.symbol] = []
    symbolGroups[t.symbol].push(t)
  })
  
  Object.keys(symbolGroups).forEach(symbol => {
    const symbolTrades = symbolGroups[symbol]
    let inventory: { qty: number, price: number, time: string }[] = []
    
    symbolTrades.forEach(t => {
      if (t.side === 'Buy' || t.side === 'Deposit') {
        inventory.push({ qty: t.qty, price: t.price, time: t.time })
      } else if (t.side === 'Sell' || t.side === 'Withdrawal') {
        let sellQty = t.qty
        let realizedProfit = 0
        let totalCost = 0
        let earliestBuyTime = ''
        
        while (sellQty > 0 && inventory.length > 0) {
          const buy = inventory[0]
          if (!earliestBuyTime) earliestBuyTime = buy.time
          
          if (buy.qty <= sellQty) {
            realizedProfit += buy.qty * (t.price - buy.price)
            totalCost += buy.qty * buy.price
            sellQty -= buy.qty
            inventory.shift()
          } else {
            realizedProfit += sellQty * (t.price - buy.price)
            totalCost += sellQty * buy.price
            buy.qty -= sellQty
            sellQty = 0
          }
        }
        
        if (totalCost > 0) {
          closed.push({
            symbol,
            profit: realizedProfit - t.commission,
            percent: (realizedProfit / totalCost) * 100,
            duration: new Date(t.time).getTime() - new Date(earliestBuyTime).getTime(),
            time: t.time
          })
        }
      }
    })
  })
  
  return closed.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime())
})

const equityCurve = computed(() => {
  let balance = 0
  if (analyzedData.value.length === 0) return []
  return analyzedData.value.map(t => {
    balance += t.profit
    return {
      time: t.time.split(' ')[0],
      value: balance
    }
  })
})

const stats = computed(() => {
  const data = analyzedData.value
  if (data.length === 0) return null
  
  const wins = data.filter(t => t.profit > 0)
  const losses = data.filter(t => t.profit <= 0)
  const totalProfit = wins.reduce((sum, t) => sum + t.profit, 0)
  const totalLoss = Math.abs(losses.reduce((sum, t) => sum + t.profit, 0))
  
  const avgDurationMs = data.reduce((sum, t) => sum + t.duration, 0) / data.length
  
  // Detect "Revenge Trading" (3+ losses in same day)
  const lossesByDay: Record<string, number> = {}
  losses.forEach(l => {
    const d = l.time.split(' ')[0]
    lossesByDay[d] = (lossesByDay[d] || 0) + 1
  })
  const revengeDays = Object.values(lossesByDay).filter(count => count >= 3).length

  return {
    winRate: (wins.length / data.length) * 100,
    profitFactor: totalLoss > 0 ? totalProfit / totalLoss : totalProfit,
    avgProfit: wins.length > 0 ? totalProfit / wins.length : 0,
    avgLoss: losses.length > 0 ? totalLoss / losses.length : 0,
    avgHoldingTime: Math.round(avgDurationMs / (1000 * 60 * 60 * 24)), // days
    totalTrades: data.length,
    revengeDays,
    maxWin: Math.max(...data.map(d => d.profit), 0),
    maxLoss: Math.min(...data.map(d => d.profit), 0)
  }
})

const behavioralInsights = computed(() => {
  if (!stats.value) return []
  const insights = []
  
  if (stats.value.winRate > 60) {
    insights.push({
      title: 'High Selective Precision',
      desc: 'Your win rate is well above institutional benchmarks. You exhibit strong entry discipline.',
      icon: Target,
      color: 'text-signal-green',
      type: 'Strength'
    })
  }
  
  if (stats.value.revengeDays > 0) {
    insights.push({
      title: 'Revenge Trading Bias',
      desc: `Detected ${stats.value.revengeDays} sessions where you chased losses. High risk of capital erosion.`,
      icon: Flame,
      color: 'text-signal-red',
      type: 'Pitfall'
    })
  }

  if (Math.abs(stats.value.maxLoss) > stats.value.avgProfit * 3) {
    insights.push({
      title: 'Fat-Tail Risk',
      desc: 'Your largest loss is disproportionately larger than your average win. One mistake can wipe weeks of gains.',
      icon: ShieldAlert,
      color: 'text-signal-red',
      type: 'Pitfall'
    })
  }
  
  if (stats.value.avgHoldingTime < 3) {
    insights.push({
      title: 'High Velocity Bias',
      desc: 'Positions are closed rapidly. You may be cutting winners too early to avoid volatility.',
      icon: Zap,
      color: 'text-signal-amber',
      type: 'Tendency'
    })
  }
  
  return insights
})

const dayPerformance = computed(() => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const perf: Record<string, number> = {}
  analyzedData.value.forEach(t => {
    const day = days[new Date(t.time).getDay()]
    perf[day] = (perf[day] || 0) + t.profit
  })
  return Object.entries(perf).map(([name, value]) => ({ name, value }))
})
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <!-- Header -->
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold tracking-tight text-text-primary">Behavioral Tendencies</h1>
            <p class="text-xs text-text-secondary mt-1">
              Analyzing cognitive patterns and trading discipline across {{ analyzedData.length }} closed sessions.
            </p>
          </div>
          <div class="flex gap-2">
             <div class="panel px-4 py-2 flex items-center gap-3">
               <div class="text-[10px] uppercase tracking-widest text-text-secondary">Discipline Score</div>
               <div class="text-xl font-bold text-primary">{{ stats ? Math.round(stats.winRate * 0.8 + (stats.profitFactor > 2 ? 20 : 10)) : 0 }}</div>
             </div>
          </div>
        </div>

        <div v-if="analyzedData.length === 0" class="panel h-96 flex flex-col items-center justify-center text-center p-8 bg-black/[0.01] border-dashed">
          <div class="h-16 w-16 rounded-full bg-black/5 flex items-center justify-center mb-4">
            <Brain class="h-8 w-8 text-text-secondary opacity-20" />
          </div>
          <h3 class="text-sm font-bold text-text-primary">Insufficient Data</h3>
          <p class="text-xs text-text-secondary mt-2 max-w-[240px]">
            We need at least 2 closed trades (Buy + Sell) to analyze your behavioral tendencies.
          </p>
        </div>

        <template v-else>
          <!-- Core Metrics -->
          <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div class="panel p-6">
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-bold uppercase tracking-wider text-text-secondary">Win Rate</span>
                <Target class="h-4 w-4 text-primary" />
              </div>
              <div class="text-3xl font-light num text-text-primary">{{ stats?.winRate.toFixed(1) }}%</div>
              <div class="mt-2 h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
                <div class="h-full bg-signal-green" :style="{ width: `${stats?.winRate}%` }" />
              </div>
            </div>

            <div class="panel p-6">
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-bold uppercase tracking-wider text-text-secondary">Profit Factor</span>
                <TrendingUp class="h-4 w-4 text-signal-green" />
              </div>
              <div class="text-3xl font-light num text-text-primary">{{ stats?.profitFactor.toFixed(2) }}x</div>
              <p class="text-[10px] text-text-secondary mt-2">Gross Gains vs Gross Losses</p>
            </div>

            <div class="panel p-6">
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-bold uppercase tracking-wider text-text-secondary">Avg Duration</span>
                <Clock class="h-4 w-4 text-text-secondary" />
              </div>
              <div class="text-3xl font-light num text-text-primary">{{ stats?.avgHoldingTime }} Days</div>
              <p class="text-[10px] text-text-secondary mt-2">Time from entry to full exit</p>
            </div>

            <div class="panel p-6">
              <div class="flex items-center justify-between mb-4">
                <span class="text-xs font-bold uppercase tracking-wider text-text-secondary">Expected Value</span>
                <BarChart3 class="h-4 w-4 text-text-secondary" />
              </div>
              <div class="flex items-baseline gap-2">
                <span class="text-xl font-bold text-signal-green num">+{{ Math.round(stats?.avgProfit || 0) }}</span>
                <span class="text-sm text-text-secondary">/</span>
                <span class="text-xl font-bold text-signal-red num">-{{ Math.round(stats?.avgLoss || 0) }}</span>
              </div>
              <p class="text-[10px] text-text-secondary mt-2">Net Expectancy: ${{ Math.round((stats?.avgProfit || 0) * (stats?.winRate || 0)/100 - (stats?.avgLoss || 0) * (1 - (stats?.winRate || 0)/100)) }}</p>
            </div>
          </div>

          <!-- Main Analysis Grid -->
          <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
            <!-- Equity Curve (Spans 2 cols) -->
            <div class="lg:col-span-2 space-y-6">
              <div class="panel p-6">
                <div class="flex items-center justify-between mb-8">
                   <h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary flex items-center gap-3">
                     <div class="h-8 w-8 rounded-lg bg-primary/5 flex items-center justify-center">
                       <LineChart class="h-4 w-4 text-primary" />
                     </div>
                     Equity Curve (Realized)
                   </h3>
                   <div v-if="equityCurve.length" class="flex flex-col items-end gap-1">
                     <span class="text-[10px] font-bold uppercase text-text-secondary tracking-widest opacity-50">Portfolio Growth</span>
                     <span class="text-xs font-bold num" :class="equityCurve[equityCurve.length-1].value >= 0 ? 'text-signal-green' : 'text-signal-red'">
                       ${{ equityCurve[equityCurve.length-1].value.toLocaleString() }}
                     </span>
                   </div>
                </div>
                <div class="h-[300px] w-full">
                  <AdvancedChart 
                    v-if="equityCurve.length"
                    :data="equityCurve" 
                    type="area" 
                    color="#000"
                  />
                </div>
              </div>

              <!-- Trade History Ledger -->
              <div class="panel">
                <div class="p-6 border-b border-black/5 flex items-center justify-between">
                  <h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary">Resolved Cycles</h3>
                  <span class="text-[10px] text-text-secondary">{{ analyzedData.length }} sessions detected</span>
                </div>
                <div class="overflow-x-auto">
                  <table class="w-full text-left">
                    <thead>
                      <tr class="text-[10px] uppercase tracking-widest text-text-secondary border-b border-black/5">
                        <th class="px-6 py-4 font-bold">Session</th>
                        <th class="px-6 py-4 font-bold">Outcome</th>
                        <th class="px-6 py-4 font-bold text-right">Realized P&L</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-black/5">
                      <tr v-for="(session, idx) in [...analyzedData].reverse().slice(0, 8)" :key="idx" class="hover:bg-black/[0.01] transition-colors group">
                        <td class="px-6 py-4">
                          <div class="flex items-center gap-3">
                            <div class="font-bold text-text-primary">{{ session.symbol }}</div>
                            <div class="text-[10px] text-text-secondary">{{ new Date(session.time).toLocaleDateString() }}</div>
                          </div>
                        </td>
                        <td class="px-6 py-4">
                          <SignalBadge :value="session.percent" :show-icon="true" />
                        </td>
                        <td class="px-6 py-4 text-right">
                          <div class="text-sm font-bold num" :class="session.profit > 0 ? 'text-signal-green' : 'text-signal-red'">
                            {{ session.profit > 0 ? '+' : '' }}${{ session.profit.toLocaleString() }}
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- Behavioral Sidebar -->
            <div class="lg:col-span-1 space-y-6">
              <div class="panel p-6">
                <h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary mb-6 flex items-center gap-2">
                  <Brain class="h-4 w-4" />
                  Cognitive Analysis
                </h3>
                <div class="space-y-4">
                  <div v-for="insight in behavioralInsights" :key="insight.title" class="flex gap-4 p-4 rounded-xl border transition-all"
                    :class="insight.type === 'Pitfall' ? 'bg-signal-red/5 border-signal-red/10' : 'bg-black/[0.02] border-black/5'"
                  >
                    <div class="shrink-0">
                      <component :is="insight.icon" class="h-5 w-5" :class="insight.color" />
                    </div>
                    <div>
                      <div class="flex items-center gap-2">
                        <h4 class="text-xs font-bold text-text-primary">{{ insight.title }}</h4>
                        <span v-if="insight.type === 'Pitfall'" class="text-[8px] font-bold uppercase px-1.5 py-0.5 bg-signal-red text-white rounded">Warning</span>
                      </div>
                      <p class="text-[11px] text-text-secondary mt-1 leading-relaxed">{{ insight.desc }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Risk Stats Panel -->
              <div class="panel p-6">
                <h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary mb-6 flex items-center gap-2">
                  <ShieldAlert class="h-4 w-4" />
                  Institutional Risk Skew
                </h3>
                <div class="space-y-6">
                  <div>
                    <div class="flex items-center justify-between text-[10px] uppercase font-bold text-text-secondary mb-2">
                       <span>Largest Gain</span>
                       <span class="text-signal-green num">+${{ stats?.maxWin.toLocaleString() }}</span>
                    </div>
                    <div class="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
                      <div class="h-full bg-signal-green" :style="{ width: '100%' }" />
                    </div>
                  </div>
                  <div>
                    <div class="flex items-center justify-between text-[10px] uppercase font-bold text-text-secondary mb-2">
                       <span>Largest Drawdown</span>
                       <span class="text-signal-red num">${{ stats?.maxLoss.toLocaleString() }}</span>
                    </div>
                    <div class="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
                      <div class="h-full bg-signal-red" :style="{ width: `${Math.abs(stats?.maxLoss || 0) / (stats?.maxWin || 1) * 100}%` }" />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Day of Week Bias -->
              <div class="panel p-6">
                <h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary mb-6 flex items-center gap-2">
                  <Calendar class="h-4 w-4" />
                  Day of Week Bias
                </h3>
                <div class="space-y-3">
                  <div v-for="day in dayPerformance" :key="day.name" class="space-y-1">
                    <div class="flex items-center justify-between text-[10px] uppercase font-bold text-text-secondary">
                      <span>{{ day.name }}</span>
                      <span :class="day.value > 0 ? 'text-signal-green' : 'text-signal-red'">{{ day.value > 0 ? '+' : '' }}${{ Math.round(day.value) }}</span>
                    </div>
                    <div class="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
                      <div 
                        class="h-full transition-all"
                        :class="day.value > 0 ? 'bg-signal-green' : 'bg-signal-red'"
                        :style="{ width: `${Math.min(Math.abs(day.value) / 1000, 100)}%` }"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>


