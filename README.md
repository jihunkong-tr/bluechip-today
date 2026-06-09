# BlueChip Today

오늘 미국 주식 시장 흐름과 선별 우량주만 차트/테이블로 보여주는 한국어 대시보드입니다.

## 기능

- S&P 500, Nasdaq 100, Dow 30, Russell 2000 ETF 흐름 요약
- AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, COST, AVGO, BRK.B 우량주 필터링
- 당일 등락률/품질 점수 기준 차트 전환
- 섹터별 필터와 시가총액, 품질 점수, 선별 근거 테이블
- Vercel 서버리스 API(`/api/market`) 기반 데이터 갱신

## 실행

```bash
npm install
npm run dev
```

Vercel API까지 함께 확인하려면:

```bash
vercel dev
```

## 검증

```bash
npm run lint
npm run build
```

## 데이터 고지

이 앱은 정보 제공용이며 투자 조언이 아닙니다. API는 공개 quote 갱신을 우선 시도하고, 외부 quote 요청이 실패하면 2026-06-09 시장 스냅샷을 반환합니다.
