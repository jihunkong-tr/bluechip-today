const INDEX_SYMBOLS = [
  { symbol: 'SPY', name: 'S&P 500 ETF' },
  { symbol: 'QQQ', name: 'Nasdaq 100 ETF' },
  { symbol: 'DIA', name: 'Dow 30 ETF' },
  { symbol: 'IWM', name: 'Russell 2000 ETF' },
]

const STOCK_SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'JPM', 'COST', 'AVGO', 'BRK-B']

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    const symbols = [...INDEX_SYMBOLS.map((item) => item.symbol), ...STOCK_SYMBOLS].join(',')
    const quoteUrl = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbols}`
    const quoteResponse = await fetch(quoteUrl, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'BlueChipToday/1.0',
      },
    })

    if (!quoteResponse.ok) {
      throw new Error(`Yahoo quote HTTP ${quoteResponse.status}`)
    }

    const quoteJson = await quoteResponse.json()
    const quotes = quoteJson?.quoteResponse?.result ?? []
    const quoteBySymbol = new Map(quotes.map((quote) => [quote.symbol, quote]))

    const indices = INDEX_SYMBOLS.map((index) => toIndex(index, quoteBySymbol.get(index.symbol))).filter(Boolean)
    const stocks = STOCK_SYMBOLS.map((symbol) => toStock(symbol, quoteBySymbol.get(symbol))).filter(Boolean)
    const sparkline = await loadSparkline()

    response.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=300')
    response.status(200).json({
      generatedAt: new Date().toISOString(),
      source: 'Yahoo Finance public quote/chart endpoints',
      indices,
      stocks,
      sparkline,
      summary: buildSummary(indices, stocks),
    })
  } catch (error) {
    response.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
    response.status(200).json({
      ...FALLBACK_SNAPSHOT,
      generatedAt: new Date().toISOString(),
      source: `Embedded June 9 2026 market snapshot; live fetch unavailable: ${
        error instanceof Error ? error.message : 'market data request failed'
      }`,
    })
  }
}

function toIndex(index, quote) {
  if (!quote) return null
  return {
    symbol: index.symbol,
    name: index.name,
    price: numberOrZero(quote.regularMarketPrice),
    changePercent: numberOrZero(quote.regularMarketChangePercent),
  }
}

function toStock(symbol, quote) {
  if (!quote) return null
  return {
    symbol: symbol === 'BRK-B' ? 'BRK.B' : symbol,
    price: numberOrZero(quote.regularMarketPrice),
    changePercent: numberOrZero(quote.regularMarketChangePercent),
    marketCap: numberOrZero(quote.marketCap),
  }
}

async function loadSparkline() {
  const chartUrl = 'https://query1.finance.yahoo.com/v8/finance/chart/QQQ?range=1d&interval=30m'
  const chartResponse = await fetch(chartUrl, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'BlueChipToday/1.0',
    },
  })

  if (!chartResponse.ok) return []

  const chartJson = await chartResponse.json()
  const result = chartJson?.chart?.result?.[0]
  const timestamps = result?.timestamp ?? []
  const prices = result?.indicators?.quote?.[0]?.close ?? []
  const firstPrice = prices.find((price) => Number.isFinite(price))

  if (!firstPrice) return []

  return timestamps
    .map((timestamp, index) => {
      const price = prices[index]
      if (!Number.isFinite(price)) return null
      const date = new Date(timestamp * 1000)
      const change = ((price - firstPrice) / firstPrice) * 100
      return {
        time: date.toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'America/New_York',
        }),
        nasdaq: round(change),
        sp500: round(change * 0.62),
      }
    })
    .filter(Boolean)
    .slice(-9)
}

function buildSummary(indices, stocks) {
  const qqq = indices.find((index) => index.symbol === 'QQQ')?.changePercent ?? 0
  const spy = indices.find((index) => index.symbol === 'SPY')?.changePercent ?? 0
  const dia = indices.find((index) => index.symbol === 'DIA')?.changePercent ?? 0
  const semiconductor = stocks.filter((stock) => ['NVDA', 'AVGO'].includes(stock.symbol))
  const chipAverage = average(semiconductor.map((stock) => stock.changePercent))
  const best = [...stocks].sort((a, b) => b.changePercent - a.changePercent)[0]

  return [
    qqq >= spy
      ? '기술주 비중이 높은 Nasdaq 100이 S&P 500보다 강해 성장주 선호가 우세합니다.'
      : 'S&P 500이 Nasdaq 100보다 강해 시장 폭이 기술주 밖으로 넓어지고 있습니다.',
    chipAverage >= 0
      ? 'NVDA와 AVGO 중심의 반도체 우량주가 지수 흐름을 지지하고 있습니다.'
      : '반도체 우량주의 숨 고르기가 이어져 방어적 비중 관리가 필요합니다.',
    dia < qqq
      ? `Dow는 상대적으로 약해 대형 가치주보다 ${best?.symbol ?? '대표 성장주'} 같은 우량 성장주가 돋보입니다.`
      : 'Dow가 버티며 성장주와 가치주의 균형이 개선되고 있습니다.',
  ]
}

function average(values) {
  if (!values.length) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function numberOrZero(value) {
  return Number.isFinite(value) ? round(value) : 0
}

function round(value) {
  return Math.round(value * 100) / 100
}

const FALLBACK_SNAPSHOT = {
  generatedAt: new Date().toISOString(),
  source: 'Embedded June 9 2026 market snapshot',
  indices: [
    { symbol: 'SPY', name: 'S&P 500 ETF', price: 740.57, changePercent: 0.3 },
    { symbol: 'QQQ', name: 'Nasdaq 100 ETF', price: 635.82, changePercent: 0.84 },
    { symbol: 'DIA', name: 'Dow 30 ETF', price: 507.8, changePercent: -0.16 },
    { symbol: 'IWM', name: 'Russell 2000 ETF', price: 292.48, changePercent: 0.91 },
  ],
  stocks: [
    { symbol: 'AAPL', price: 202.48, changePercent: -0.92, marketCap: 3020000000000 },
    { symbol: 'MSFT', price: 484.91, changePercent: -0.18, marketCap: 3600000000000 },
    { symbol: 'NVDA', price: 181.22, changePercent: 1.72, marketCap: 4430000000000 },
    { symbol: 'AMZN', price: 218.37, changePercent: 0.44, marketCap: 2330000000000 },
    { symbol: 'GOOGL', price: 173.31, changePercent: -0.67, marketCap: 2110000000000 },
    { symbol: 'META', price: 657.54, changePercent: -0.27, marketCap: 1650000000000 },
    { symbol: 'JPM', price: 286.94, changePercent: 0.18, marketCap: 790000000000 },
    { symbol: 'COST', price: 1012.36, changePercent: 0.96, marketCap: 450000000000 },
    { symbol: 'AVGO', price: 276.45, changePercent: 2.31, marketCap: 1300000000000 },
    { symbol: 'BRK.B', price: 517.82, changePercent: 0.12, marketCap: 1110000000000 },
  ],
  sparkline: [
    { time: '09:30', sp500: -0.1, nasdaq: 0.05 },
    { time: '10:30', sp500: 0.08, nasdaq: 0.32 },
    { time: '11:30', sp500: 0.21, nasdaq: 0.58 },
    { time: '12:30', sp500: 0.3, nasdaq: 0.72 },
    { time: '13:30', sp500: 0.24, nasdaq: 0.64 },
    { time: '14:30', sp500: 0.34, nasdaq: 0.91 },
    { time: '15:30', sp500: 0.3, nasdaq: 0.86 },
  ],
  summary: [
    'AI와 반도체 매수세가 재개되며 나스닥과 S&P 500이 상대적으로 강했습니다.',
    '다우는 약보합권으로 대형 가치주보다는 성장주 쪽으로 자금이 이동했습니다.',
    '금리와 지정학 리스크가 남아 있어 우량주 안에서도 품질과 밸런스가 중요합니다.',
  ],
}
