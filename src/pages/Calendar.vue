<script setup lang="ts">
import { ref, computed } from 'vue'
import SidebarNav from '../components/ui/SidebarNav.vue'
import { usePortfolio } from '../composables/usePortfolio'
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign,
  TrendingUp,
  Globe,
  Building2,
  Flame,
  LayoutGrid,
  BarChart3
} from 'lucide-vue-next'

const { trades, holdings } = usePortfolio()

const currentDate = ref(new Date())

// --- Market Intelligence Data (Institutional Events) ---
const economicEvents = ref([
  { date: '2026-04-10', name: 'Consumer Price Index (CPI)', impact: 'High', category: 'Economic', time: '08:30 EST' },
  { date: '2026-04-12', name: 'FOMC Meeting Minutes', impact: 'High', category: 'Economic', time: '14:00 EST' },
  { date: '2026-04-15', name: 'Retail Sales MoM', impact: 'Medium', category: 'Economic', time: '08:30 EST' },
  { date: '2026-04-28', name: 'Consumer Confidence', impact: 'Medium', category: 'Economic', time: '10:00 EST' },
  { date: '2026-04-30', name: 'GDP Price Index', impact: 'High', category: 'Economic', time: '08:30 EST' },
  { date: '2026-05-01', name: 'Non-Farm Payrolls', impact: 'High', category: 'Economic', time: '08:30 EST' },
])

const earningsEvents = computed(() => {
  // Map earnings to user's actual holdings for relevance
  const importantSymbols = holdings.value.map(h => h.symbol)
  return [
    { date: '2026-04-25', symbol: 'AAPL', name: 'Apple Q2 Earnings', impact: 'High', category: 'Earnings', time: 'After Market' },
    { date: '2026-04-26', symbol: 'MSFT', name: 'Microsoft Q3 Earnings', impact: 'High', category: 'Earnings', time: 'After Market' },
    { date: '2026-04-27', symbol: 'GOOGL', name: 'Alphabet Q1 Earnings', impact: 'High', category: 'Earnings', time: 'After Market' },
    { date: '2026-05-04', symbol: 'NVDA', name: 'Nvidia Q1 Earnings', impact: 'High', category: 'Earnings', time: 'After Market' },
  ].filter(e => importantSymbols.includes(e.symbol) || ['AAPL', 'MSFT', 'NVDA'].includes(e.symbol))
})

const viewMode = ref<'All' | 'Activity' | 'Market'>('All')

const daysInMonth = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const date = new Date(year, month, 1)
  const days = []
  
  const firstDay = date.getDay()
  for (let i = 0; i < firstDay; i++) {
    days.push({ day: null })
  }
  
  while (date.getMonth() === month) {
    days.push({
      date: new Date(date),
      day: date.getDate(),
      fullDate: date.toISOString().split('T')[0]
    })
    date.setDate(date.getDate() + 1)
  }
  
  return days
})

const monthName = computed(() => {
  return currentDate.value.toLocaleString('default', { month: 'long', year: 'numeric' })
})

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1)
}

const prevMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1)
}

const eventsByDate = computed(() => {
  const map: Record<string, any[]> = {}
  
  // Add Personal Trades
  if (viewMode.value !== 'Market') {
    trades.value.forEach(t => {
      const d = t.time.split(' ')[0]
      if (!map[d]) map[d] = []
      map[d].push({ ...t, type: 'Trade' })
    })
  }

  // Add Economic Events
  if (viewMode.value !== 'Activity') {
    economicEvents.value.forEach(e => {
      if (!map[e.date]) map[e.date] = []
      map[e.date].push({ ...e, type: 'Economic' })
    })

    // Add Earnings
    earningsEvents.value.forEach(e => {
      if (!map[e.date]) map[e.date] = []
      map[e.date].push({ ...e, type: 'Earnings' })
    })
  }
  
  return map
})

const selectedDay = ref<string | null>(null)
const selectedEvents = computed(() => {
  return selectedDay.value ? eventsByDate.value[selectedDay.value] || [] : []
})

const isToday = (date: Date) => {
  const today = new Date()
  return date.getDate() === today.getDate() && 
         date.getMonth() === today.getMonth() && 
         date.getFullYear() === today.getFullYear()
}
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <!-- Header -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-6">
            <div>
              <h1 class="text-2xl font-bold tracking-tight text-text-primary">Market Intelligence Calendar</h1>
              <p class="text-xs text-text-secondary mt-1">
                Synchronized view of macro events, earnings, and personal execution.
              </p>
            </div>
            
            <!-- View Mode Toggles -->
            <div class="flex items-center bg-black/5 p-1 rounded-xl">
              <button 
                v-for="mode in ['All', 'Activity', 'Market']" 
                :key="mode"
                @click="viewMode = mode as any"
                class="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all"
                :class="viewMode === mode ? 'bg-white text-primary shadow-sm' : 'text-text-secondary hover:bg-black/5'"
              >
                {{ mode }}
              </button>
            </div>
          </div>

          <div class="flex items-center gap-4">
            <div class="flex items-center gap-1">
              <button @click="prevMonth" class="p-2 rounded-lg hover:bg-black/5 transition-colors text-text-secondary">
                <ChevronLeft class="h-4 w-4" />
              </button>
              <h2 class="text-sm font-bold min-w-[140px] text-center text-text-primary">{{ monthName }}</h2>
              <button @click="nextMonth" class="p-2 rounded-lg hover:bg-black/5 transition-colors text-text-secondary">
                <ChevronRight class="h-4 w-4" />
              </button>
            </div>
            <button @click="currentDate = new Date()" class="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest border border-black/10 rounded-lg hover:bg-black/5 transition-all">
              Today
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <!-- Calendar Grid -->
          <div class="lg:col-span-3">
            <div class="panel overflow-hidden border-black/5 shadow-sm">
              <div class="grid grid-cols-7 border-b border-black/5 bg-black/[0.02]">
                <div v-for="d in ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']" :key="d" class="py-3 text-center text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                  {{ d }}
                </div>
              </div>
              <div class="grid grid-cols-7 divide-x divide-y divide-black/5 border-l border-t border-black/5">
                <div 
                  v-for="(d, idx) in daysInMonth" 
                  :key="idx"
                  class="min-h-[140px] p-2 transition-colors relative group"
                  :class="[
                    d.day ? 'bg-surface hover:bg-primary/5 cursor-pointer' : 'bg-surface-secondary/50',
                    selectedDay === d.fullDate ? 'ring-2 ring-primary ring-inset z-10' : ''
                  ]"
                  @click="d.fullDate && (selectedDay = d.fullDate)"
                >
                  <div v-if="d.day" class="flex flex-col h-full">
                    <div class="flex items-center justify-between mb-2">
                      <span 
                        class="text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full"
                        :class="isToday(d.date!) ? 'bg-primary text-on-dark' : 'text-text-secondary'"
                      >
                        {{ d.day }}
                      </span>
                    </div>
                    
                    <template v-if="d.fullDate">
                      <div v-if="eventsByDate[d.fullDate]" class="space-y-1 overflow-hidden">
                        <div 
                          v-for="(ev, evIdx) in eventsByDate[d.fullDate].slice(0, 5)" 
                          :key="evIdx"
                          class="px-1.5 py-0.5 rounded-[4px] text-[9px] font-bold truncate flex items-center justify-between"
                          :class="{
                            'bg-signal-green/15 text-signal-green border border-signal-green/20': ev.type === 'Trade' && ev.side === 'Buy',
                            'bg-signal-red/15 text-signal-red border border-signal-red/20': ev.type === 'Trade' && ev.side === 'Sell',
                            'bg-primary/10 text-primary border border-primary/20': ev.type === 'Trade' && (ev.side === 'Deposit' || ev.side === 'Withdrawal'),
                            'bg-signal-amber/15 text-signal-amber border border-signal-amber/20': ev.type === 'Economic',
                            'bg-black/10 text-text-primary border border-black/10': ev.type === 'Earnings'
                          }"
                        >
                          <div class="flex items-center gap-1 truncate">
                            <Globe v-if="ev.type === 'Economic'" class="h-2.5 w-2.5 shrink-0" />
                            <Building2 v-if="ev.type === 'Earnings'" class="h-2.5 w-2.5 shrink-0" />
                            <span>{{ ev.type === 'Trade' ? (ev.symbol.startsWith('$') ? 'FLOW' : ev.symbol) : ev.name || ev.symbol }}</span>
                          </div>
                          <Flame v-if="ev.impact === 'High'" class="h-2.5 w-2.5 text-signal-red shrink-0" />
                        </div>
                        <div v-if="eventsByDate[d.fullDate].length > 5" class="text-[9px] text-text-secondary font-bold px-2 pt-1">
                          +{{ eventsByDate[d.fullDate].length - 5 }} more
                        </div>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Day Details -->
          <div class="lg:col-span-1 space-y-6">
            <div class="panel h-full flex flex-col min-h-[500px]">
              <div class="p-6 border-b border-black/5">
                <h3 class="text-sm font-bold uppercase tracking-wider text-text-primary">Intelligence Hub</h3>
                <p class="text-xs text-text-secondary mt-1">
                  {{ selectedDay ? new Date(selectedDay).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'Select a date' }}
                </p>
              </div>
              
              <div class="flex-1 overflow-y-auto p-4">
                <div v-if="selectedEvents.length > 0" class="space-y-4">
                  <div 
                    v-for="(ev, idx) in selectedEvents" 
                    :key="idx" 
                    class="p-4 rounded-xl border border-black/5 bg-black/[0.01] hover:bg-black/[0.03] transition-all group"
                  >
                    <div class="flex items-start justify-between mb-2">
                      <div class="flex items-center gap-3">
                        <div 
                          class="h-10 w-10 rounded-xl flex items-center justify-center border border-black/5"
                          :class="{
                            'bg-signal-green/10 text-signal-green': ev.type === 'Trade' && ev.side === 'Buy',
                            'bg-signal-red/10 text-signal-red': ev.type === 'Trade' && ev.side === 'Sell',
                            'bg-signal-amber/10 text-signal-amber': ev.type === 'Economic',
                            'bg-primary/5 text-primary': ev.type === 'Earnings'
                          }"
                        >
                          <component 
                            :is="ev.type === 'Trade' ? (ev.side === 'Buy' ? ArrowUpRight : ArrowDownRight) : (ev.type === 'Economic' ? Globe : Building2)" 
                            class="h-5 w-5" 
                          />
                        </div>
                        <div>
                          <div class="text-xs font-bold text-text-primary leading-tight">{{ ev.name || ev.symbol }}</div>
                          <div class="text-[10px] text-text-secondary uppercase tracking-widest mt-1 flex items-center gap-2">
                            {{ ev.type }} • {{ ev.time || 'N/A' }}
                          </div>
                        </div>
                      </div>
                      <div v-if="ev.impact" class="flex flex-col items-end">
                        <div class="flex items-center gap-1">
                           <Flame v-if="ev.impact === 'High'" class="h-3 w-3 text-signal-red" />
                           <span class="text-[9px] font-bold uppercase tracking-widest" :class="ev.impact === 'High' ? 'text-signal-red' : 'text-text-secondary'">
                             {{ ev.impact }} Impact
                           </span>
                        </div>
                      </div>
                    </div>
                    
                    <!-- Event Specific Metadata -->
                    <div v-if="ev.type === 'Trade'" class="mt-3 flex justify-between text-[10px] border-t border-black/5 pt-3">
                       <span class="text-text-secondary font-bold uppercase">Exec Price</span>
                       <span class="num font-bold">${{ ev.price.toLocaleString() }}</span>
                    </div>
                    <div v-if="ev.type === 'Economic'" class="mt-3 p-2 rounded-lg bg-black/5 text-[9px] leading-relaxed text-text-secondary italic">
                      Projected Volatility: High. Core sector impact on {{ ev.name.includes('CPI') ? 'Inflation' : 'Growth' }} benchmarks.
                    </div>
                  </div>
                </div>
                <div v-else class="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <LayoutGrid class="h-8 w-8 mb-3" />
                  <p class="text-xs">No intelligence items for this date.</p>
                </div>
              </div>
              
              <div v-if="selectedDay" class="p-6 border-t border-black/5 bg-black/[0.01]">
                <div class="space-y-4">
                  <div class="flex items-center justify-between text-[10px] font-bold uppercase text-text-secondary tracking-widest">
                    <span>Sentiment Gauge</span>
                    <span class="text-signal-green">Bullish 62%</span>
                  </div>
                  <div class="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
                    <div class="h-full bg-signal-green w-[62%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

