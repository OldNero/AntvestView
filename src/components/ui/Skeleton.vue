<script setup lang="ts">
defineProps<{
  variant?: 'text' | 'title' | 'chart' | 'card' | 'circle' | 'badge'
  width?: string
  height?: string
}>()
</script>

<template>
  <div
    class="skeleton-pulse"
    :class="{
      'h-3 w-24 rounded': variant === 'text' || !variant,
      'h-5 w-36 rounded': variant === 'title',
      'h-[200px] w-full rounded': variant === 'chart',
      'h-full w-full rounded': variant === 'card',
      'h-10 w-10 rounded-full': variant === 'circle',
      'h-5 w-16 rounded-full': variant === 'badge',
    }"
    :style="{
      width: width || undefined,
      height: height || undefined,
    }"
  />
</template>

<style scoped>
.skeleton-pulse {
  background: linear-gradient(
    90deg,
    hsl(220 9% 88%) 0%,
    hsl(220 9% 82%) 40%,
    hsl(220 9% 88%) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
