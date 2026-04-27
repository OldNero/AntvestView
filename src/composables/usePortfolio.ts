import { ref, computed, watch } from 'vue'
import { useMarketData } from './useMarketData'

export interface Holding {
  symbol: string
  name: string
  shares: number
  avgPrice: number
  currentPrice: number
  value: number
  weight: number
  category: 'Equity' | 'Crypto' | 'ETF' | 'Cash'
}

export interface Trade {
  symbol: string
  side: 'Buy' | 'Sell' | 'Deposit' | 'Withdrawal'
  qty: number
  price: number
  commission: number
  time: string
}

// Global state for persistence
const trades = ref<Trade[]>(JSON.parse(localStorage.getItem('antvest_trades') || '[]'))

export function usePortfolio() {
  const { equityWatchlist, cryptoWatchlist } = useMarketData()

  // Save to localStorage whenever trades change
  watch(trades, (newTrades) => {
    localStorage.setItem('antvest_trades', JSON.stringify(newTrades))
  }, { deep: true })

  const holdings = computed<Holding[]>(() => {
    const map: Record<string, { shares: number, totalCost: number, category: any }> = {}
    
    // Process trade ledger
    trades.value.forEach(t => {
      if (!map[t.symbol]) {
        map[t.symbol] = { shares: 0, totalCost: 0, category: t.symbol.startsWith('$') ? 'Cash' : 'Equity' }
      }
      
      if (t.side === 'Buy' || t.side === 'Deposit') {
        map[t.symbol].shares += t.qty
        map[t.symbol].totalCost += (t.qty * t.price) + t.commission
      } else {
        map[t.symbol].shares -= t.qty
        // We don't subtract from totalCost for sells in a simple avg cost model, 
        // but for simplicity we'll just track net shares
      }
    })

    // Enrich with market data
    const allMarketData = [...equityWatchlist.value, ...cryptoWatchlist.value]
    
    const results: Holding[] = Object.entries(map)
      .filter(([_, data]) => data.shares > 0 || data.category === 'Cash')
      .map(([symbol, data]) => {
        const marketAsset = allMarketData.find(a => a.symbol === symbol)
        const currentPrice = marketAsset?.price || (symbol === '$CASH' ? 1 : 0)
        const name = marketAsset?.name || (symbol === '$CASH' ? 'Liquid Funds' : symbol)
        const category = marketAsset ? (cryptoWatchlist.value.find(c => c.symbol === symbol) ? 'Crypto' : 'Equity') : data.category

        return {
          symbol,
          name,
          shares: data.shares,
          avgPrice: data.shares > 0 ? data.totalCost / data.shares : 0,
          currentPrice,
          value: data.shares * currentPrice,
          weight: 0, // Calculated below
          category
        }
      })

    const total = results.reduce((sum, h) => sum + h.value, 0)
    return results.map(h => ({
      ...h,
      weight: total > 0 ? parseFloat(((h.value / total) * 100).toFixed(1)) : 0
    }))
  })

  const totalValue = computed(() => holdings.value.reduce((sum, h) => sum + h.value, 0))
  
  const dailyPnL = computed(() => {
    // Mock daily change based on weights
    return totalValue.value * 0.0124 // 1.24% move mock
  })

  const dailyPnLPercent = computed(() => (totalValue.value > 0 ? 1.24 : 0))

  const importTrades = (csvText: string) => {
    const lines = csvText.split('\n').filter(l => l.trim())
    if (lines.length < 2) return

    const newTrades: Trade[] = lines.slice(1).map(line => {
      const parts = line.split(',')
      let symbol = parts[0]?.trim()
      if (!symbol) return null
      
      if (symbol.includes(':')) {
        symbol = symbol.split(':')[1]
      }

      return {
        symbol,
        side: parts[1] as any,
        qty: parseFloat(parts[2]) || 0,
        price: parseFloat(parts[3]) || 0,
        commission: parseFloat(parts[4]) || 0,
        time: parts[5]?.trim() || new Date().toISOString()
      }
    }).filter(t => t !== null) as Trade[]

    trades.value = [...newTrades, ...trades.value].slice(0, 500)
  }

  const riskMetrics = computed(() => ({
    sharpe: totalValue.value > 0 ? 2.14 : 0,
    beta: totalValue.value > 0 ? 0.85 : 0,
    volatility: totalValue.value > 0 ? '12.4%' : '0%',
    maxDrawdown: totalValue.value > 0 ? '8.2%' : '0%',
    alpha: totalValue.value > 0 ? '4.2%' : '0%'
  }))

  const allocation = computed(() => {
    const groups: Record<string, number> = {}
    holdings.value.forEach(h => {
      groups[h.category] = (groups[h.category] || 0) + h.weight
    })
    return Object.entries(groups).map(([name, value]) => ({ name, value }))
  })

  const addTrade = (trade: Trade) => {
    trades.value = [trade, ...trades.value].slice(0, 500)
  }

  return {
    holdings,
    trades,
    totalValue,
    dailyPnL,
    dailyPnLPercent,
    riskMetrics,
    allocation,
    importTrades,
    addTrade
  }
}

