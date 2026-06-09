export type MarketIndex = {
  symbol: string
  name: string
  price: number
  changePercent: number
}

export type BlueChipStock = {
  symbol: string
  name: string
  sector: 'Technology' | 'Communication' | 'Consumer' | 'Financial' | 'Semiconductor'
  price: number
  changePercent: number
  marketCap: number
  qualityScore: number
  note: string
}

export type SparkPoint = {
  time: string
  sp500: number
  nasdaq: number
}

export type MarketSnapshot = {
  generatedAt: string
  source: string
  indices: MarketIndex[]
  stocks: Array<Pick<BlueChipStock, 'symbol' | 'price' | 'changePercent' | 'marketCap'>>
  sparkline: SparkPoint[]
  summary: string[]
}

export const qualityRules = [
  '초대형 시가총액',
  '현금창출력',
  '지수 대표성',
  '사업 해자',
  '유동성',
]

export const fallbackMarketSummary = [
  'AI와 반도체 매수세가 재개되며 나스닥과 S&P 500이 상대적으로 강했습니다.',
  '다우는 약보합권으로 대형 가치주보다는 성장주 쪽으로 자금이 이동했습니다.',
  '금리와 지정학 리스크가 남아 있어 우량주 안에서도 품질과 밸런스가 중요합니다.',
]

export const fallbackIndices: MarketIndex[] = [
  { symbol: 'SPY', name: 'S&P 500 ETF', price: 740.57, changePercent: 0.3 },
  { symbol: 'QQQ', name: 'Nasdaq 100 ETF', price: 635.82, changePercent: 0.84 },
  { symbol: 'DIA', name: 'Dow 30 ETF', price: 507.8, changePercent: -0.16 },
  { symbol: 'IWM', name: 'Russell 2000 ETF', price: 292.48, changePercent: 0.91 },
]

export const fallbackSparkline: SparkPoint[] = [
  { time: '09:30', sp500: -0.1, nasdaq: 0.05 },
  { time: '10:30', sp500: 0.08, nasdaq: 0.32 },
  { time: '11:30', sp500: 0.21, nasdaq: 0.58 },
  { time: '12:30', sp500: 0.3, nasdaq: 0.72 },
  { time: '13:30', sp500: 0.24, nasdaq: 0.64 },
  { time: '14:30', sp500: 0.34, nasdaq: 0.91 },
  { time: '15:30', sp500: 0.3, nasdaq: 0.86 },
]

export const blueChipUniverse: BlueChipStock[] = [
  {
    symbol: 'AAPL',
    name: 'Apple',
    sector: 'Technology',
    price: 202.48,
    changePercent: -0.92,
    marketCap: 3_020_000_000_000,
    qualityScore: 94,
    note: '서비스 매출과 자사주 매입이 방어력을 보강합니다.',
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft',
    sector: 'Technology',
    price: 484.91,
    changePercent: -0.18,
    marketCap: 3_600_000_000_000,
    qualityScore: 98,
    note: '클라우드와 AI 인프라 수요가 장기 성장축입니다.',
  },
  {
    symbol: 'NVDA',
    name: 'Nvidia',
    sector: 'Semiconductor',
    price: 181.22,
    changePercent: 1.72,
    marketCap: 4_430_000_000_000,
    qualityScore: 96,
    note: 'AI 가속기 생태계의 핵심 공급자입니다.',
  },
  {
    symbol: 'AMZN',
    name: 'Amazon',
    sector: 'Consumer',
    price: 218.37,
    changePercent: 0.44,
    marketCap: 2_330_000_000_000,
    qualityScore: 91,
    note: 'AWS와 광고 사업이 수익성 개선을 견인합니다.',
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet',
    sector: 'Communication',
    price: 173.31,
    changePercent: -0.67,
    marketCap: 2_110_000_000_000,
    qualityScore: 90,
    note: '검색, 유튜브, 클라우드의 현금창출력이 큽니다.',
  },
  {
    symbol: 'META',
    name: 'Meta Platforms',
    sector: 'Communication',
    price: 657.54,
    changePercent: -0.27,
    marketCap: 1_650_000_000_000,
    qualityScore: 89,
    note: '광고 효율과 AI 추천 엔진이 실적 민감도를 낮춥니다.',
  },
  {
    symbol: 'JPM',
    name: 'JPMorgan Chase',
    sector: 'Financial',
    price: 286.94,
    changePercent: 0.18,
    marketCap: 790_000_000_000,
    qualityScore: 88,
    note: '대형 은행 중 자본력과 비용 통제가 돋보입니다.',
  },
  {
    symbol: 'COST',
    name: 'Costco',
    sector: 'Consumer',
    price: 1012.36,
    changePercent: 0.96,
    marketCap: 450_000_000_000,
    qualityScore: 92,
    note: '회원제 모델과 가격 경쟁력이 경기 방어성을 만듭니다.',
  },
  {
    symbol: 'AVGO',
    name: 'Broadcom',
    sector: 'Semiconductor',
    price: 276.45,
    changePercent: 2.31,
    marketCap: 1_300_000_000_000,
    qualityScore: 93,
    note: 'AI 네트워킹과 소프트웨어 수익이 함께 성장합니다.',
  },
  {
    symbol: 'BRK.B',
    name: 'Berkshire Hathaway',
    sector: 'Financial',
    price: 517.82,
    changePercent: 0.12,
    marketCap: 1_110_000_000_000,
    qualityScore: 95,
    note: '다각화된 현금흐름과 보수적 재무구조가 강점입니다.',
  },
]
