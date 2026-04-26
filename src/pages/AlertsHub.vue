<script setup lang="ts">
import { computed } from 'vue'
import SidebarNav from '../components/ui/SidebarNav.vue'
import { useAlerts } from '../composables/useAlerts'
import { Bell, Trash2, TrendingUp, TrendingDown, Clock, CheckCircle2, AlertCircle } from 'lucide-vue-next'

const { alerts, removeAlert } = useAlerts()

const activeAlerts = computed(() => alerts.value.filter(a => a.status === 'active').sort((a, b) => b.createdAt - a.createdAt))
const triggeredAlerts = computed(() => alerts.value.filter(a => a.status === 'triggered').sort((a, b) => b.createdAt - a.createdAt))

const formatTime = (ts: number) => {
  return new Date(ts).toLocaleString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const clearHistory = () => {
  triggeredAlerts.value.forEach(a => removeAlert(a.id))
}
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <!-- Header -->
        <div class="flex items-end justify-between">
          <div>
            <h1 class="text-3xl font-bold tracking-tight">Alerts Management</h1>
            <p class="mt-1 text-sm text-text-secondary">Monitor and manage your price triggers across global markets.</p>
          </div>
          <button 
            v-if="triggeredAlerts.length > 0"
            @click="clearHistory"
            class="text-xs font-medium text-text-secondary hover:text-signal-red transition-colors flex items-center gap-2"
          >
            <Trash2 class="h-3.5 w-3.5" />
            Clear history
          </button>
        </div>

        <!-- Quick Stats -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="panel p-6">
            <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Active Monitors</div>
            <div class="text-3xl font-light num">{{ activeAlerts.length }}</div>
          </div>
          <div class="panel p-6">
            <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Triggered Today</div>
            <div class="text-3xl font-light num text-signal-green">
              {{ triggeredAlerts.filter(a => new Date(a.createdAt).toDateString() === new Date().toDateString()).length }}
            </div>
          </div>
          <div class="panel p-6">
            <div class="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Total Created</div>
            <div class="text-3xl font-light num text-text-secondary">{{ alerts.length }}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <!-- Active Alerts -->
          <div class="panel overflow-hidden">
            <div class="border-b border-black/5 p-6 bg-black/[0.01]">
              <div class="flex items-center gap-2">
                <Clock class="h-4 w-4 text-primary" />
                <h2 class="text-sm font-semibold uppercase tracking-wider">Active Alerts</h2>
              </div>
            </div>
            
            <div class="divide-y divide-black/5">
              <div v-if="activeAlerts.length === 0" class="p-12 text-center">
                <div class="grid h-12 w-12 place-items-center rounded-full bg-black/5 mx-auto mb-4 text-text-secondary opacity-40">
                  <Bell class="h-6 w-6" />
                </div>
                <p class="text-sm text-text-secondary">No active alerts configured.</p>
                <router-link to="/" class="mt-4 inline-block text-xs font-bold text-primary hover:underline">Go to Dashboard</router-link>
              </div>

              <div 
                v-for="alert in activeAlerts" 
                :key="alert.id"
                class="flex items-center justify-between p-6 hover:bg-black/[0.01] transition-colors group"
              >
                <div class="flex items-center gap-6">
                  <div class="leading-tight">
                    <div class="text-lg font-bold">{{ alert.symbol }}</div>
                    <div class="text-[10px] text-text-secondary uppercase tracking-widest">{{ formatTime(alert.createdAt) }}</div>
                  </div>
                  <div class="flex items-center gap-3 border-l border-black/10 pl-6">
                    <div 
                      class="grid h-8 w-8 place-items-center rounded-lg"
                      :class="alert.type === 'above' ? 'bg-signal-green/10 text-signal-green' : 'bg-signal-red/10 text-signal-red'"
                    >
                      <component :is="alert.type === 'above' ? TrendingUp : TrendingDown" class="h-4 w-4" />
                    </div>
                    <div class="leading-tight">
                      <div class="text-xs text-text-secondary">Target Price</div>
                      <div class="text-sm font-semibold num">${{ alert.targetPrice.toLocaleString() }}</div>
                    </div>
                  </div>
                </div>
                <button 
                  @click="removeAlert(alert.id)"
                  class="h-9 w-9 grid place-items-center rounded-lg text-text-secondary hover:bg-signal-red/10 hover:text-signal-red transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Alert History -->
          <div class="panel overflow-hidden">
            <div class="border-b border-black/5 p-6 bg-black/[0.01]">
              <div class="flex items-center gap-2">
                <CheckCircle2 class="h-4 w-4 text-signal-green" />
                <h2 class="text-sm font-semibold uppercase tracking-wider">Trigger History</h2>
              </div>
            </div>

            <div class="divide-y divide-black/5">
              <div v-if="triggeredAlerts.length === 0" class="p-12 text-center">
                <p class="text-sm text-text-secondary">No triggered alerts in history.</p>
              </div>

              <div 
                v-for="alert in triggeredAlerts" 
                :key="alert.id"
                class="flex items-center justify-between p-6 bg-signal-green/[0.01]"
              >
                <div class="flex items-center gap-6">
                  <div class="leading-tight opacity-60">
                    <div class="text-lg font-bold">{{ alert.symbol }}</div>
                    <div class="text-[10px] text-text-secondary uppercase tracking-widest">{{ formatTime(alert.createdAt) }}</div>
                  </div>
                  <div class="flex items-center gap-3 border-l border-black/10 pl-6">
                    <div class="flex items-center gap-2 text-signal-green font-bold text-xs uppercase tracking-widest">
                      <AlertCircle class="h-3.5 w-3.5" />
                      Triggered
                    </div>
                    <div class="leading-tight">
                      <div class="text-xs text-text-secondary line-through opacity-40">Target ${{ alert.targetPrice.toLocaleString() }}</div>
                      <div class="text-sm font-bold text-text-primary num">HIT</div>
                    </div>
                  </div>
                </div>
                <button 
                  @click="removeAlert(alert.id)"
                  class="h-9 w-9 grid place-items-center rounded-lg text-text-secondary hover:text-signal-red transition-all"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
