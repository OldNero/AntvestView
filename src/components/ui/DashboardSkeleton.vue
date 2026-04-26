<script setup lang="ts">
import Skeleton from './Skeleton.vue'
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Hero Skeleton -->
    <div class="hero-panel p-8 h-[260px]">
      <div class="grid grid-cols-1 gap-6 md:grid-cols-4">
        <div v-for="i in 4" :key="i" class="space-y-3">
          <div class="h-3 w-20 rounded bg-white/10 animate-pulse" />
          <div class="h-8 w-32 rounded bg-white/10 animate-pulse" />
          <div class="h-3 w-24 rounded bg-white/5 animate-pulse" />
        </div>
      </div>
    </div>

    <!-- Featured Cards Skeleton -->
    <section>
      <div class="mb-4 flex items-end justify-between">
        <div class="space-y-2">
          <Skeleton variant="title" />
          <Skeleton variant="text" width="200px" />
        </div>
        <Skeleton variant="badge" width="80px" />
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="i in 4" :key="i" class="panel p-5 space-y-4">
          <div class="flex items-center gap-3">
            <div class="space-y-2">
              <Skeleton variant="text" width="50px" />
              <Skeleton variant="text" width="80px" />
            </div>
          </div>
          <div class="flex items-end justify-between">
            <div class="space-y-2">
              <Skeleton variant="title" width="100px" height="28px" />
              <div class="flex items-center gap-2">
                <Skeleton variant="badge" />
                <Skeleton variant="text" width="60px" />
              </div>
            </div>
            <Skeleton variant="chart" width="110px" height="44px" />
          </div>
        </div>
      </div>
    </section>

    <!-- Grid Skeleton -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div class="lg:col-span-3 space-y-6">
        <div class="panel p-6">
          <div class="flex items-center justify-between mb-4">
            <Skeleton variant="text" width="140px" />
            <div class="flex gap-2">
              <Skeleton variant="badge" v-for="i in 3" :key="i" />
            </div>
          </div>
          <Skeleton variant="chart" height="300px" />
        </div>
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div v-for="i in 2" :key="i" class="panel p-6 space-y-4">
            <Skeleton variant="text" width="120px" />
            <Skeleton variant="badge" />
            <Skeleton variant="text" width="100%" />
            <Skeleton variant="text" width="80%" />
            <div class="grid grid-cols-2 gap-3 mt-4">
              <div v-for="j in 4" :key="j" class="space-y-1">
                <Skeleton variant="text" width="50px" />
                <Skeleton variant="text" width="40px" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-for="i in 2" :key="i" class="lg:col-span-1">
        <div class="panel p-4 space-y-3">
          <div class="flex items-center justify-between mb-2">
            <Skeleton variant="text" width="80px" />
            <Skeleton variant="text" width="30px" />
          </div>
          <div v-for="j in 5" :key="j" class="flex items-center justify-between py-3 border-b border-black/5 last:border-0">
            <div class="flex items-center gap-3">
              <div class="space-y-1">
                <Skeleton variant="text" width="40px" />
                <Skeleton variant="text" width="60px" />
              </div>
            </div>
            <div class="space-y-1 text-right">
              <Skeleton variant="text" width="60px" />
              <Skeleton variant="text" width="40px" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
