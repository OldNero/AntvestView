<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, ArrowRight, LayoutDashboard, BarChart3, PieChart, Bell, Settings, TrendingUp, Zap } from 'lucide-vue-next'

const router = useRouter()
const isOpen = ref(false)
const query = ref('')
const selectedIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

interface CommandItem {
  id: string
  label: string
  description: string
  category: 'Navigation' | 'Asset' | 'Action'
  icon: any
  action: () => void
}

const navigationItems: CommandItem[] = [
  { id: 'nav-dashboard', label: 'Dashboard', description: 'Market overview & watchlists', category: 'Navigation', icon: LayoutDashboard, action: () => go('/') },
  { id: 'nav-analysis', label: 'Portfolio Analysis', description: 'Holdings, heatmap & risk metrics', category: 'Navigation', icon: PieChart, action: () => go('/analysis') },
  { id: 'nav-alerts', label: 'Alerts Hub', description: 'Manage price triggers', category: 'Navigation', icon: Bell, action: () => go('/alerts') },
  { id: 'nav-screener', label: 'Market Screener', description: 'Top gainers, losers & volatility', category: 'Navigation', icon: BarChart3, action: () => go('/markets') },
  { id: 'nav-settings', label: 'Settings', description: 'Profile & preferences', category: 'Navigation', icon: Settings, action: () => go('/settings') },
]

const assetItems: CommandItem[] = [
  { id: 'asset-aapl', label: 'AAPL', description: 'Apple Inc.', category: 'Asset', icon: TrendingUp, action: () => go('/asset/AAPL') },
  { id: 'asset-nvda', label: 'NVDA', description: 'NVIDIA Corp.', category: 'Asset', icon: TrendingUp, action: () => go('/asset/NVDA') },
  { id: 'asset-msft', label: 'MSFT', description: 'Microsoft Corp.', category: 'Asset', icon: TrendingUp, action: () => go('/asset/MSFT') },
  { id: 'asset-googl', label: 'GOOGL', description: 'Alphabet Inc.', category: 'Asset', icon: TrendingUp, action: () => go('/asset/GOOGL') },
  { id: 'asset-amzn', label: 'AMZN', description: 'Amazon.com', category: 'Asset', icon: TrendingUp, action: () => go('/asset/AMZN') },
  { id: 'asset-btc', label: 'BTC', description: 'Bitcoin', category: 'Asset', icon: Zap, action: () => go('/asset/BTC') },
  { id: 'asset-eth', label: 'ETH', description: 'Ethereum', category: 'Asset', icon: Zap, action: () => go('/asset/ETH') },
  { id: 'asset-sol', label: 'SOL', description: 'Solana', category: 'Asset', icon: Zap, action: () => go('/asset/SOL') },
  { id: 'asset-spy', label: 'SPY', description: 'SPDR S&P 500 ETF', category: 'Asset', icon: TrendingUp, action: () => go('/asset/SPY') },
  { id: 'asset-qqq', label: 'QQQ', description: 'Invesco QQQ Trust', category: 'Asset', icon: TrendingUp, action: () => go('/asset/QQQ') },
]

const allItems = [...navigationItems, ...assetItems]

const filtered = computed(() => {
  if (!query.value) return allItems.slice(0, 8)
  const q = query.value.toLowerCase()
  return allItems.filter(item => 
    item.label.toLowerCase().includes(q) || 
    item.description.toLowerCase().includes(q)
  ).slice(0, 8)
})

const groupedResults = computed(() => {
  const groups: Record<string, CommandItem[]> = {}
  filtered.value.forEach(item => {
    if (!groups[item.category]) groups[item.category] = []
    groups[item.category].push(item)
  })
  return groups
})

watch(filtered, () => {
  selectedIndex.value = 0
})

function go(path: string) {
  isOpen.value = false
  query.value = ''
  router.push(path)
}

function open() {
  isOpen.value = true
  setTimeout(() => inputRef.value?.focus(), 50)
}

function close() {
  isOpen.value = false
  query.value = ''
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    selectedIndex.value = Math.min(selectedIndex.value + 1, filtered.value.length - 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    filtered.value[selectedIndex.value]?.action()
  } else if (e.key === 'Escape') {
    close()
  }
}

function handleGlobalKeyDown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    if (isOpen.value) close()
    else open()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeyDown)
})

defineExpose({ open })
</script>

<template>
  <Teleport to="body">
    <Transition name="palette">
      <div v-if="isOpen" class="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]" @click.self="close">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="close" />
        
        <div class="relative w-full max-w-xl rounded bg-surface shadow-2xl overflow-hidden border border-black/10" style="border-radius: 2px;">
          <!-- Input -->
          <div class="flex items-center gap-3 border-b border-black/5 px-5">
            <Search class="h-5 w-5 text-text-secondary shrink-0" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              placeholder="Search assets, pages, or actions..."
              class="flex-1 bg-transparent py-4 text-base font-light focus:outline-none placeholder:text-text-secondary/50"
              @keydown="handleKeyDown"
            />
            <kbd class="hidden sm:flex items-center gap-1 rounded bg-black/5 px-2 py-1 text-[10px] font-bold text-text-secondary">
              ESC
            </kbd>
          </div>

          <!-- Results -->
          <div class="max-h-[360px] overflow-y-auto py-2">
            <div v-if="filtered.length === 0" class="px-5 py-8 text-center text-sm text-text-secondary">
              No results for "<span class="font-bold">{{ query }}</span>"
            </div>

            <template v-for="(items, category) in groupedResults" :key="category">
              <div class="px-5 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-text-secondary">{{ category }}</div>
              <button
                v-for="item in items"
                :key="item.id"

                @click="item.action()"
                @mouseenter="selectedIndex = allItems.indexOf(item)"
                class="flex w-full items-center gap-4 px-5 py-3 text-left transition-colors"
                :class="filtered[selectedIndex]?.id === item.id ? 'bg-primary/5 text-primary' : 'text-text-primary hover:bg-black/[0.02]'"
              >
                <div 
                  class="grid h-9 w-9 shrink-0 place-items-center rounded-lg transition-colors"
                  :class="filtered[selectedIndex]?.id === item.id ? 'bg-primary/10' : 'bg-black/5'"
                >
                  <component :is="item.icon" class="h-4 w-4" />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-semibold">{{ item.label }}</div>
                  <div class="text-xs text-text-secondary truncate">{{ item.description }}</div>
                </div>
                <ArrowRight class="h-4 w-4 opacity-0 transition-opacity" :class="filtered[selectedIndex]?.id === item.id ? 'opacity-40' : ''" />
              </button>
            </template>
          </div>

          <!-- Footer -->
          <div class="border-t border-black/5 px-5 py-3 flex items-center justify-between text-[10px] text-text-secondary">
            <div class="flex items-center gap-4">
              <span class="flex items-center gap-1"><kbd class="rounded bg-black/5 px-1.5 py-0.5 font-bold">↑↓</kbd> Navigate</span>
              <span class="flex items-center gap-1"><kbd class="rounded bg-black/5 px-1.5 py-0.5 font-bold">⏎</kbd> Open</span>
              <span class="flex items-center gap-1"><kbd class="rounded bg-black/5 px-1.5 py-0.5 font-bold">Esc</kbd> Close</span>
            </div>
            <span class="uppercase tracking-widest font-bold opacity-40">Antvest Terminal</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.palette-enter-active,
.palette-leave-active {
  transition: all 0.15s ease;
}
.palette-enter-from,
.palette-leave-to {
  opacity: 0;
  transform: scale(0.98) translateY(-8px);
}
</style>
