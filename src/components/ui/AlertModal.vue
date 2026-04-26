<script setup lang="ts">
import { ref } from 'vue'
import { X, Bell, TrendingUp, TrendingDown } from 'lucide-vue-next'
import { useAlerts } from '../../composables/useAlerts'



const props = defineProps<{
  symbol: string
  currentPrice: number
  show: boolean
}>()

const emit = defineEmits(['close', 'created'])
const { addAlert } = useAlerts()

const targetPrice = ref(props.currentPrice)
const type = ref<'above' | 'below'>(targetPrice.value > props.currentPrice ? 'above' : 'below')

const handleCreate = () => {
  addAlert(props.symbol, targetPrice.value, type.value)
  emit('created')
  emit('close')
}
</script>

<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
    <div class="panel w-full max-w-md p-8 bg-surface relative">
      <button @click="$emit('close')" class="absolute top-6 right-6 text-text-secondary hover:text-text-primary transition-colors">
        <X class="h-5 w-5" />
      </button>

      <div class="flex items-center gap-3 mb-8">
        <div class="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
          <Bell class="h-5 w-5" />
        </div>
        <div>
          <h2 class="text-xl font-semibold tracking-tight">Set Price Alert</h2>
          <p class="text-xs text-text-secondary">Get notified when {{ symbol }} hits your target.</p>
        </div>
      </div>

      <div class="space-y-6">
        <div>
          <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Condition</label>
          <div class="grid grid-cols-2 gap-2">
            <button 
              @click="type = 'above'"
              class="flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-all"
              :class="type === 'above' ? 'border-signal-green bg-signal-green/5 text-signal-green' : 'border-black/5 text-text-secondary hover:border-black/10'"
            >
              <TrendingUp class="h-4 w-4" />
              Price is above
            </button>
            <button 
              @click="type = 'below'"
              class="flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-all"
              :class="type === 'below' ? 'border-signal-red bg-signal-red/5 text-signal-red' : 'border-black/5 text-text-secondary hover:border-black/10'"
            >
              <TrendingDown class="h-4 w-4" />
              Price is below
            </button>
          </div>
        </div>

        <div>
          <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Target Price (USD)</label>
          <div class="relative">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-medium">$</span>
            <input 
              v-model.number="targetPrice"
              type="number" 
              step="0.01"
              class="w-full rounded-lg bg-black/5 py-4 pl-8 pr-4 text-2xl font-light focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all num"
            />
          </div>
          <p class="mt-2 text-[10px] text-text-secondary">Current: ${{ currentPrice.toLocaleString() }}</p>
        </div>

        <button 
          @click="handleCreate"
          class="w-full rounded-xl bg-primary py-4 text-sm font-bold text-on-dark transition-all hover:bg-primary/90 active:scale-[0.98]"
        >
          Create Alert
        </button>
      </div>
    </div>
  </div>
</template>
