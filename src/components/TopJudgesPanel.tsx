import { useMemo } from 'react'
import * as d3 from 'd3'
import type { CaseRecord } from '../types'
import RankedListPanel from './RankedListPanel'

interface TopJudgesPanelProps {
  data: CaseRecord[]
}

function TopJudgesPanel({ data }: TopJudgesPanelProps) {
  const items = useMemo(
    () =>
      d3
        .rollups(
          data,
          (group) => group.length,
          (item) => item.judge,
        )
        .sort((a, b) => d3.descending(a[1], b[1]))
        .slice(0, 4)
        .map(([label, value]) => ({ label, value })),
    [data],
  )

  return (
    <RankedListPanel
      title="Most Active Judges"
      items={items}
      emptyMessage="No judge activity for the current filters."
    />
  )
}

export default TopJudgesPanel
