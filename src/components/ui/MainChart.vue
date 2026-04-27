<script setup lang="ts">
import { ref, computed } from 'vue'
import SignalBadge from './SignalBadge.vue'

const TF = ['1D', '1W', '1M', '3M', '1Y', 'ALL'] as const
type Tf = (typeof TF)[number]

const props = defineProps<{
  data: number[]
}>()

// Since we receive real daily data (approx 100 days max from free AV endpoint), we can slice based on tf
function getSlicedData(tf: Tf): number[] {
  if (props.data.length === 0) return []
  
  const counts: Record<Tf, number> = { '1D': 1, '1W': 5, '1M': 21, '3M': 63, '1Y': 252, ALL: 999 }
  const needed = counts[tf]
  return props.data.slice(-needed)
}

function tickLabel(tf: Tf, i: number, total: number): string {
  const frac = i / (total - 1)
  if (tf === '1D') {
    const hours = ['09:30', '11:00', '12:30', '14:00', '15:30', '16:00']
    return hours[i] ?? ''
  }
  if (tf === '1W') {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Now']
    return days[i] ?? ''
  }
  if (tf === '1M') {
    return `${Math.round(1 + frac * 29)}d`
  }
  if (tf === '3M') {
    const m = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
    return m[i] ?? ''
  }
  if (tf === '1Y') {
    const m = ['May', 'Jul', 'Sep', 'Nov', 'Jan', 'Apr']
    return m[i] ?? ''
  }
  const y = ["'19", "'20", "'21", "'22", "'23", "'24"]
  return y[i] ?? ''
}

const tf = ref<Tf>('1M')
const data = computed(() => {
  const sliced = getSlicedData(tf.value)
  if (sliced.length === 0) return [4180, 4180]
  if (sliced.length === 1) return [sliced[0], sliced[0]]
  return sliced
})

const W = 880
const H = 280
const PAD_L = 8
const PAD_R = 48
const PAD_T = 16
const PAD_B = 28

const min = computed(() => Math.min(...data.value))
const max = computed(() => Math.max(...data.value))
const range = computed(() => max.value - min.value || 1)
const innerW = W - PAD_L - PAD_R
const innerH = H - PAD_T - PAD_B
const stepX = computed(() => innerW / (data.value.length - 1))

const points = computed(() => data.value.map((v, i) => {
  const x = PAD_L + i * stepX.value
  const y = PAD_T + (1 - (v - min.value) / range.value) * innerH
  return [x, y] as const
}))

const paths = computed(() => {
  const path = points.value.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ')
  const area = `${path} L${PAD_L + innerW},${PAD_T + innerH} L${PAD_L},${PAD_T + innerH} Z`
  return { path, area }
})

const gridY = 5
const yLabels = computed(() => Array.from({ length: gridY }, (_, i) => {
  const v = max.value - (range.value * i) / (gridY - 1)
  return { y: PAD_T + (i * innerH) / (gridY - 1), v }
}))

const xTickCount = 6
const xLabels = computed(() => Array.from({ length: xTickCount }, (_, i) => {
  const idx = Math.round(((data.value.length - 1) * i) / (xTickCount - 1))
  return { x: PAD_L + idx * stepX.value, label: tickLabel(tf.value, i, xTickCount) }
}))

const last = computed(() => data.value[data.value.length - 1])
const first = computed(() => data.value[0])
const change = computed(() => ((last.value - first.value) / first.value) * 100)
</script>

<template>
  <div class="panel p-6 animate-fade-in">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 text-xs text-text-secondary">
          <span class="font-medium text-text-primary">SPX</span>
          <span>· S&P 500 Index</span>
        </div>
        <div class="mt-2 flex items-baseline gap-3">
          <span class="text-[44px] font-light leading-none num">
            {{ last.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 }) }}
          </span>
          <SignalBadge :value="Number(change.toFixed(2))" />
          <span class="text-xs text-text-secondary num">
            {{ (last - first >= 0 ? "+" : "") }}
            {{ (last - first).toFixed(2) }} pts
          </span>
        </div>
      </div>
      <div class="flex items-center gap-4 text-xs">
        <div class="flex items-center gap-3 text-text-secondary">
          <button class="hover:text-text-primary">Indicators</button>
          <button class="hover:text-text-primary">Compare</button>
          <button class="hover:text-text-primary">Screenshot</button>
        </div>
        <span class="h-4 w-px bg-black/10" />
        <div class="flex items-center gap-1">
          <button
            v-for="t in TF"
            :key="t"
            @click="tf = t"
            class="rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors"
            :class="tf === t ? 'bg-text-primary text-background' : 'text-text-secondary hover:text-text-primary'"
          >
            {{ t }}
          </button>
        </div>
      </div>
    </div>

    <div class="mt-6">
      <svg :viewBox="`0 0 ${W} ${H}`" class="h-[280px] w-full">
        <defs>
          <linearGradient id="mainArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--color-signal-green)" stop-opacity="0.18" />
            <stop offset="100%" stop-color="var(--color-signal-green)" stop-opacity="0" />
          </linearGradient>
        </defs>

        <g v-for="(g, i) in yLabels" :key="'y'+i">
          <line
            :x1="PAD_L"
            :x2="PAD_L + innerW"
            :y1="g.y"
            :y2="g.y"
            stroke="rgba(0,0,0,0.05)"
            stroke-width="1"
          />
          <text
            :x="PAD_L + innerW + 6"
            :y="g.y + 3"
            font-size="10"
            fill="var(--color-text-secondary)"
          >
            {{ g.v.toFixed(0) }}
          </text>
        </g>

        <path :d="paths.area" fill="url(#mainArea)" />
        <path
          :d="paths.path"
          fill="none"
          stroke="var(--color-signal-green)"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        />

        <text
          v-for="(t, i) in xLabels"
          :key="'x'+i"
          :x="t.x"
          :y="H - 8"
          font-size="10"
          fill="var(--color-text-secondary)"
          text-anchor="middle"
        >
          {{ t.label }}
        </text>

        <!-- Last point marker -->
        <circle
          v-if="points.length"
          :cx="points[points.length - 1][0]"
          :cy="points[points.length - 1][1]"
          r="3.5"
          fill="var(--color-signal-green)"
        />
      </svg>
    </div>
  </div>
</template>
