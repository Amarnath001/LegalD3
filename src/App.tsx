import { useMemo, useState } from 'react'
import CourtDistributionPanel from './components/CourtDistributionPanel'
import CaseTimelineChart from './components/CaseTimelineChart'
import CaseTable from './components/CaseTable'
import FilterPanel from './components/FilterPanel'
import JudgeWinRateChart from './components/JudgeWinRateChart'
import KpiCards from './components/KpiCards'
import OutcomeBarChart from './components/OutcomeBarChart'
import { cases } from './data/cases'
import './App.css'
import type { DashboardFilters } from './types'
import {
  calculateDashboardMetrics,
  filterCases,
  getDashboardFilterOptions,
  INITIAL_FILTERS,
  searchCases,
} from './utils/dashboard'

function App() {
  const [filters, setFilters] = useState<DashboardFilters>(INITIAL_FILTERS)
  const [searchQuery, setSearchQuery] = useState('')

  const filterOptions = useMemo(() => getDashboardFilterOptions(cases), [])

  const filteredCases = useMemo(() => filterCases(cases, filters), [filters])
  const searchedCases = useMemo(
    () => searchCases(filteredCases, searchQuery),
    [filteredCases, searchQuery],
  )
  const metrics = useMemo(
    () => calculateDashboardMetrics(filteredCases),
    [filteredCases],
  )

  const handleFilterChange = <K extends keyof DashboardFilters>(
    key: K,
    value: DashboardFilters[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const resetFilters = () => setFilters(INITIAL_FILTERS)

  return (
    <main className="dashboard">
      <header className="header">
        <h1>Legal Analytics Dashboard</h1>
        <p>
          Interactive visual exploration of litigation outcomes, courts, judges,
          and case trends.
        </p>
      </header>

      <FilterPanel
        filters={filters}
        practiceAreas={filterOptions.practiceAreas}
        courts={filterOptions.courts}
        outcomes={filterOptions.outcomes}
        years={filterOptions.years}
        onFilterChange={handleFilterChange}
        onReset={resetFilters}
      />

      <KpiCards metrics={metrics} />

      <section className="contentGrid">
        <OutcomeBarChart data={filteredCases} />
        <CaseTimelineChart data={filteredCases} />
        <CourtDistributionPanel data={filteredCases} />
        <JudgeWinRateChart data={filteredCases} />
      </section>

      <CaseTable
        data={searchedCases}
        totalMatchingCases={searchedCases.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <footer className="footer">
        Built with React, TypeScript, D3, and SVG
      </footer>
    </main>
  )
}

export default App
