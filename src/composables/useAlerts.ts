import { ref, onMounted } from 'vue'

export interface MarketAlert {
  id: string
  symbol: string
  targetPrice: number
  type: 'above' | 'below'
  status: 'active' | 'triggered'
  createdAt: number
}

const alerts = ref<MarketAlert[]>([])

export function useAlerts() {
  const loadAlerts = () => {
    const saved = localStorage.getItem('antvest_alerts')
    if (saved) {
      alerts.value = JSON.parse(saved)
    }
  }

  const saveAlerts = () => {
    localStorage.setItem('antvest_alerts', JSON.stringify(alerts.value))
  }

  const addAlert = (symbol: string, price: number, type: 'above' | 'below') => {
    const newAlert: MarketAlert = {
      id: Math.random().toString(36).substr(2, 9),
      symbol,
      targetPrice: price,
      type,
      status: 'active',
      createdAt: Date.now()
    }
    alerts.value.push(newAlert)
    saveAlerts()
    return newAlert
  }

  const removeAlert = (id: string) => {
    alerts.value = alerts.value.filter(a => a.id !== id)
    saveAlerts()
  }

  const checkAlerts = (currentPrices: Record<string, number>) => {
    const triggered: MarketAlert[] = []
    
    alerts.value.forEach(alert => {
      if (alert.status !== 'active') return

      const currentPrice = currentPrices[alert.symbol]
      if (!currentPrice) return

      const isTriggered = alert.type === 'above' 
        ? currentPrice >= alert.targetPrice
        : currentPrice <= alert.targetPrice

      if (isTriggered) {
        alert.status = 'triggered'
        triggered.push({ ...alert })
      }
    })

    if (triggered.length > 0) {
      saveAlerts()
    }
    return triggered
  }

  onMounted(() => {
    loadAlerts()
  })

  return {
    alerts,
    addAlert,
    removeAlert,
    checkAlerts
  }
}
