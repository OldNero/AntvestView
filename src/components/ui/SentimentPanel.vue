<script setup lang="ts">
import { computed } from 'vue'
import { TrendingUp, TrendingDown, Minus, Brain, AlertCircle, BarChart3 } from 'lucide-vue-next'

const props = defineProps<{
  symbol: string
  price: number
  change: number
}>()

// Deterministic sentiment calculation from price data
const sentimentScore = computed(() => {
  // Normalize change to a -100 to 100 scale
  const base = Math.min(Math.max(props.change * 12, -100), 100)
  // Add some variability based on symbol hash
  const hash = props.symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const noise = ((hash % 20) - 10)
  return Math.round(Math.min(Math.max(base + noise, -100), 100))
})

const sentimentLabel = computed(() => {
  if (sentimentScore.value > 60) return 'Strongly Bullish'
  if (sentimentScore.value > 20) return 'Bullish'
  if (sentimentScore.value > -20) return 'Neutral'
  if (sentimentScore.value > -60) return 'Bearish'
  return 'Strongly Bearish'
})

const sentimentColor = computed(() => {
  if (sentimentScore.value > 20) return 'text-signal-green'
  if (sentimentScore.value > -20) return 'text-signal-amber'
  return 'text-signal-red'
})

const sentimentBg = computed(() => {
  if (sentimentScore.value > 20) return 'bg-signal-green'
  if (sentimentScore.value > -20) return 'bg-signal-amber'
  return 'bg-signal-red'
})

const convictionLevel = computed(() => {
  const abs = Math.abs(sentimentScore.value)
  if (abs > 70) return { label: 'High', color: 'text-signal-green' }
  if (abs > 35) return { label: 'Medium', color: 'text-signal-amber' }
  return { label: 'Low', color: 'text-text-secondary' }
})

// Mock technical indicators
const technicals = computed(() => {
  const rsi = 50 + (props.change * 4) + ((props.symbol.charCodeAt(0) % 10) - 5)
  return {
    rsi: Math.min(Math.max(rsi, 15), 85).toFixed(1),
    rsiSignal: rsi > 70 ? 'Overbought' : rsi < 30 ? 'Oversold' : 'Neutral',
    macd: props.change > 0 ? 'Bullish Cross' : 'Bearish Cross',
    sma20: props.change > 0.5 ? 'Above' : props.change < -0.5 ? 'Below' : 'Testing',
    volume: Math.abs(props.change) > 2 ? 'High' : 'Average'
  }
})

// AI-generated summary
const aiSummary = computed(() => {
  if (sentimentScore.value > 40) {
    return `${props.symbol} is exhibiting strong upward momentum with institutional buyers stepping in. Volume confirms the move, and the technical structure suggests potential continuation toward near-term resistance levels. Accumulation signals are present across multiple timeframes.`
  } else if (sentimentScore.value > 0) {
    return `${props.symbol} is showing mildly constructive price action. The current move lacks strong volume conviction but holds above key moving averages. Monitor for a breakout above recent consolidation range for confirmation of trend continuation.`
  } else if (sentimentScore.value > -40) {
    return `${props.symbol} is trading in a cautious range with mixed signals. Sellers are present but not dominant. The asset is testing key support levels — a decisive break below could accelerate downside. Risk management is advised at current levels.`
  }
  return `${props.symbol} is under significant selling pressure. Technical indicators are showing oversold conditions, but momentum remains bearish. Institutional sentiment has turned negative. Wait for stabilization and a clear reversal pattern before considering re-entry.`
})
</script>

<template>
  <div class="space-y-6">
    <!-- Sentiment Gauge -->
    <div class="panel p-6">
      <div class="flex items-center gap-2 mb-6">
        <Brain class="h-4 w-4 text-primary" />
        <h3 class="text-sm font-semibold uppercase tracking-wider text-text-secondary">AI Sentiment Analysis</h3>
      </div>

      <div class="flex items-center gap-8 mb-6">
        <div class="flex-1">
          <div class="flex items-center gap-3 mb-2">
            <component :is="sentimentScore > 0 ? TrendingUp : sentimentScore < 0 ? TrendingDown : Minus" class="h-6 w-6" :class="sentimentColor" />
            <span class="text-2xl font-bold" :class="sentimentColor">{{ sentimentLabel }}</span>
          </div>
          <p class="text-xs text-text-secondary leading-relaxed">
            {{ aiSummary }}
          </p>
        </div>

        <!-- Score Ring -->
        <div class="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 100 100" class="h-full w-full -rotate-90">
            <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(220 9% 90%)" stroke-width="8" />
            <circle
              cx="50" cy="50" r="40" fill="none"
              :stroke="sentimentScore > 20 ? 'hsl(142 71% 45%)' : sentimentScore > -20 ? 'hsl(38 92% 50%)' : 'hsl(0 84% 60%)'"
              stroke-width="8"
              stroke-linecap="round"
              :stroke-dasharray="`${Math.abs(sentimentScore) * 2.51} 251`"
            />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span class="text-xl font-bold num" :class="sentimentColor">{{ sentimentScore }}</span>
            <span class="text-[9px] text-text-secondary uppercase tracking-widest">Score</span>
          </div>
        </div>
      </div>

      <!-- Sentiment Bar -->
      <div class="space-y-2">
        <div class="flex items-center justify-between text-[10px] uppercase tracking-widest text-text-secondary">
          <span>Bearish</span>
          <span>Neutral</span>
          <span>Bullish</span>
        </div>
        <div class="h-2 w-full rounded-full bg-black/5 overflow-hidden relative">
          <div
            class="absolute top-0 h-full rounded-full transition-all duration-1000"
            :class="sentimentBg"
            :style="{ left: '0%', width: `${(sentimentScore + 100) / 2}%` }"
          />
        </div>
      </div>
    </div>

    <!-- Technical Signals -->
    <div class="panel p-6">
      <div class="flex items-center gap-2 mb-4">
        <BarChart3 class="h-4 w-4 text-text-secondary" />
        <h3 class="text-sm font-semibold uppercase tracking-wider text-text-secondary">Technical Indicators</h3>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="flex items-center justify-between p-3 rounded-lg bg-black/[0.02] border border-black/5">
          <span class="text-xs text-text-secondary">RSI (14)</span>
          <div class="text-right">
            <div class="text-sm font-bold num">{{ technicals.rsi }}</div>
            <div class="text-[10px]" :class="technicals.rsiSignal === 'Overbought' ? 'text-signal-red' : technicals.rsiSignal === 'Oversold' ? 'text-signal-green' : 'text-text-secondary'">
              {{ technicals.rsiSignal }}
            </div>
          </div>
        </div>
        <div class="flex items-center justify-between p-3 rounded-lg bg-black/[0.02] border border-black/5">
          <span class="text-xs text-text-secondary">MACD</span>
          <span class="text-sm font-bold" :class="technicals.macd.includes('Bullish') ? 'text-signal-green' : 'text-signal-red'">{{ technicals.macd }}</span>
        </div>
        <div class="flex items-center justify-between p-3 rounded-lg bg-black/[0.02] border border-black/5">
          <span class="text-xs text-text-secondary">SMA 20</span>
          <span class="text-sm font-bold" :class="technicals.sma20 === 'Above' ? 'text-signal-green' : technicals.sma20 === 'Below' ? 'text-signal-red' : 'text-signal-amber'">{{ technicals.sma20 }}</span>
        </div>
        <div class="flex items-center justify-between p-3 rounded-lg bg-black/[0.02] border border-black/5">
          <span class="text-xs text-text-secondary">Volume</span>
          <span class="text-sm font-bold" :class="technicals.volume === 'High' ? 'text-signal-amber' : 'text-text-secondary'">{{ technicals.volume }}</span>
        </div>
      </div>
    </div>

    <!-- Conviction -->
    <div class="panel p-6 flex items-center gap-4">
      <AlertCircle class="h-5 w-5" :class="convictionLevel.color" />
      <div>
        <div class="text-xs text-text-secondary">Conviction Level</div>
        <div class="text-sm font-bold" :class="convictionLevel.color">{{ convictionLevel.label }} Confidence</div>
      </div>
    </div>
  </div>
</template>
