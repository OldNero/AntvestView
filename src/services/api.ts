const CACHE_TTL = 15 * 60 * 1000; // 15 minutes
const AV_API_KEY = '9L5Q1GXMC5BNRGRO';
const CG_API_KEY = 'CG-g4hPcNjdFnddTeUEH9mirYFx';

interface CacheEntry<T> {
  timestamp: number;
  data: T;
}

async function fetchWithCache<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = localStorage.getItem(key);
  if (cached) {
    try {
      const parsed: CacheEntry<T> = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < CACHE_TTL) {
        return parsed.data;
      }
    } catch (e) {
      console.error('Cache parsing error:', e);
    }
  }

  const data = await fetcher();
  localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data }));
  return data;
}

export interface StockData {
  symbol: string;
  price: number;
  change1D: number; // percentage
  change7D: number; // percentage
  volume: string;
  series: number[]; // e.g. last 20 days
}

export async function fetchAlphaVantageDaily(symbol: string): Promise<StockData> {
  const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${AV_API_KEY}`;
  
  return fetchWithCache(`av_${symbol}`, async () => {
    const res = await fetch(url);
    const json = await res.json();
    
    if (json.Information || json.Note) {
      // API limit reached
      throw new Error(json.Information || json.Note);
    }

    const timeSeries = json['Time Series (Daily)'];
    if (!timeSeries) {
      throw new Error(`No time series data for ${symbol}`);
    }

    const dates = Object.keys(timeSeries).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    // dates[0] is most recent
    const latest = timeSeries[dates[0]];
    const prevDay = timeSeries[dates[1]] || latest;
    // 7 days ago approx (trading days, so index 5-7)
    const weekAgoIndex = Math.min(5, dates.length - 1);
    const weekAgo = timeSeries[dates[weekAgoIndex]] || latest;

    const price = parseFloat(latest['4. close']);
    const prevPrice = parseFloat(prevDay['4. close']);
    const weekPrice = parseFloat(weekAgo['4. close']);
    const volume = parseFloat(latest['5. volume']);

    const change1D = ((price - prevPrice) / prevPrice) * 100;
    const change7D = ((price - weekPrice) / weekPrice) * 100;

    // Series (last 20 trading days, chronological order for sparkline)
    const series = dates.slice(0, 20).reverse().map(d => parseFloat(timeSeries[d]['4. close']));

    return {
      symbol,
      price,
      change1D,
      change7D,
      volume: formatVolume(volume),
      series
    };
  });
}

function formatVolume(v: number): string {
  if (v >= 1e9) return `${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(1)}K`;
  return v.toString();
}

export interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change1D: number;
  change7D: number;
  marketCap: string;
  volume: string;
  series: number[];
}

export async function fetchCoinGeckoData(ids: string[]): Promise<Record<string, CryptoData>> {
  const idsParam = ids.join(',');
  const cacheKey = `cg_${idsParam}`;
  
  return fetchWithCache(cacheKey, async () => {
    const result: Record<string, CryptoData> = {};

    // Fetch 7d sparkline and current data
    const marketUrl = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${idsParam}&sparkline=true&price_change_percentage=1h,24h,7d`;
    const marketRes = await fetch(marketUrl, {
      headers: { 'x-cg-demo-api-key': CG_API_KEY }
    });
    const marketData = await marketRes.json();

    for (const coin of marketData) {
      result[coin.id] = {
        id: coin.id,
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        price: coin.current_price,
        change1D: coin.price_change_percentage_24h || 0,
        change7D: coin.price_change_percentage_7d_in_currency || 0,
        marketCap: formatMoney(coin.market_cap),
        volume: formatMoney(coin.total_volume),
        series: coin.sparkline_in_7d?.price || []
      };
    }

    return result;
  });
}

function formatMoney(v: number): string {
  if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`;
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${v.toLocaleString()}`;
}
