<script setup lang="ts">
import { onMounted, ref, onUnmounted, watch } from 'vue'
import { createChart, ColorType } from 'lightweight-charts'




const props = defineProps<{
  data: { time: string; value: number }[]
  color?: string
}>()

const chartContainer = ref<HTMLElement | null>(null)
let chart: any = null
let lineSeries: any = null

const initChart = () => {
  if (!chartContainer.value) return

  try {
    chart = createChart(chartContainer.value, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: 'rgba(255, 255, 255, 0.4)',
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
      },
      width: chartContainer.value.clientWidth,
      height: 400,
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
    })

    if (chart) {
      lineSeries = chart.addAreaSeries({
        lineColor: props.color || '#2962FF',
        topColor: props.color ? `${props.color}33` : 'rgba(41, 98, 255, 0.2)',
        bottomColor: 'rgba(41, 98, 255, 0.0)',
        lineWidth: 2,
      })

      if (props.data && props.data.length > 0) {
        lineSeries.setData(props.data)
        chart.timeScale().fitContent()
      }
    }
  } catch (error) {
    console.error('Error initializing chart:', error)
  }
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (chart) chart.remove()
})

const handleResize = () => {
  if (chart && chartContainer.value) {
    chart.applyOptions({ width: chartContainer.value.clientWidth })
  }
}

watch(() => props.data, (newData) => {
  if (lineSeries && newData.length > 0) {
    lineSeries.setData(newData)
    chart.timeScale().fitContent()
  }
}, { deep: true })
</script>

<template>
  <div class="w-full h-[400px]" ref="chartContainer"></div>
</template>
