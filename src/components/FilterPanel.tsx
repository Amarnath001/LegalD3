import type { Court, DashboardFilters, Outcome, PracticeArea } from '../types'

interface FilterPanelProps {
  filters: DashboardFilters
  practiceAreas: PracticeArea[]
  courts: Court[]
  outcomes: Outcome[]
  years: string[]
  onFilterChange: <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) => void
  onReset: () => void
}

function FilterPanel({
  filters,
  practiceAreas,
  courts,
  outcomes,
  years,
  onFilterChange,
  onReset,
}: FilterPanelProps) {
  return (
    <section className="panel filterPanel" aria-label="Dashboard filters">
      <h2>Filters</h2>
      <div className="filterGrid">
        <label>
          <span>Practice Area</span>
          <select
            value={filters.practiceArea}
            onChange={(event) => onFilterChange('practiceArea', event.target.value as DashboardFilters['practiceArea'])}
          >
            <option value="All">All</option>
            {practiceAreas.map((practiceArea) => (
              <option key={practiceArea} value={practiceArea}>
                {practiceArea}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Court</span>
          <select
            value={filters.court}
            onChange={(event) => onFilterChange('court', event.target.value as DashboardFilters['court'])}
          >
            <option value="All">All</option>
            {courts.map((court) => (
              <option key={court} value={court}>
                {court}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Year</span>
          <select
            value={filters.year}
            onChange={(event) => onFilterChange('year', event.target.value)}
          >
            <option value="All">All</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Outcome</span>
          <select
            value={filters.outcome}
            onChange={(event) => onFilterChange('outcome', event.target.value as DashboardFilters['outcome'])}
          >
            <option value="All">All</option>
            {outcomes.map((outcome) => (
              <option key={outcome} value={outcome}>
                {outcome}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button type="button" onClick={onReset} className="resetButton">
        Reset Filters
      </button>
    </section>
  )
}

export default FilterPanel
