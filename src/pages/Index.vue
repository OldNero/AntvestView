<script setup lang="ts">
import { computed } from 'vue'
import SidebarNav from '../components/ui/SidebarNav.vue'
import HeroBanner from '../components/ui/HeroBanner.vue'
import AssetCard from '../components/ui/AssetCard.vue'
import MainChart from '../components/ui/MainChart.vue'
import StrategyPanel from '../components/ui/StrategyPanel.vue'
import CompactWatchlist from '../components/ui/CompactWatchlist.vue'
import DashboardSkeleton from '../components/ui/DashboardSkeleton.vue'
import { useMarketData } from '../composables/useMarketData'
import { usePortfolio } from '../composables/usePortfolio'

const { loading, error, featured, equityWatchlist, cryptoWatchlist, spyData } = useMarketData()
const { totalValue, holdings, dailyPnLPercent } = usePortfolio()

const dynamicHeroStats = computed(() => [
  {
    label: 'Portfolio Balance',
    value: `$${totalValue.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
    sub: 'Total Net Worth · USD',
    isBalance: true
  },
  {
    label: 'Portfolio Performance',
    value: `${dailyPnLPercent.value > 0 ? '+' : ''}${dailyPnLPercent.value}%`,
    sub: 'Daily Change · vs S&P +0.45%',
    tone: dailyPnLPercent.value >= 0 ? 'up' : 'down',
  },
  {
    label: 'Holdings Count',
    value: holdings.value.length.toString(),
    sub: `${holdings.value.filter(h => h.category === 'Equity').length} equities · ${holdings.value.filter(h => h.category === 'Crypto').length} crypto`,
  },
  {
    label: 'Market Status',
    value: 'Active',
    sub: 'Global exchanges monitored',
  },
])

</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <DashboardSkeleton v-if="loading" />


        <section v-else-if="error" class="flex h-64 items-center justify-center text-signal-red">
          <div>{{ error }}</div>
        </section>

        <template v-else>
          <HeroBanner :stats="dynamicHeroStats" />

          <section>
            <div class="mb-4 flex items-end justify-between">
              <div>
                <h2 class="text-lg font-semibold tracking-tight">Featured assets</h2>
                <p class="mt-1 text-xs text-text-secondary">
                  High-conviction monitors across stocks and crypto
                </p>
              </div>
              <button class="rounded-full bg-text-primary px-4 py-2 text-xs font-medium text-background transition-colors hover:bg-text-primary/90">
                View all
              </button>
            </div>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AssetCard v-for="a in featured" :key="a.symbol" :asset="a" />
            </div>
          </section>

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <!-- Main Content Area -->
            <div class="lg:col-span-3 space-y-6">
              <section>
                <MainChart :data="spyData" />
              </section>

              <section class="grid grid-cols-1 gap-6 md:grid-cols-2">
                <StrategyPanel
                  horizon="Short-Term View"
                  signal="Bullish Momentum"
                  tone="bullish"
                  confidence="High"
                  rationale="Index reclaimed the 20-day moving average on rising volume. Breadth thrust signals a continuation toward prior swing highs near 4,580 if 4,510 holds as support."
                  :metrics="[
                    { label: 'RSI (14)', value: '63.2' },
                    { label: '20D MA', value: '4,512' },
                    { label: 'Resistance', value: '4,580' },
                    { label: 'Support', value: '4,492' },
                  ]"
                />
                <StrategyPanel
                  horizon="Long-Term View"
                  signal="Accumulation Zone"
                  tone="neutral"
                  confidence="Medium"
                  rationale="Macro indicators are mixed: earnings revisions are stable while rate-cut expectations have softened. Posture remains constructive but selective at current valuations."
                  :metrics="[
                    { label: 'P/E (fwd)', value: '21.4x' },
                    { label: '200D MA', value: '4,318' },
                    { label: 'Earnings yield', value: '4.7%' },
                    { label: '10Y yield', value: '4.32%' },
                  ]"
                />
              </section>
            </div>

            <!-- Watchlist 1: Equities -->
            <div class="lg:col-span-1">
              <CompactWatchlist title="Equities" :rows="equityWatchlist" />
            </div>

            <!-- Watchlist 2: Crypto -->
            <div class="lg:col-span-1">
              <CompactWatchlist title="Crypto" :rows="cryptoWatchlist" />
            </div>
          </div>
        </template>

        <footer class="pt-6 pb-10 text-center text-[11px] text-text-secondary">
          Antvest View · Market data is illustrative and provided for monitoring purposes only.
        </footer>
      </main>
    </div>
  </div>
</template>
