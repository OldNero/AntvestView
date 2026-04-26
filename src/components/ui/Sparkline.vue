<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  data: number[]
  positive?: boolean
  width?: number
  height?: number
  fill?: boolean
}>(), {
  positive: true,
  width: 120,
  height: 40,
  fill: true,
})

const paths = computed(() => {
  if (props.data.length === 0) return { path: '', area: '' }
  const min = Math.min(...props.data)
  const max = Math.max(...props.data)
  const range = max - min || 1
  const stepX = props.width / (props.data.length - 1 || 1)
  const points = props.data.map((v, i) => {
    const x = i * stepX
    const y = props.height - ((v - min) / range) * (props.height - 4) - 2
    return [x, y] as const
  })
  const path = points
    .map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`))
    .join(' ')
  const area = `${path} L${props.width},${props.height} L0,${props.height} Z`
  return { path, area }
})

const color = computed(() => props.positive ? 'var(--color-signal-green)' : 'var(--color-signal-red)')
const id = `sg-${Math.random().toString(36).slice(2, 7)}`
</script>

<template>
  <svg
    :width="width"
    :height="height"
    :viewBox="`0 0 ${width} ${height}`"
    preserveAspectRatio="none"
  >
    <template v-if="fill">
      <defs>
        <linearGradient :id="id" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="color" stop-opacity="0.18" />
          <stop offset="100%" :stop-color="color" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path :d="paths.area" :fill="`url(#${id})`" />
    </template>
    <path :d="paths.path" fill="none" :stroke="color" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
  </svg>
</template>
