<script setup lang="ts">
import { ref, computed } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'
import SignalBadge from './SignalBadge.vue'
import Tooltip from './Tooltip.vue'

defineProps<{
  stats: any[]
}>()

const showBalance = ref(true)
const containerRef = ref<HTMLElement | null>(null)
const mouseX = ref(0)
const mouseY = ref(0)
const spotlightOpacity = ref(0)

const handleMouseMove = (e: MouseEvent) => {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  mouseX.value = e.clientX - rect.left
  mouseY.value = e.clientY - rect.top
  spotlightOpacity.value = 1
}

const handleMouseLeave = () => {
  spotlightOpacity.value = 0
}

function fmtDuration(minutes: number) {
  const d = Math.floor(minutes / 1440)
  const h = Math.floor((minutes % 1440) / 60)
  const m = minutes % 60
  
  const parts = []
  if (d > 0) parts.push(`${d}d`)
  if (h > 0) parts.push(`${h}h`)
  if (m > 0 || parts.length === 0) parts.push(`${m}m`)
  
  return parts.join(' ')
}

// Market Status Logic
const marketInfo = computed(() => {
  const now = new Date()
  const etTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }))
  const day = etTime.getDay()
  const hours = etTime.getHours()
  const minutes = etTime.getMinutes()
  const timeInMinutes = hours * 60 + minutes

  const isWeekend = day === 0 || day === 6
  
  if (isWeekend) {
    // Calculate minutes until Monday 4:00 AM
    let daysUntilMonday = day === 0 ? 1 : 2
    const totalMinutes = (daysUntilMonday * 1440) + (4 * 60) - timeInMinutes
    return {
      status: 'Market Closed',
      tooltip: `Market opens in ${fmtDuration(totalMinutes)}`
    }
  }

  // Market hours: 9:30 AM (570 min) to 4:00 PM (960 min)
  if (timeInMinutes >= 570 && timeInMinutes < 960) {
    const remaining = 960 - timeInMinutes
    return {
      status: 'Market Open',
      tooltip: `Closes in ${fmtDuration(remaining)}`
    }
  } 
  // Pre-market: 4:00 AM (240 min) to 9:30 AM (570 min)
  else if (timeInMinutes >= 240 && timeInMinutes < 570) {
    const remaining = 570 - timeInMinutes
    return {
      status: 'Pre-market Open',
      tooltip: `Market opens in ${fmtDuration(remaining)}`
    }
  }
  else {
    // After hours or early morning
    const remaining = timeInMinutes >= 960 
      ? (1440 - timeInMinutes) + 240 // Time until tomorrow 4:00 AM
      : 240 - timeInMinutes
    
    return {
      status: 'Market Closed',
      tooltip: `Market opens in ${fmtDuration(remaining)}`
    }
  }
})
</script>

<template>
  <section 
    ref="containerRef"
    @mousemove="handleMouseMove"
    @mouseleave="handleMouseLeave"
    class="hero-panel relative overflow-hidden px-8 py-8 animate-fade-in group/hero"
  >
    <!-- Spotlight Effect Overlay -->
    <div 
      class="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0"
      :style="{
        opacity: spotlightOpacity,
        background: `radial-gradient(800px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,0.08), transparent 40%)`
      }"
    />

    <div class="relative z-10 flex flex-wrap items-start justify-between gap-6">
      <div class="flex items-center gap-4">
        <div class="grid h-12 w-12 place-items-center rounded-xl bg-black/20 text-on-dark">
          <span class="text-lg font-semibold">◈</span>
        </div>
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-on-dark">
            Global Market Overview
          </h1>
          <div class="mt-1 flex items-center gap-2 text-xs text-on-dark/70">
            <Tooltip :text="marketInfo.tooltip">
              <span 
                class="rounded-full bg-white/10 px-2.5 py-0.5 cursor-help transition-colors hover:bg-white/20"
              >
                {{ marketInfo.status }}
              </span>
            </Tooltip>
            <span>Last updated 2s ago</span>
          </div>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button class="rounded-full border border-white/20 px-4 py-2 text-xs text-on-dark hover:bg-white/10 transition-colors">
          Compare benchmark
        </button>
        <button class="rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-text-primary hover:bg-white transition-colors">
          View report
        </button>
      </div>
    </div>

    <div class="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
      <div v-for="s in stats" :key="s.label" class="border-l border-white/15 pl-5 first:border-l-0 first:pl-0">
        <div class="flex items-center gap-2 text-xs uppercase tracking-wider text-on-dark/70">
          <span>{{ s.label }}</span>
          <button 
            v-if="s.isBalance" 
            @click="showBalance = !showBalance"
            class="text-on-dark/50 hover:text-on-dark transition-colors"
          >
            <component :is="showBalance ? Eye : EyeOff" class="h-3 w-3" />
          </button>
        </div>
        <div class="mt-3 flex items-baseline gap-2">
          <span class="text-[44px] font-light leading-none text-on-dark num tracking-tight">
            <template v-if="s.isBalance && !showBalance">
              $ ••••••••
            </template>
            <template v-else>
              {{ s.value }}
            </template>
          </span>
          <SignalBadge v-if="s.tone" :value="s.tone === 'up' ? 0.01 : -0.01" class="!bg-white/15 !text-on-dark" :show-icon="true" />
        </div>
        <div class="mt-2 text-xs text-on-dark/70 num">{{ s.sub }}</div>
      </div>
    </div>
  </section>
</template>
