import { useEffect, useId, useMemo, useRef, useState } from 'react'
import * as d3 from 'd3'
import type { CaseRecord } from '../types'

interface JudgeWinRateChartProps {
  data: CaseRecord[]
}

type JudgeStat = {
  judge: string
  totalCases: number
  plaintiffWins: number
  decidedCases: number
  winRate: number
}

function JudgeWinRateChart({ data }: JudgeWinRateChartProps) {
  const titleId = useId()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [tooltip, setTooltip] = useState<{
    x: number
    y: number
    judge: string
    winRate: number
    totalCases: number
    visible: boolean
  }>({
    x: 0,
    y: 0,
    judge: '',
    winRate: 0,
    totalCases: 0,
    visible: false,
  })

  const chartData = useMemo<JudgeStat[]>(() => {
    const grouped = d3.group(data, (item) => item.judge)

    return Array.from(grouped, ([judge, cases]) => {
      const totalCases = cases.length
      const plaintiffWins = cases.filter((item) => item.outcome === 'Plaintiff Win').length
      const decidedCases = cases.filter((item) => item.outcome !== 'Settlement').length
      const winRate = decidedCases > 0 ? (plaintiffWins / decidedCases) * 100 : 0

      return {
        judge,
        totalCases,
        plaintiffWins,
        decidedCases,
        winRate,
      }
    })
      .sort((a, b) => d3.descending(a.totalCases, b.totalCases))
      .slice(0, 8)
      .sort((a, b) => d3.descending(a.winRate, b.winRate))
  }, [data])

  useEffect(() => {
    if (!containerRef.current) return

    const element = containerRef.current
    const resizeObserver = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width)
    })

    resizeObserver.observe(element)
    setContainerWidth(element.getBoundingClientRect().width)

    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || containerWidth <= 0) return

    const width = Math.max(380, Math.floor(containerWidth))
    const barHeight = 28
    const chartHeight = Math.max(120, chartData.length * barHeight)
    const margin = { top: 12, right: 24, bottom: 34, left: 170 }
    const height = chartHeight + margin.top + margin.bottom

    const svg = d3.select(svgRef.current)
    const transition = d3.transition().duration(550).ease(d3.easeCubicOut)

    svg.attr('viewBox', `0 0 ${width} ${height}`)
    svg.attr('preserveAspectRatio', 'xMinYMin meet')

    const x = d3
      .scaleLinear()
      .domain([0, Math.max(100, d3.max(chartData, (item) => item.winRate) ?? 0)])
      .nice()
      .range([margin.left, width - margin.right])

    const y = d3
      .scaleBand<string>()
      .domain(chartData.map((item) => item.judge))
      .range([margin.top, height - margin.bottom])
      .padding(0.24)

    const xAxisGroup = svg
      .selectAll<SVGGElement, null>('g.x-axis')
      .data([null])
      .join('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickFormat((value) => `${value}%`),
      )
      .call((g) => g.select('.domain').attr('stroke', '#d3d8e4'))
      .call((g) => g.selectAll('line').attr('stroke', '#d3d8e4'))
      .call((g) => g.selectAll('text').attr('fill', '#374151').style('font-size', '12px'))

    xAxisGroup
      .transition(transition)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickFormat((value) => `${value}%`),
      )

    const yAxisGroup = svg
      .selectAll<SVGGElement, null>('g.y-axis')
      .data([null])
      .join('g')
      .attr('class', 'y-axis')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickSize(0))
      .call((g) => g.select('.domain').remove())
      .call((g) => g.selectAll('text').attr('fill', '#374151').style('font-size', '12px'))

    yAxisGroup.transition(transition).call(d3.axisLeft(y).tickSize(0))

    svg
      .selectAll<SVGRectElement, JudgeStat>('rect.judge-rate-bar')
      .data(chartData, (item) => item.judge)
      .join(
        (enter) =>
          enter
            .append('rect')
            .attr('class', 'judge-rate-bar')
            .attr('x', x(0))
            .attr('y', (item) => y(item.judge) ?? 0)
            .attr('height', y.bandwidth())
            .attr('width', 0)
            .attr('rx', 6)
            .attr('fill', '#2563eb'),
        (update) => update,
        (exit) => exit.transition(transition).attr('width', 0).remove(),
      )
      .on('mousemove', (event, item) => {
        const [xPos, yPos] = d3.pointer(event, containerRef.current)
        setTooltip({
          x: xPos + 12,
          y: yPos - 10,
          judge: item.judge,
          winRate: item.winRate,
          totalCases: item.totalCases,
          visible: true,
        })
      })
      .on('mouseleave', () => {
        setTooltip((prev) => ({ ...prev, visible: false }))
      })
      .transition(transition)
      .attr('x', x(0))
      .attr('y', (item) => y(item.judge) ?? 0)
      .attr('height', y.bandwidth())
      .attr('width', (item) => Math.max(0, x(item.winRate) - x(0)))
  }, [chartData, containerWidth])

  const hasData = chartData.length > 0

  return (
    <article className="panel">
      <h2 id={titleId}>Judge Plaintiff Win Rate</h2>
      <div className="chartContainer" ref={containerRef}>
        {hasData ? (
          <>
            <svg
              ref={svgRef}
              role="img"
              aria-labelledby={titleId}
              aria-label="Horizontal bar chart of plaintiff win rate by judge"
            />
            {tooltip.visible && (
              <div
                className="chartTooltip"
                style={{ left: tooltip.x, top: tooltip.y }}
                role="status"
                aria-live="polite"
              >
                <strong>{tooltip.judge}</strong>
                <span>{tooltip.winRate.toFixed(1)}% plaintiff win rate</span>
                <span>{tooltip.totalCases} total cases</span>
              </div>
            )}
          </>
        ) : (
          <p className="emptyState">No judge win-rate data for current filters.</p>
        )}
      </div>
    </article>
  )
}

export default JudgeWinRateChart
