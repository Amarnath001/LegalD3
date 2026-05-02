import type {
  CaseRecord,
  DashboardFilterOptions,
  DashboardFilters,
  DashboardMetrics,
} from '../types'

export const INITIAL_FILTERS: DashboardFilters = {
  practiceArea: 'All',
  court: 'All',
  year: 'All',
  outcome: 'All',
}

export function getDashboardFilterOptions(data: CaseRecord[]): DashboardFilterOptions {
  const practiceAreas = [...new Set(data.map((item) => item.practiceArea))]
  const courts = [...new Set(data.map((item) => item.court))]
  const outcomes = [...new Set(data.map((item) => item.outcome))]
  const years = [
    ...new Set(data.map((item) => new Date(item.filedDate).getFullYear().toString())),
  ].sort((a, b) => Number(a) - Number(b))

  return { practiceAreas, courts, outcomes, years }
}

export function filterCases(data: CaseRecord[], filters: DashboardFilters): CaseRecord[] {
  return data.filter((item) => {
    const matchesPracticeArea =
      filters.practiceArea === 'All' || item.practiceArea === filters.practiceArea
    const matchesCourt = filters.court === 'All' || item.court === filters.court
    const matchesYear =
      filters.year === 'All' ||
      new Date(item.filedDate).getFullYear().toString() === filters.year
    const matchesOutcome =
      filters.outcome === 'All' || item.outcome === filters.outcome

    return matchesPracticeArea && matchesCourt && matchesYear && matchesOutcome
  })
}

export function calculateDashboardMetrics(data: CaseRecord[]): DashboardMetrics {
  const totalCases = data.length

  if (totalCases === 0) {
    return {
      totalCases: 0,
      settlementRate: 0,
      averageDamages: 0,
      averageDuration: 0,
    }
  }

  const settlementCount = data.filter((item) => item.outcome === 'Settlement').length
  const settlementRate = (settlementCount / totalCases) * 100
  const averageDamages =
    data.reduce((sum, item) => sum + item.damages, 0) / totalCases
  const averageDuration =
    data.reduce((sum, item) => sum + item.durationDays, 0) / totalCases

  return {
    totalCases,
    settlementRate,
    averageDamages,
    averageDuration,
  }
}

export function searchCases(data: CaseRecord[], searchQuery: string): CaseRecord[] {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  if (!normalizedQuery) return data

  return data.filter((item) =>
    [
      item.caseName,
      item.judge,
      item.court,
      item.practiceArea,
      item.outcome,
    ].some((value) => value.toLowerCase().includes(normalizedQuery)),
  )
}
