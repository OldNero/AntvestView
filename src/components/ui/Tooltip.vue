<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  text: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}>()

const visible = ref(false)

const positions = {
  top: '-top-2 left-1/2 -translate-x-1/2 -translate-y-full mb-2',
  bottom: '-bottom-2 left-1/2 -translate-x-1/2 translate-y-full mt-2',
  left: 'top-1/2 -left-2 -translate-x-full -translate-y-1/2 mr-2',
  right: 'top-1/2 -right-2 translate-x-full -translate-y-1/2 ml-2'
}
</script>

<template>
  <div 
    class="relative inline-block"
    @mouseenter="visible = true"
    @mouseleave="visible = false"
  >
    <slot />
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div 
        v-if="visible && text"
        class="absolute z-50 pointer-events-none"
        :class="positions[position || 'top']"
      >
        <div class="bg-primary text-on-dark text-[11px] font-medium px-2 py-1 whitespace-nowrap shadow-xl border border-white/10" style="border-radius: 2px;">
          {{ text }}
        </div>
      </div>
    </Transition>
  </div>
</template>
