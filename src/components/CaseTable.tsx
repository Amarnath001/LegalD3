import type { CaseRecord, Outcome } from '../types'

interface CaseTableProps {
  data: CaseRecord[]
  totalMatchingCases: number
  searchQuery: string
  onSearchChange: (value: string) => void
}

const MAX_VISIBLE_ROWS = 20

const OUTCOME_BADGE_CLASS: Record<Outcome, string> = {
  'Plaintiff Win': 'badge badge-plaintiff-win',
  'Defendant Win': 'badge badge-defendant-win',
  Settlement: 'badge badge-settlement',
  Dismissed: 'badge badge-dismissed',
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })
}

function CaseTable({
  data,
  totalMatchingCases,
  searchQuery,
  onSearchChange,
}: CaseTableProps) {
  const visibleRows = data.slice(0, MAX_VISIBLE_ROWS)

  return (
    <section className="panel caseTablePanel" aria-label="Searchable case table">
      <div className="tableHeader">
        <h2>Cases</h2>
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search case name, judge, court, practice area, outcome"
          aria-label="Search cases"
          className="tableSearch"
        />
      </div>

      <p className="tableMeta">Showing {visibleRows.length} of {totalMatchingCases} cases</p>

      {totalMatchingCases === 0 ? (
        <p className="emptyState">No cases match the current filters and search.</p>
      ) : (
        <div className="tableWrapper">
          <table className="caseTable">
            <thead>
              <tr>
                <th>Case Name</th>
                <th>Practice Area</th>
                <th>Court</th>
                <th>Judge</th>
                <th>Filed Date</th>
                <th>Outcome</th>
                <th>Damages</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((item) => (
                <tr key={item.id}>
                  <td>{item.caseName}</td>
                  <td>{item.practiceArea}</td>
                  <td>{item.court}</td>
                  <td>{item.judge}</td>
                  <td>{formatDate(item.filedDate)}</td>
                  <td>
                    <span className={OUTCOME_BADGE_CLASS[item.outcome]}>{item.outcome}</span>
                  </td>
                  <td>{formatCurrency(item.damages)}</td>
                  <td>{item.durationDays} days</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default CaseTable
