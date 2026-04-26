<script setup lang="ts">
import { useRouter } from 'vue-router'
import Sparkline from './Sparkline.vue'
import SignalBadge from './SignalBadge.vue'

export interface Asset {
  symbol: string
  name: string
  price: number
  change: number
  marketCap: string
  series: number[]
  logoColor: string
  glyph: string
}

const props = defineProps<{
  asset: Asset
}>()

const router = useRouter()
const navigate = () => {
  router.push(`/asset/${props.asset.symbol}`)
}

function formatPrice(p: number) {
  if (p >= 1000) return p.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
  return p.toFixed(2)
}
</script>

<template>
  <div 
    @click="navigate"
    class="panel group p-5 transition-all hover:shadow-panel-hover cursor-pointer hover:border-primary/20"
  >
    <div class="flex items-start justify-between">
      <div class="flex items-center gap-3">
        <div class="leading-tight">
          <div class="text-sm font-semibold tracking-tight">{{ asset.symbol }}</div>
          <div class="text-xs text-text-secondary">{{ asset.name }}</div>
        </div>
      </div>
    </div>

    <div class="mt-4 flex items-end justify-between gap-2">
      <div>
        <div class="text-3xl font-light tracking-tight num">
          ${{ formatPrice(asset.price) }}
        </div>
        <div class="mt-1 flex items-center gap-2">
          <SignalBadge :value="asset.change" />
          <span class="text-[11px] text-text-secondary num">MCap {{ asset.marketCap }}</span>
        </div>
      </div>
      <Sparkline :data="asset.series" :positive="asset.change >= 0" :width="110" :height="44" />
    </div>
  </div>
</template>
