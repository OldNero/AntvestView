<script setup lang="ts">
import { useToasts } from '../../composables/useToasts'
import { X, Bell, CheckCircle2, Info } from 'lucide-vue-next'

const { toasts, removeToast } = useToasts()

const getIcon = (type: string) => {
  switch (type) {
    case 'alert': return Bell
    case 'success': return CheckCircle2
    default: return Info
  }
}

const getColorClass = (type: string) => {
  switch (type) {
    case 'alert': return 'text-signal-red bg-signal-red/10 border-signal-red/20'
    case 'success': return 'text-signal-green bg-signal-green/10 border-signal-green/20'
    default: return 'text-primary bg-primary/10 border-primary/20'
  }
}
</script>

<template>
  <div class="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 w-80 pointer-events-none">
    <TransitionGroup 
      name="toast"
      enter-active-class="transition duration-500 ease-out"
      enter-from-class="translate-y-4 opacity-0 scale-95"
      enter-to-class="translate-y-0 opacity-100 scale-100"
      leave-active-class="transition duration-300 ease-in absolute"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-90"
    >
      <div 
        v-for="toast in toasts" 
        :key="toast.id"
        class="pointer-events-auto relative overflow-hidden rounded-xl border p-4 shadow-2xl backdrop-blur-md"
        :class="getColorClass(toast.type)"
      >
        <div class="flex gap-3">
          <component :is="getIcon(toast.type)" class="h-5 w-5 shrink-0" />
          <div class="flex-1 min-w-0">
            <h4 class="text-sm font-bold tracking-tight">{{ toast.title }}</h4>
            <p class="mt-1 text-xs opacity-80 leading-relaxed">{{ toast.message }}</p>
          </div>
          <button 
            @click="removeToast(toast.id)"
            class="h-5 w-5 opacity-40 hover:opacity-100 transition-opacity"
          >
            <X class="h-4 w-4" />
          </button>
        </div>
        
        <!-- Progress Bar -->
        <div 
          v-if="toast.duration"
          class="absolute bottom-0 left-0 h-0.5 bg-current opacity-20"
          :style="{ 
            animation: `shrink ${toast.duration}ms linear forwards` 
          }"
        ></div>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
@keyframes shrink {
  from { width: 100%; }
  to { width: 0%; }
}

.toast-move {
  transition: all 0.5s ease;
}
</style>
