import { useEffect, useId, useMemo, useRef, useState } from 'react'
import * as d3 from 'd3'
import type { CaseRecord } from '../types'

interface CaseTimelineChartProps {
  data: CaseRecord[]
}

type MonthlyPoint = {
  month: Date
  count: number
}

function CaseTimelineChart({ data }: CaseTimelineChartProps) {
  const titleId = useId()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [tooltip, setTooltip] = useState<{
    x: number
    y: number
    monthLabel: string
    count: number
    visible: boolean
  }>({
    x: 0,
    y: 0,
    monthLabel: '',
    count: 0,
    visible: false,
  })

  const monthlyData = useMemo<MonthlyPoint[]>(() => {
    if (data.length === 0) return []

    return d3
      .rollups(
        data,
        (group) => group.length,
        (item) => d3.timeMonth(new Date(item.filedDate)).getTime(),
      )
      .map(([monthTs, count]) => ({ month: new Date(monthTs), count }))
      .sort((a, b) => d3.ascending(a.month.getTime(), b.month.getTime()))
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

    const svg = d3.select(svgRef.current)
    const width = Math.max(420, Math.floor(containerWidth))
    const height = 300
    const margin = { top: 16, right: 18, bottom: 42, left: 48 }
    const transition = d3.transition().duration(500).ease(d3.easeCubicOut)

    svg.attr('viewBox', `0 0 ${width} ${height}`)
    svg.attr('preserveAspectRatio', 'xMinYMin meet')

    if (monthlyData.length === 0) {
      svg.selectAll('*').remove()
      return
    }

    const x = d3
      .scaleTime()
      .domain(d3.extent(monthlyData, (item) => item.month) as [Date, Date])
      .range([margin.left, width - margin.right])

    const y = d3
      .scaleLinear()
      .domain([0, (d3.max(monthlyData, (item) => item.count) ?? 0) + 1])
      .nice()
      .range([height - margin.bottom, margin.top])

    const xAxisGroup = svg
      .selectAll<SVGGElement, null>('g.x-axis')
      .data([null])
      .join('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(6)
          .tickFormat((value) => d3.timeFormat('%b %Y')(value as Date)),
      )
      .call((g) => g.select('.domain').attr('stroke', '#d3d8e4'))
      .call((g) => g.selectAll('line').attr('stroke', '#d3d8e4'))
      .call((g) => g.selectAll('text').attr('fill', '#374151').style('font-size', '11px'))

    xAxisGroup
      .transition(transition)
      .call(
        d3
          .axisBottom(x)
          .ticks(6)
          .tickFormat((value) => d3.timeFormat('%b %Y')(value as Date)),
      )

    const yAxisGroup = svg
      .selectAll<SVGGElement, null>('g.y-axis')
      .data([null])
      .join('g')
      .attr('class', 'y-axis')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5))
      .call((g) => g.select('.domain').attr('stroke', '#d3d8e4'))
      .call((g) => g.selectAll('line').attr('stroke', '#e7ebf2'))
      .call((g) => g.selectAll('text').attr('fill', '#374151').style('font-size', '12px'))

    yAxisGroup.transition(transition).call(d3.axisLeft(y).ticks(5))

    const lineGenerator = d3
      .line<MonthlyPoint>()
      .x((item) => x(item.month))
      .y((item) => y(item.count))
      .curve(d3.curveMonotoneX)

    svg
      .selectAll<SVGPathElement, MonthlyPoint[]>('path.timeline-line')
      .data([monthlyData])
      .join('path')
      .attr('class', 'timeline-line')
      .attr('fill', 'none')
      .attr('stroke', '#4f46e5')
      .attr('stroke-width', 2.5)
      .transition(transition)
      .attr('d', lineGenerator)

    svg
      .selectAll<SVGCircleElement, MonthlyPoint>('circle.timeline-dot')
      .data(monthlyData, (item) => item.month.toISOString())
      .join(
        (enter) =>
          enter
            .append('circle')
            .attr('class', 'timeline-dot')
            .attr('cx', (item) => x(item.month))
            .attr('cy', (item) => y(item.count))
            .attr('r', 0)
            .attr('fill', '#4f46e5')
            .call((sel) => sel.transition(transition).attr('r', 4)),
        (update) => update,
        (exit) => exit.call((sel) => sel.transition(transition).attr('r', 0).remove()),
      )
      .on('mousemove', (event, item) => {
        const [xPos, yPos] = d3.pointer(event, containerRef.current)
        setTooltip({
          x: xPos + 10,
          y: yPos - 10,
          monthLabel: d3.timeFormat('%B %Y')(item.month),
          count: item.count,
          visible: true,
        })
      })
      .on('mouseleave', () => {
        setTooltip((prev) => ({ ...prev, visible: false }))
      })
      .transition(transition)
      .attr('cx', (item) => x(item.month))
      .attr('cy', (item) => y(item.count))
      .attr('r', 4)
  }, [monthlyData, containerWidth])

  return (
    <article className="panel">
      <h2 id={titleId}>Case Filing Timeline</h2>
      <div className="chartContainer" ref={containerRef}>
        {monthlyData.length === 0 ? (
          <p className="emptyState">No case filings match the selected filters.</p>
        ) : (
          <>
            <svg
              ref={svgRef}
              role="img"
              aria-labelledby={titleId}
              aria-label="Line chart showing filed cases by month"
            />
            {tooltip.visible && (
              <div
                className="chartTooltip"
                style={{ left: tooltip.x, top: tooltip.y }}
                role="status"
                aria-live="polite"
              >
                <strong>{tooltip.monthLabel}</strong>
                <span>{tooltip.count} cases filed</span>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  )
}

export default CaseTimelineChart
