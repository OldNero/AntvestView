<script setup lang="ts">
import { watch, onMounted } from 'vue'
import { useAuth } from './composables/useAuth'
import { useMarketData } from './composables/useMarketData'
import { useAlerts } from './composables/useAlerts'
import { useToasts } from './composables/useToasts'
import CommandPalette from './components/ui/CommandPalette.vue'
import ToastContainer from './components/ui/ToastContainer.vue'

const { user } = useAuth()
const { equityWatchlist, cryptoWatchlist } = useMarketData()
const { checkAlerts } = useAlerts()
const { addToast } = useToasts()

// Sync Compact Mode
watch(() => user.value?.preferences.compactView, (isCompact) => {
  if (isCompact) {
    document.body.classList.add('compact')
  } else {
    document.body.classList.remove('compact')
  }
}, { immediate: true })

// Sync Theme
watch(() => user.value?.preferences.theme, (theme) => {
  if (!theme) return
  
  const applyTheme = (t: 'dark' | 'light') => {
    if (t === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  if (theme === 'system') {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    applyTheme(isDark ? 'dark' : 'light')
  } else {
    applyTheme(theme)
  }
}, { immediate: true })

// Watchdog: Check alerts whenever market data updates
watch([equityWatchlist, cryptoWatchlist], () => {
  const prices: Record<string, number> = {}
  equityWatchlist.value.forEach(a => prices[a.symbol] = a.price)
  cryptoWatchlist.value.forEach(a => prices[a.symbol] = a.price)
  
  const triggered = checkAlerts(prices)
  triggered.forEach(alert => {
    addToast(
      'Price Alert Triggered', 
      `${alert.symbol} has crossed your target price of $${alert.targetPrice.toLocaleString()}.`,
      'alert'
    )
  })
}, { deep: true })

onMounted(() => {
  if (user.value?.preferences.compactView) {
    document.body.classList.add('compact')
  }
})
</script>

<template>
  <router-view />
  <CommandPalette />
  <ToastContainer />
</template>

