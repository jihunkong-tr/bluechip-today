import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CircleDollarSign,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'
import {
  blueChipUniverse,
  fallbackIndices,
  fallbackMarketSummary,
  fallbackSparkline,
  qualityRules,
  type BlueChipStock,
  type MarketIndex,
  type MarketSnapshot,
} from './marketData'

type Metric = 'changePercent' | 'qualityScore'
type Sector = '전체' | BlueChipStock['sector']
type TooltipPayload = {
  name?: string
  value?: number | string
}

const sectors: Sector[] = [
  '전체',
  'Technology',
  'Communication',
  'Consumer',
  'Financial',
  'Semiconductor',
]

const metricLabels: Record<Metric, string> = {
  changePercent: '당일 등락률',
  qualityScore: '품질 점수',
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value > 1000 ? 0 : 2,
  }).format(value)
}

function formatPercent(value: number) {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`
}

function formatMarketCap(value: number) {
  if (value >= 1_000_000_000_000) return `$${(value / 1_000_000_000_000).toFixed(2)}T`
  return `$${(value / 1_000_000_000).toFixed(0)}B`
}

function mergeSnapshot(snapshot?: MarketSnapshot) {
  if (!snapshot) {
    return {
      indices: fallbackIndices,
      stocks: blueChipUniverse,
      sparkline: fallbackSparkline,
      summary: fallbackMarketSummary,
      generatedAt: new Date().toISOString(),
      source: 'fallback',
    }
  }

  const stocks = blueChipUniverse.map((stock) => ({
    ...stock,
    ...snapshot.stocks.find((live) => live.symbol === stock.symbol),
  }))

  const indices = fallbackIndices.map((index) => ({
    ...index,
    ...snapshot.indices.find((live) => live.symbol === index.symbol),
  }))

  return {
    indices,
    stocks,
    sparkline: snapshot.sparkline.length ? snapshot.sparkline : fallbackSparkline,
    summary: snapshot.summary.length ? snapshot.summary : fallbackMarketSummary,
    generatedAt: snapshot.generatedAt,
    source: snapshot.source,
  }
}

function App() {
  const [selectedSector, setSelectedSector] = useState<Sector>('전체')
  const [metric, setMetric] = useState<Metric>('changePercent')
  const [snapshot, setSnapshot] = useState<MarketSnapshot | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadMarketData(markLoading = true) {
    if (markLoading) setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/market')
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const nextSnapshot = (await response.json()) as MarketSnapshot
      setSnapshot(nextSnapshot)
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : '데이터 갱신 실패')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let isMounted = true

    fetch('/api/market')
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<MarketSnapshot>
      })
      .then((nextSnapshot) => {
        if (isMounted) setSnapshot(nextSnapshot)
      })
      .catch((nextError: unknown) => {
        if (isMounted) {
          setError(nextError instanceof Error ? nextError.message : '데이터 갱신 실패')
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const data = useMemo(() => mergeSnapshot(snapshot), [snapshot])

  const filteredStocks = useMemo(() => {
    return data.stocks
      .filter((stock) => selectedSector === '전체' || stock.sector === selectedSector)
      .sort((a, b) => b[metric] - a[metric])
  }, [data.stocks, metric, selectedSector])

  const chartData = filteredStocks.map((stock) => ({
    symbol: stock.symbol,
    value: metric === 'changePercent' ? stock.changePercent : stock.qualityScore,
    changePercent: stock.changePercent,
    qualityScore: stock.qualityScore,
  }))

  const leaders = [...data.stocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, 3)
  const laggards = [...data.stocks].sort((a, b) => a.changePercent - b.changePercent).slice(0, 3)

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <TrendingUp size={22} strokeWidth={2.4} />
          </div>
          <div>
            <span>BlueChip Today</span>
            <p>미국 우량주 시장 동향</p>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="timestamp">
            {new Intl.DateTimeFormat('ko-KR', {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(data.generatedAt))}
          </span>
          <button className="icon-button" type="button" onClick={() => loadMarketData()} disabled={loading}>
            <RefreshCw size={18} className={loading ? 'spin' : ''} />
            <span>갱신</span>
          </button>
        </div>
      </header>

      <section className="market-grid">
        <div className="panel market-pulse">
          <div className="section-title">
            <Activity size={18} />
            <h1>오늘 시장 동향</h1>
          </div>
          <div className="index-list">
            {data.indices.map((index) => (
              <IndexRow key={index.symbol} index={index} />
            ))}
          </div>
          <div className="sparkline-wrap">
            <ResponsiveContainer width="100%" height={126}>
              <LineChart data={data.sparkline} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="#e7eaee" vertical={false} />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#67717d' }} />
                <YAxis width={38} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#67717d' }} domain={['dataMin - 0.2', 'dataMax + 0.2']} />
                <Tooltip content={<ChartTooltip suffix="%" />} />
                <Line isAnimationActive={false} type="monotone" dataKey="nasdaq" stroke="#0f9f6e" strokeWidth={2.6} dot={false} name="Nasdaq" />
                <Line isAnimationActive={false} type="monotone" dataKey="sp500" stroke="#243447" strokeWidth={2.2} dot={false} name="S&P 500" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel performance-panel">
          <div className="panel-head">
            <div className="section-title">
              <BarChart3 size={18} />
              <h2>우량주 성과 그래프</h2>
            </div>
            <div className="segmented">
              {(Object.keys(metricLabels) as Metric[]).map((nextMetric) => (
                <button
                  key={nextMetric}
                  type="button"
                  className={metric === nextMetric ? 'active' : ''}
                  onClick={() => setMetric(nextMetric)}
                >
                  {metricLabels[nextMetric]}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={342}>
            <BarChart data={chartData} margin={{ top: 20, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid stroke="#e7eaee" vertical={false} />
              <XAxis dataKey="symbol" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#52606d' }} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: '#52606d' }}
                domain={metric === 'changePercent' ? [-1.2, 2.6] : [0, 100]}
              />
              <Tooltip content={<ChartTooltip suffix={metric === 'changePercent' ? '%' : '점'} />} />
              <ReferenceLine y={0} stroke="#9aa8b3" strokeDasharray="3 3" />
              <Bar dataKey="value" radius={[5, 5, 0, 0]} barSize={34} minPointSize={2} isAnimationActive={false}>
                {chartData.map((entry) => (
                  <Cell key={entry.symbol} fill={entry.value >= 0 ? '#0f9f6e' : '#d34b4b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <aside className="panel summary-panel">
          <div className="section-title">
            <CircleDollarSign size={18} />
            <h2>오늘 시장 요약</h2>
          </div>
          <ul className="summary-list">
            {data.summary.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="leader-board">
            <MiniRanking title="상대 강세" items={leaders} positive />
            <MiniRanking title="방어 확인" items={laggards} />
          </div>
        </aside>
      </section>

      <section className="table-section">
        <div className="table-toolbar">
          <div>
            <div className="section-title">
              <ShieldCheck size={18} />
              <h2>우량주만 선별</h2>
            </div>
            <p>대형 시가총액, 이익 안정성, 시장 대표성을 기준으로 제한한 목록입니다.</p>
          </div>
          <div className="tabs" role="tablist" aria-label="섹터 필터">
            {sectors.map((sector) => (
              <button
                key={sector}
                type="button"
                className={selectedSector === sector ? 'active' : ''}
                onClick={() => setSelectedSector(sector)}
              >
                {sector}
              </button>
            ))}
          </div>
        </div>

        <div className="rules-row">
          {qualityRules.map((rule) => (
            <span key={rule}>{rule}</span>
          ))}
        </div>

        <div className="stock-table-wrap">
          <table className="stock-table">
            <thead>
              <tr>
                <th>종목</th>
                <th>섹터</th>
                <th>가격</th>
                <th>등락률</th>
                <th>시가총액</th>
                <th>품질</th>
                <th>선별 근거</th>
              </tr>
            </thead>
            <tbody>
              {filteredStocks.map((stock) => (
                <tr key={stock.symbol}>
                  <td>
                    <strong>{stock.symbol}</strong>
                    <span>{stock.name}</span>
                  </td>
                  <td>{stock.sector}</td>
                  <td>{formatCurrency(stock.price)}</td>
                  <td className={stock.changePercent >= 0 ? 'positive' : 'negative'}>
                    {stock.changePercent >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                    {formatPercent(stock.changePercent)}
                  </td>
                  <td>{formatMarketCap(stock.marketCap)}</td>
                  <td>
                    <div className="quality-meter">
                      <span style={{ width: `${stock.qualityScore}%` }} />
                    </div>
                    {stock.qualityScore}
                  </td>
                  <td>{stock.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="disclaimer">
        <strong>정보 제공용:</strong> 투자 조언이 아니며, 공개 quote 갱신을 우선 시도하고 실패 시 2026-06-09 시장 스냅샷을 표시합니다. 데이터 상태: {data.source}.
        {error ? <span> 현재 라이브 갱신 오류: {error}</span> : null}
      </footer>
    </main>
  )
}

function IndexRow({ index }: { index: MarketIndex }) {
  return (
    <div className="index-row">
      <div>
        <strong>{index.name}</strong>
        <span>{index.symbol}</span>
      </div>
      <div className="index-value">
        <strong>{formatCurrency(index.price)}</strong>
        <span className={index.changePercent >= 0 ? 'positive' : 'negative'}>
          {formatPercent(index.changePercent)}
        </span>
      </div>
    </div>
  )
}

function MiniRanking({ title, items, positive = false }: { title: string; items: BlueChipStock[]; positive?: boolean }) {
  return (
    <div className="mini-ranking">
      <span>{title}</span>
      {items.map((item) => (
        <div key={`${title}-${item.symbol}`}>
          <strong>{item.symbol}</strong>
          <em className={positive ? 'positive' : item.changePercent >= 0 ? 'positive' : 'negative'}>
            {formatPercent(item.changePercent)}
          </em>
        </div>
      ))}
    </div>
  )
}

function ChartTooltip({
  active,
  payload,
  label,
  suffix,
}: {
  active?: boolean
  payload?: TooltipPayload[]
  label?: string
  suffix: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((entry) => (
        <span key={entry.name}>
          {entry.name}: {Number(entry.value).toFixed(2)}
          {suffix}
        </span>
      ))}
    </div>
  )
}

export default App
