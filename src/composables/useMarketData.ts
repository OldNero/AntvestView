import { ref, onMounted } from 'vue'
import { fetchAlphaVantageDaily, fetchCoinGeckoData, type StockData, type CryptoData } from '../services/api'
import type { Asset } from '../components/ui/AssetCard.vue'

// Fallback generator for when rate limits hit
function genMock(n: number, gain: number, declining = false): number[] {
  const arr: number[] = []
  let v = 100
  for (let i = 0; i < n; i++) {
    const noise = Math.sin(i * (gain + 0.3)) * 4 + Math.cos(i * 0.7) * 2
    const drift = declining ? -i * 0.6 : i * (gain - 1) * 5
    arr.push(v + drift + noise)
  }
  return arr
}

export function useMarketData() {
  const loading = ref(true)
  const error = ref<string | null>(null)
  
  // The aggregated data
  const featured = ref<Asset[]>([])
  const equityWatchlist = ref<any[]>([])
  const cryptoWatchlist = ref<any[]>([])
  const spyData = ref<number[]>([])
  const heroStats = ref<any[]>([])

  async function loadData() {
    loading.value = true
    error.value = null

    try {
      // 1. Fetch Crypto (Top 10 by Market Cap)
      const cryptoIds = ['bitcoin', 'ethereum', 'tether', 'binancecoin', 'solana', 'ripple', 'usd-coin', 'staked-ether', 'dogecoin', 'cardano']
      const cryptoMap = await fetchCoinGeckoData(cryptoIds).catch(e => {
        console.error('Crypto fetch failed', e)
        return {} as Record<string, CryptoData>
      })

      const mapCrypto = (id: string, symbol: string, name: string, glyph: string, color: string) => {
        const d = cryptoMap[id]
        if (!d) return getMockCrypto(symbol, name, glyph, color)
        return {
          symbol,
          name,
          price: d.price,
          change: d.change1D,
          change7d: d.change7D,
          marketCap: d.marketCap,
          volume: d.volume,
          series: d.series,
          glyph: glyph || '',
          logoColor: color
        }
      }

      // Map Crypto Top 10
      const cryptoAssets = [
        mapCrypto('bitcoin', 'BTC', 'Bitcoin', '₿', '#F59E0B'),
        mapCrypto('ethereum', 'ETH', 'Ethereum', 'Ξ', '#6366F1'),
        mapCrypto('tether', 'USDT', 'Tether', '₮', '#26A17B'),
        mapCrypto('binancecoin', 'BNB', 'BNB', 'B', '#F3BA2F'),
        mapCrypto('solana', 'SOL', 'Solana', '◎', '#7C3AED'),
        mapCrypto('ripple', 'XRP', 'Ripple', 'X', '#23292F'),
        mapCrypto('usd-coin', 'USDC', 'USDC', 'U', '#2775CA'),
        mapCrypto('staked-ether', 'stETH', 'Lido Staked ETH', 'S', '#00A3FF'),
        mapCrypto('dogecoin', 'DOGE', 'Dogecoin', 'Ð', '#C2A633'),
        mapCrypto('cardano', 'ADA', 'Cardano', '₳', '#0033AD')
      ]

      // 2. Fetch Equities (5 Stocks, 5 ETFs)
      const stockSymbols = ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN']
      const etfSymbols = ['SPY', 'QQQ', 'VOO', 'IVV', 'VTI']
      const allEquitySymbols = [...stockSymbols, ...etfSymbols]
      
      const equityResults: Record<string, StockData> = {}
      for (const sym of allEquitySymbols) {
        try {
          equityResults[sym] = await fetchAlphaVantageDaily(sym)
          await new Promise(r => setTimeout(r, 100)) 
        } catch (err: any) {
          console.warn(`Failed to fetch ${sym}, using mock data.`, err.message)
        }
      }

      const mapStock = (symbol: string, name: string, glyph: string, color: string, mcap: string) => {
        const d = equityResults[symbol]
        if (!d) return getMockStock(symbol, name, glyph, color, mcap)
        return {
          symbol,
          name,
          price: d.price,
          change: d.change1D,
          change7d: d.change7D,
          marketCap: mcap,
          volume: d.volume,
          series: d.series,
          glyph: glyph || '',
          logoColor: color
        }
      }

      const equityAssets = [
        mapStock('AAPL', 'Apple Inc.', '', '#1A1A1A', '$3.32T'),
        mapStock('MSFT', 'Microsoft', 'M', '#2563EB', '$3.18T'),
        mapStock('NVDA', 'NVIDIA Corp', 'N', '#16A34A', '$2.27T'),
        mapStock('GOOGL', 'Alphabet Inc.', 'G', '#4285F4', '$2.16T'),
        mapStock('AMZN', 'Amazon.com Inc.', 'A', '#FF9900', '$1.92T'),
        mapStock('SPY', 'SPDR S&P 500 ETF', 'S', '#E10220', '$524B'),
        mapStock('QQQ', 'Invesco QQQ Trust', 'Q', '#00477F', '$258B'),
        mapStock('VOO', 'Vanguard S&P 500', 'V', '#D32F2F', '$431B'),
        mapStock('IVV', 'iShares Core S&P 500', 'I', '#000000', '$448B'),
        mapStock('VTI', 'Vanguard Total Stock', 'V', '#1B345D', '$382B')
      ]

      // Set featured (Top 4)
      featured.value = [
        equityAssets[2], // NVDA
        equityAssets[0], // AAPL
        cryptoAssets[0], // BTC
        cryptoAssets[1], // ETH
      ]

      equityWatchlist.value = equityAssets.map(a => ({ ...a, d1: a.change, d7: a.change7d, color: a.logoColor }))
      cryptoWatchlist.value = cryptoAssets.map(a => ({ ...a, d1: a.change, d7: a.change7d, color: a.logoColor }))

      // Set SPY data for MainChart
      const spy = equityResults['SPY']
      if (spy && spy.series.length > 0) {
        spyData.value = spy.series
      } else {
        const arr = []
        let v = 4180
        for (let i = 0; i < 64; i++) {
          v = 4180 + Math.sin(i / 6) * 22 + i * 1.2
          arr.push(v)
        }
        spyData.value = arr
      }

      // Calculate hero stats
      heroStats.value = [
        {
          label: 'Portfolio Balance',
          value: '$25,385,495',
          sub: 'Total Net Worth · USD',
          isBalance: true
        },
        {
          label: 'Portfolio Performance',
          value: '+18.42%',
          sub: 'YTD · vs S&P +9.1%',
          tone: 'up',
        },
        {
          label: 'Total Tracked Assets',
          value: (equityWatchlist.value.length + cryptoWatchlist.value.length).toString(),
          sub: `${equityWatchlist.value.length} equities · ${cryptoWatchlist.value.length} crypto`,
        },
        {
          label: 'Volatility Index',
          value: '14.6',
          sub: 'Calm · 30d avg 16.2',
        },
      ]

    } catch (err: any) {
      error.value = err.message || 'Failed to load market data'
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    loadData()
  })

  async function getAssetDetail(symbol: string) {
    const isCrypto = ['BTC', 'ETH', 'SOL', 'USDT', 'BNB', 'XRP', 'USDC', 'stETH', 'DOGE', 'ADA'].includes(symbol)
    
    if (isCrypto) {
      const idMap: Record<string, string> = {
        'BTC': 'bitcoin', 'ETH': 'ethereum', 'SOL': 'solana', 'USDT': 'tether',
        'BNB': 'binancecoin', 'XRP': 'ripple', 'USDC': 'usd-coin', 'stETH': 'staked-ether',
        'DOGE': 'dogecoin', 'ADA': 'cardano'
      }
      const id = idMap[symbol]
      const data = await fetchCoinGeckoData([id])
      const d = data[id]
      return {
        symbol,
        name: d?.name || symbol,
        price: d?.price || 0,
        change: d?.change1D || 0,
        marketCap: d?.marketCap || 'N/A',
        volume: d?.volume || 'N/A',
        series: d?.series || [],
        color: '#F59E0B' // default crypto color
      }
    } else {
      const d = await fetchAlphaVantageDaily(symbol)
      return {
        symbol,
        name: symbol, // Alpha Vantage doesn't give full name in daily
        price: d.price,
        change: d.change1D,
        marketCap: 'N/A',
        volume: d.volume,
        series: d.series,
        color: '#2563EB'
      }
    }
  }

  return {
    loading,
    error,
    featured,
    equityWatchlist,
    cryptoWatchlist,
    spyData,
    heroStats,
    getAssetDetail,
    refresh: loadData
  }
}

// Fallbacks for rate-limits
function getMockCrypto(symbol: string, name: string, glyph: string, color: string) {
  return {
    symbol, name, price: 50000, change: 1.5, change7d: 3.2,
    marketCap: '$1T', volume: '$20B', series: genMock(20, 1.05), glyph, logoColor: color
  }
}

function getMockStock(symbol: string, name: string, glyph: string, color: string, mcap: string) {
  return {
    symbol, name, price: 150, change: 1.2, change7d: 2.1,
    marketCap: mcap, volume: '10M', series: genMock(20, 1.02), glyph, logoColor: color
  }
}
