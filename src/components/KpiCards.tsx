import type { DashboardMetrics } from '../types'

interface KpiCardsProps {
  metrics: DashboardMetrics
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function KpiCards({ metrics }: KpiCardsProps) {
  return (
    <section className="kpiGrid" aria-label="Key metrics">
      <article className="card">
        <h2>Total Cases</h2>
        <strong>{metrics.totalCases}</strong>
      </article>
      <article className="card">
        <h2>Settlement Rate</h2>
        <strong>{metrics.settlementRate.toFixed(1)}%</strong>
      </article>
      <article className="card">
        <h2>Average Damages</h2>
        <strong>{formatCurrency(metrics.averageDamages)}</strong>
      </article>
      <article className="card">
        <h2>Average Duration</h2>
        <strong>{Math.round(metrics.averageDuration)} days</strong>
      </article>
    </section>
  )
}

export default KpiCards
