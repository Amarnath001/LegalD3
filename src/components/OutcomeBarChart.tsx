import { useEffect, useId, useMemo, useRef, useState } from 'react'
import * as d3 from 'd3'
import type { CaseRecord, Outcome } from '../types'

interface OutcomeBarChartProps {
  data: CaseRecord[]
}

const OUTCOME_ORDER: Outcome[] = [
  'Plaintiff Win',
  'Defendant Win',
  'Settlement',
  'Dismissed',
]

function OutcomeBarChart({ data }: OutcomeBarChartProps) {
  const titleId = useId()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<SVGSVGElement | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [tooltip, setTooltip] = useState<{
    x: number
    y: number
    outcome: Outcome
    count: number
    visible: boolean
  }>({
    x: 0,
    y: 0,
    outcome: 'Plaintiff Win',
    count: 0,
    visible: false,
  })

  const byOutcome = useMemo(
    () =>
      OUTCOME_ORDER.map((outcome) => [
        outcome,
        data.filter((item) => item.outcome === outcome).length,
      ] as const),
    [data],
  )

  useEffect(() => {
    if (!containerRef.current) return

    const observedElement = containerRef.current
    const resizeObserver = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width)
    })

    resizeObserver.observe(observedElement)
    setContainerWidth(observedElement.getBoundingClientRect().width)

    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    if (!chartRef.current || !containerRef.current || containerWidth <= 0) return

    const transition = d3.transition().duration(500).ease(d3.easeCubicOut)
    const svg = d3.select(chartRef.current)

    const width = Math.max(360, Math.floor(containerWidth))
    const height = 280
    const margin = { top: 16, right: 20, bottom: 48, left: 52 }

    svg.attr('viewBox', `0 0 ${width} ${height}`)
    svg.attr('preserveAspectRatio', 'xMinYMin meet')

    const x = d3
      .scaleBand<string>()
      .domain(byOutcome.map(([name]) => name))
      .range([margin.left, width - margin.right])
      .padding(0.28)

    const maxValue = d3.max(byOutcome, ([, value]) => value) ?? 0

    const y = d3
      .scaleLinear()
      .domain([0, maxValue + 2])
      .nice()
      .range([height - margin.bottom, margin.top])

    const xAxisGroup = svg
      .selectAll<SVGGElement, null>('g.x-axis')
      .data([null])
      .join('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x))
      .call((g) => g.select('.domain').attr('stroke', '#d3d8e4'))
      .call((g) => g.selectAll('line').attr('stroke', '#d3d8e4'))
      .call((g) => g.selectAll('text').attr('fill', '#374151').style('font-size', '12px'))

    xAxisGroup.transition(transition).call(d3.axisBottom(x))

    const yAxisGroup = svg
      .selectAll<SVGGElement, null>('g.y-axis')
      .data([null])
      .join('g')
      .attr('class', 'y-axis')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat((value) => `${value}`))
      .call((g) => g.select('.domain').attr('stroke', '#d3d8e4'))
      .call((g) => g.selectAll('line').attr('stroke', '#e7ebf2'))
      .call((g) => g.selectAll('text').attr('fill', '#374151').style('font-size', '12px'))

    yAxisGroup
      .transition(transition)
      .call(d3.axisLeft(y).ticks(5).tickFormat((value) => `${value}`))

    svg
      .selectAll<SVGRectElement, readonly [Outcome, number]>('rect.outcome-bar')
      .data(byOutcome)
      .join('rect')
      .attr('class', 'outcome-bar')
      .attr('x', ([name]) => x(name) ?? 0)
      .attr('width', x.bandwidth())
      .attr('rx', 6)
      .attr('fill', '#3f5efb')
      .on('mousemove', (event, [outcome, count]) => {
        const [xPos, yPos] = d3.pointer(event, containerRef.current)
        setTooltip({
          x: xPos + 10,
          y: yPos - 12,
          outcome,
          count,
          visible: true,
        })
      })
      .on('mouseleave', () => {
        setTooltip((prev) => ({ ...prev, visible: false }))
      })
      .transition(transition)
      .attr('y', ([, value]) => y(value))
      .attr('height', ([, value]) => y(0) - y(value))
  }, [byOutcome, containerWidth])

  const hasData = data.length > 0

  return (
    <article className="panel">
      <h2 id={titleId}>Case Outcomes</h2>
      <div className="chartContainer" ref={containerRef}>
        {hasData ? (
          <>
            <svg
              ref={chartRef}
              role="img"
              aria-labelledby={titleId}
              aria-label="Bar chart showing number of cases by outcome"
            />
            {tooltip.visible && (
              <div
                className="chartTooltip"
                style={{ left: tooltip.x, top: tooltip.y }}
                role="status"
                aria-live="polite"
              >
                <strong>{tooltip.outcome}</strong>
                <span>{tooltip.count} cases</span>
              </div>
            )}
          </>
        ) : (
          <p className="emptyState">No case outcomes available for current filters.</p>
        )}
      </div>
    </article>
  )
}

export default OutcomeBarChart
