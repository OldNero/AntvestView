/**
 * Quantitative Analysis Utilities
 */

/**
 * Calculates the Pearson Correlation Coefficient between two sets of numbers.
 * Formula: r = Σ((x - mx)(y - my)) / sqrt(Σ(x - mx)^2 * Σ(y - my)^2)
 */
export function calculateCorrelation(seriesA: number[], seriesB: number[]): number {
  if (seriesA.length < 2 || seriesB.length < 2) return 0

  // Align series length (take the minimum available)
  const len = Math.min(seriesA.length, seriesB.length)
  const sA = seriesA.slice(-len)
  const sB = seriesB.slice(-len)

  // Convert prices to percentage changes (returns) for better statistical relevance
  const returnsA: number[] = []
  const returnsB: number[] = []

  for (let i = 1; i < len; i++) {
    returnsA.push((sA[i] - sA[i - 1]) / sA[i - 1])
    returnsB.push((sB[i] - sB[i - 1]) / sB[i - 1])
  }

  const n = returnsA.length
  const meanA = returnsA.reduce((a, b) => a + b, 0) / n
  const meanB = returnsB.reduce((a, b) => a + b, 0) / n

  let num = 0
  let denA = 0
  let denB = 0

  for (let i = 0; i < n; i++) {
    const diffA = returnsA[i] - meanA
    const diffB = returnsB[i] - meanB
    num += diffA * diffB
    denA += diffA * diffA
    denB += diffB * diffB
  }

  const den = Math.sqrt(denA * denB)
  if (den === 0) return 0
  
  return num / den
}

/**
 * Calculates a basic volatility score (Standard Deviation of returns)
 */
export function calculateVolatility(series: number[]): number {
  if (series.length < 2) return 0
  
  const returns: number[] = []
  for (let i = 1; i < series.length; i++) {
    returns.push((series[i] - series[i - 1]) / series[i - 1])
  }
  
  const n = returns.length
  const mean = returns.reduce((a, b) => a + b, 0) / n
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / n
  
  return Math.sqrt(variance) * Math.sqrt(252) * 100 // Annualized Volatility %
}
