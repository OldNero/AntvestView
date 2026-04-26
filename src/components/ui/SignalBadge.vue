<script setup lang="ts">
import { computed } from 'vue'
import { ArrowDown, ArrowUp, Minus } from 'lucide-vue-next'

type Tone = 'up' | 'down' | 'neutral'

const props = withDefaults(defineProps<{
  value: number | string
  tone?: Tone
  showIcon?: boolean
}>(), {
  showIcon: true,
})

const numeric = computed(() => typeof props.value === 'number' ? props.value : parseFloat(String(props.value)))
const resolved = computed<Tone>(() => props.tone ?? (numeric.value > 0 ? 'up' : numeric.value < 0 ? 'down' : 'neutral'))

const styles: Record<Tone, string> = {
  up: 'bg-[hsl(142_71%_45%_/_0.15)] text-[hsl(142_71%_45%)]',
  down: 'bg-[hsl(0_84%_60%_/_0.15)] text-[hsl(0_84%_60%)]',
  neutral: 'bg-[hsl(38_92%_50%_/_0.15)] text-[hsl(38_92%_50%)]',
}

const display = computed(() => {
  if (typeof props.value === 'number') {
    return `${props.value > 0 ? '+' : ''}${props.value.toFixed(2)}%`
  }
  return props.value
})
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium num"
    :class="styles[resolved]"
  >
    <template v-if="showIcon">
      <ArrowUp v-if="resolved === 'up'" class="h-3 w-3" :stroke-width="2.2" />
      <ArrowDown v-else-if="resolved === 'down'" class="h-3 w-3" :stroke-width="2.2" />
      <Minus v-else class="h-3 w-3" :stroke-width="2.2" />
    </template>
    {{ display }}
  </span>
</template>
