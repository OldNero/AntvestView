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
  TrendingUp
} from 'lucide-vue-next'

const { trades } = usePortfolio()

const currentDate = ref(new Date())

const daysInMonth = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const date = new Date(year, month, 1)
  const days = []
  
  // Fill leading empty days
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

const tradesByDate = computed(() => {
  const map: Record<string, any[]> = {}
  trades.value.forEach(t => {
    const d = t.time.split(' ')[0]
    if (!map[d]) map[d] = []
    map[d].push(t)
  })
  return map
})

const selectedDay = ref<string | null>(null)
const selectedTrades = computed(() => {
  return selectedDay.value ? tradesByDate.value[selectedDay.value] || [] : []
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
          <div>
            <h1 class="text-2xl font-bold tracking-tight text-text-primary">Activity Calendar</h1>
            <p class="text-xs text-text-secondary mt-1">
              Historical timeline of trades, capital flows, and income events.
            </p>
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
                      <div v-if="tradesByDate[d.fullDate]" class="space-y-1 overflow-hidden">
                        <div 
                          v-for="(t, tidx) in tradesByDate[d.fullDate].slice(0, 4)" 
                          :key="tidx"
                          class="px-1.5 py-0.5 rounded-[4px] text-[9px] font-bold truncate flex items-center justify-between"
                          :class="[
                            t.side === 'Buy' ? 'bg-signal-green/15 text-signal-green border border-signal-green/20' : 
                            t.side === 'Sell' ? 'bg-signal-red/15 text-signal-red border border-signal-red/20' : 
                            'bg-primary/10 text-primary border border-primary/20'
                          ]"
                        >
                          <span class="truncate mr-1">{{ t.symbol.startsWith('$') ? (t.side === 'Deposit' ? 'IN' : 'OUT') : t.symbol }}</span>
                          <span class="shrink-0 opacity-80">
                            {{ t.side === 'Buy' || t.side === 'Deposit' ? '+' : '-' }}{{ t.symbol.startsWith('$') ? '$' + Math.round(t.qty) : t.qty }}
                          </span>
                        </div>
                        <div v-if="tradesByDate[d.fullDate].length > 4" class="text-[9px] text-text-secondary font-bold px-2 pt-1">
                          +{{ tradesByDate[d.fullDate].length - 4 }} more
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
                <h3 class="text-sm font-bold uppercase tracking-wider text-text-primary">Day Details</h3>
                <p class="text-xs text-text-secondary mt-1">
                  {{ selectedDay ? new Date(selectedDay).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'Select a date' }}
                </p>
              </div>
              
              <div class="flex-1 overflow-y-auto p-4">
                <div v-if="selectedTrades.length > 0" class="space-y-3">
                  <div 
                    v-for="(t, idx) in selectedTrades" 
                    :key="idx" 
                    class="p-4 rounded-xl border border-black/5 bg-black/[0.01] hover:bg-black/[0.03] transition-all group"
                  >
                    <div class="flex items-start justify-between mb-2">
                      <div class="flex items-center gap-2">
                        <div 
                          class="h-8 w-8 rounded-lg flex items-center justify-center"
                          :class="[
                            t.side === 'Buy' ? 'bg-signal-green/10 text-signal-green' : 
                            t.side === 'Sell' ? 'bg-signal-red/10 text-signal-red' : 
                            'bg-primary/10 text-primary'
                          ]"
                        >
                          <component 
                            :is="t.side === 'Buy' ? ArrowUpRight : t.side === 'Sell' ? ArrowDownRight : DollarSign" 
                            class="h-4 w-4" 
                          />
                        </div>
                        <div>
                          <div class="text-xs font-bold text-text-primary">{{ t.symbol }}</div>
                          <div class="text-[10px] text-text-secondary uppercase tracking-widest">{{ t.side }}</div>
                        </div>
                      </div>
                      <div class="text-right">
                        <div class="text-xs font-bold num" :class="t.side === 'Sell' || t.side === 'Withdrawal' ? 'text-signal-red' : 'text-text-primary'">
                          {{ t.side === 'Sell' || t.side === 'Withdrawal' ? '-' : '' }}{{ t.qty }}
                        </div>
                        <div class="text-[10px] text-text-secondary num">${{ t.price.toLocaleString() }}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else class="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <TrendingUp class="h-8 w-8 mb-3" />
                  <p class="text-xs">No activity recorded for this date.</p>
                </div>
              </div>
              
              <div v-if="selectedTrades.length > 0" class="p-6 border-t border-black/5 bg-black/[0.01]">
                <div class="flex items-center justify-between text-xs font-bold">
                  <span class="text-text-secondary uppercase">Total Turnover</span>
                  <span class="num">${{ selectedTrades.reduce((sum, t) => sum + (t.qty * t.price), 0).toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
