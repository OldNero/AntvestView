<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Search, 
  LayoutDashboard, 
  BarChart3, 
  PieChart, 
  Zap, 
  BellRing, 
  Brain, 
  Calendar as CalendarIcon, 
  Settings, 
  LogOut,
  Sun,
  Moon,
  Monitor,
  Maximize2,
  Minimize2
} from 'lucide-vue-next'
import { useAlerts, type MarketAlert } from '../../composables/useAlerts'
import { useAuth } from '../../composables/useAuth'

const { alerts } = useAlerts()
const { user, logout, updateProfile } = useAuth()
const router = useRouter()

const toggleCompact = () => {
  if (!user.value) return
  updateProfile({
    preferences: {
      ...user.value.preferences,
      compactView: !user.value.preferences.compactView
    }
  })
}

const setTheme = (theme: 'light' | 'dark' | 'system') => {
  if (!user.value) return
  updateProfile({
    preferences: {
      ...user.value.preferences,
      theme
    }
  })
}

const activeAlertsCount = computed(() => alerts.value.filter((a: MarketAlert) => a.status === 'active').length)

const handleLogout = () => {
  logout()
  router.push('/auth')
}


const items = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Portfolio', icon: PieChart, path: '/analysis' },
  { name: 'Markets', icon: BarChart3, path: '/markets' },
  { name: 'Strategy', icon: Zap, path: '/strategy' },
  { name: 'Alerts', icon: BellRing, path: '/alerts' },
  { name: 'Tendencies', icon: Brain, path: '/tendencies' },
  { name: 'Calendar', icon: CalendarIcon, path: '/calendar' },
]
</script>

<template>
  <aside class="hero-panel sticky top-6 flex h-[calc(100vh-48px)] w-64 flex-col overflow-hidden px-4 py-8">
    <!-- Brand -->
    <router-link to="/" class="flex items-center gap-3 px-2 transition-opacity hover:opacity-80">
      <img src="/ant-logo.svg" class="h-8 w-8" alt="Antvest Logo" />
      <div class="leading-tight">
        <span class="block text-lg font-semibold tracking-tight text-on-dark">Antvest</span>
        <span class="block text-[10px] uppercase tracking-widest text-on-dark/40">Analyst View</span>
      </div>
    </router-link>

    <!-- Search -->
    <div class="mt-10 px-2">
      <div class="relative group">
        <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-dark/40 group-focus-within:text-on-dark transition-colors" />
        <input 
          type="text" 
          placeholder="Search markets..." 
          class="w-full rounded-lg bg-white/10 py-2 pl-10 pr-4 text-xs text-on-dark placeholder:text-on-dark/30 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
        />
      </div>
    </div>

    <!-- Nav Items -->
    <nav class="mt-10 flex-1 space-y-1 px-2">
      <router-link
        v-for="item in items"
        :key="item.name"
        :to="item.path"
        class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 group"
        :class="$route.path === item.path ? 'bg-on-dark text-hero' : 'text-on-dark/60 hover:bg-white/10 hover:text-on-dark'"
      >
        <component :is="item.icon" class="h-4 w-4" :stroke-width="$route.path === item.path ? 2.5 : 1.8" />
        <span class="font-medium">{{ item.name }}</span>
        <div v-if="item.name === 'Alerts' && activeAlertsCount > 0" class="ml-auto flex h-4 w-4 items-center justify-center rounded-full bg-signal-red text-[10px] font-bold text-white">
          {{ activeAlertsCount }}
        </div>
      </router-link>
    </nav>

    <!-- Bottom Actions -->
    <div class="mt-auto space-y-4 px-2 pt-6">
      <!-- System Preferences -->
      <div v-if="user" class="p-3 rounded-xl bg-white/5 border border-white/5 space-y-4">
        <div class="flex items-center justify-between">
          <div class="text-[9px] uppercase tracking-widest text-on-dark/40 font-bold">Theme</div>
          <div class="flex gap-1">
            <button 
              v-for="t in ['light', 'dark', 'system'] as const" 
              :key="t"
              @click="setTheme(t)"
              class="p-1.5 rounded-md transition-all"
              :class="user.preferences.theme === t ? 'bg-on-dark text-hero shadow-sm' : 'text-on-dark/40 hover:text-on-dark hover:bg-white/5'"
              :title="t"
            >
              <component :is="t === 'light' ? Sun : t === 'dark' ? Moon : Monitor" class="h-3 w-3" />
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <div class="text-[9px] uppercase tracking-widest text-on-dark/40 font-bold">Interface</div>
          <button 
            @click="toggleCompact"
            class="flex items-center gap-2 px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 transition-colors group"
          >
            <component :is="user.preferences.compactView ? Minimize2 : Maximize2" class="h-3 w-3 text-on-dark/40 group-hover:text-on-dark" />
            <span class="text-[10px] font-bold text-on-dark/60">{{ user.preferences.compactView ? 'Compact' : 'Standard' }}</span>
          </button>
        </div>
      </div>

      <div class="space-y-1">
        <router-link to="/settings" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-on-dark/60 hover:bg-white/10 hover:text-on-dark transition-all" :class="$route.path === '/settings' ? 'bg-white/10 text-on-dark' : ''">
          <Settings class="h-4 w-4" />
          <span>Settings</span>
        </router-link>
        
        <!-- User Profile -->
        <div v-if="user" class="mt-4 flex items-center gap-3 rounded-xl bg-white/5 p-3 border border-white/5">
        <img :src="user.avatar" class="h-8 w-8 rounded-full border border-white/10" />
        <div class="flex-1 overflow-hidden">
          <div class="truncate text-xs font-bold text-on-dark">{{ user.fullName }}</div>
          <div class="truncate text-[9px] uppercase tracking-widest text-on-dark/40">Analyst Tier 3</div>
        </div>
        <button @click="handleLogout" class="text-on-dark/40 hover:text-signal-red transition-colors">
          <LogOut class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </div>
</aside>
</template>
