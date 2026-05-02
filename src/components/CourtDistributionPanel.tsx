import { useMemo } from 'react'
import * as d3 from 'd3'
import type { CaseRecord } from '../types'
import RankedListPanel from './RankedListPanel'

interface CourtDistributionPanelProps {
  data: CaseRecord[]
}

function CourtDistributionPanel({ data }: CourtDistributionPanelProps) {
  const items = useMemo(
    () =>
      d3
        .rollups(
          data,
          (group) => group.length,
          (item) => item.court,
        )
        .sort((a, b) => d3.descending(a[1], b[1]))
        .map(([label, value]) => ({ label, value })),
    [data],
  )

  return (
    <RankedListPanel
      title="Cases by Court"
      items={items}
      emptyMessage="No cases match the selected filters."
    />
  )
}

export default CourtDistributionPanel
