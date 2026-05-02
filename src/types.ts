export type PracticeArea = 'Patent' | 'Employment' | 'Contract' | 'Trademark' | 'Antitrust'

export type Outcome = 'Plaintiff Win' | 'Defendant Win' | 'Settlement' | 'Dismissed'

export type Court =
  | 'N.D. California'
  | 'S.D.N.Y.'
  | 'D. Delaware'
  | 'C.D. California'
  | 'W.D. Texas'

export interface CaseRecord {
  id: string
  caseName: string
  practiceArea: PracticeArea
  court: Court
  judge: string
  filedDate: string
  outcome: Outcome
  damages: number
  durationDays: number
}

export interface DashboardFilters {
  practiceArea: PracticeArea | 'All'
  court: Court | 'All'
  year: string
  outcome: Outcome | 'All'
}

export interface DashboardFilterOptions {
  practiceAreas: PracticeArea[]
  courts: Court[]
  outcomes: Outcome[]
  years: string[]
}

export interface DashboardMetrics {
  totalCases: number
  settlementRate: number
  averageDamages: number
  averageDuration: number
}
