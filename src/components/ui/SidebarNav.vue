<script setup lang="ts">
import { Search, LayoutDashboard, BarChart3, PieChart, Zap, BellRing, Settings, LogOut } from 'lucide-vue-next'

const items = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Markets', icon: BarChart3 },
  { name: 'Analysis', icon: PieChart },
  { name: 'Strategy', icon: Zap },
  { name: 'Alerts', icon: BellRing },
]
</script>

<template>
  <aside class="hero-panel sticky top-6 flex h-[calc(100vh-48px)] w-64 flex-col overflow-hidden px-4 py-8">
    <!-- Brand -->
    <div class="flex items-center gap-3 px-2">
      <div class="grid h-10 w-10 place-items-center rounded-xl bg-white/15 text-on-dark shadow-sm">
        <span class="text-xl font-bold">◈</span>
      </div>
      <div class="leading-tight">
        <span class="block text-lg font-semibold tracking-tight text-on-dark">Antvest</span>
        <span class="block text-[10px] uppercase tracking-widest text-on-dark/40">Analyst View</span>
      </div>
    </div>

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
      <a
        v-for="(item, i) in items"
        :key="item.name"
        href="#"
        class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 group"
        :class="i === 0 ? 'bg-white text-primary' : 'text-on-dark/60 hover:bg-white/10 hover:text-on-dark'"
      >
        <component :is="item.icon" class="h-4 w-4" :stroke-width="i === 0 ? 2.5 : 1.8" />
        <span class="font-medium">{{ item.name }}</span>
        <div v-if="item.name === 'Alerts'" class="ml-auto flex h-4 w-4 items-center justify-center rounded-full bg-signal-red text-[10px] font-bold text-white">
          3
        </div>
      </a>
    </nav>

    <!-- Bottom Actions -->
    <div class="mt-auto space-y-1 px-2 border-t border-white/10 pt-6">
      <a href="#" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-on-dark/60 hover:bg-white/10 hover:text-on-dark transition-all">
        <Settings class="h-4 w-4" />
        <span>Settings</span>
      </a>
      
      <!-- User Profile -->
      <div class="mt-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
        <div class="grid h-8 w-8 place-items-center rounded-full bg-white/20 text-xs font-semibold text-on-dark">
          WB
        </div>
        <div class="flex-1 overflow-hidden">
          <div class="truncate text-xs font-semibold text-on-dark">Warren Buffer</div>
          <div class="truncate text-[10px] text-on-dark/50">Pro Account</div>
        </div>
        <button class="text-on-dark/40 hover:text-on-dark transition-colors">
          <LogOut class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </aside>
</template>
