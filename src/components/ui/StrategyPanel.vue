<script setup lang="ts">
import { computed } from 'vue'

export type Tone = 'bullish' | 'bearish' | 'neutral'
export type Confidence = 'High' | 'Medium' | 'Low'

const props = defineProps<{
  horizon: 'Short-Term View' | 'Long-Term View'
  signal: string
  tone: Tone
  confidence: Confidence
  rationale: string
  metrics: { label: string; value: string }[]
}>()

const toneStyles: Record<Tone, { border: string; chip: string; text: string }> = {
  bullish: {
    border: 'before:bg-[hsl(142_71%_45%)]',
    chip: 'bg-[hsl(142_71%_45%_/_0.15)] text-[hsl(142_71%_45%)]',
    text: 'text-[hsl(142_71%_45%)]',
  },
  bearish: {
    border: 'before:bg-[hsl(0_84%_60%)]',
    chip: 'bg-[hsl(0_84%_60%_/_0.15)] text-[hsl(0_84%_60%)]',
    text: 'text-[hsl(0_84%_60%)]',
  },
  neutral: {
    border: 'before:bg-[hsl(38_92%_50%)]',
    chip: 'bg-[hsl(38_92%_50%_/_0.15)] text-[hsl(38_92%_50%)]',
    text: 'text-[hsl(38_92%_50%)]',
  },
}

const t = computed(() => toneStyles[props.tone])
</script>

<template>
  <div
    class="panel relative p-6 pl-7 before:absolute before:left-0 before:top-4 before:bottom-4 before:w-1 before:rounded-full"
    :class="t.border"
  >
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-xs uppercase tracking-wider text-text-secondary">{{ horizon }}</div>
        <div class="mt-2 text-lg font-semibold tracking-tight" :class="t.text">{{ signal }}</div>
      </div>
      <span class="rounded-full px-2.5 py-0.5 text-[11px] font-medium" :class="t.chip">
        {{ confidence }} confidence
      </span>
    </div>

    <p class="mt-3 text-[13px] leading-relaxed text-text-primary/80">{{ rationale }}</p>

    <div class="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-black/5 pt-4">
      <div v-for="m in metrics" :key="m.label" class="flex items-center justify-between">
        <span class="text-xs text-text-secondary">{{ m.label }}</span>
        <span class="text-xs font-medium num">{{ m.value }}</span>
      </div>
    </div>
  </div>
</template>
