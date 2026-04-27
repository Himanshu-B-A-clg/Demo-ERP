import type { Role, YearLevel } from '@/types'

/**
 * MBBS curriculum phase metadata.
 *
 * Phase I  → 1st Year     · Pre-Clinical (13 months)  · Anatomy, Physiology, Biochemistry
 * Phase II → 2nd Year     · Para-Clinical (12 months) · Pathology, Microbiology, Pharmacology
 * Phase III Part 1 → 3rd Year (12 months) · Community Med, Forensic Med (FMT), ENT, Ophthalmology
 * Phase III Part 2 → Final Year (13 months) · General Medicine, General Surgery, OBG, Paediatrics
 * Internship → 12 months CRMI (clinical rotations only)
 */
export interface PhaseInfo {
  /** Short phase tag, e.g. "Phase I". */
  phase: string
  /** Long-form description. */
  description: string
  /** Subjects fixed to this phase / year. */
  subjects: string[]
}

export const PHASE_BY_YEAR: Record<YearLevel, PhaseInfo> = {
  '1st Year': {
    phase: 'Phase I',
    description: 'Pre-Clinical (13 Months)',
    subjects: ['Anatomy', 'Physiology', 'Biochemistry'],
  },
  '2nd Year': {
    phase: 'Phase II',
    description: 'Para-Clinical (12 Months)',
    subjects: ['Pathology', 'Microbiology', 'Pharmacology'],
  },
  '3rd Year': {
    phase: 'Phase III Part 1',
    description: 'Clinical Foundation (12 Months)',
    subjects: ['Community Medicine', 'Forensic Medicine', 'ENT', 'Ophthalmology'],
  },
  '4th Year': {
    phase: 'Phase III Part 1',
    description: 'Clinical Foundation (continued)',
    subjects: ['Community Medicine', 'Forensic Medicine', 'ENT', 'Ophthalmology'],
  },
  'Final Year': {
    phase: 'Phase III Part 2',
    description: 'Clinical (13 Months)',
    subjects: ['General Medicine', 'General Surgery', 'OBG', 'Paediatrics'],
  },
  Internship: {
    phase: 'CRMI',
    description: 'Compulsory Rotating Medical Internship (12 Months)',
    subjects: [
      'General Medicine',
      'General Surgery',
      'OBG',
      'Paediatrics',
      'Community Medicine',
      'ENT',
      'Ophthalmology',
    ],
  },
}

/**
 * Map every department alias used across the codebase to the canonical year
 * the department teaches. Keep all spellings (OBG / OBGY / Paediatrics /
 * Pediatrics / Obstetrics & Gynaecology …) so user data stays compatible.
 */
export const DEPARTMENT_TO_YEAR: Record<string, YearLevel> = {
  Anatomy: '1st Year',
  Physiology: '1st Year',
  Biochemistry: '1st Year',

  Pathology: '2nd Year',
  Microbiology: '2nd Year',
  Pharmacology: '2nd Year',

  'Community Medicine': '3rd Year',
  'Forensic Medicine': '3rd Year',
  FMT: '3rd Year',
  ENT: '3rd Year',
  Ophthalmology: '3rd Year',

  'General Medicine': 'Final Year',
  Medicine: 'Final Year',
  'General Surgery': 'Final Year',
  Surgery: 'Final Year',
  Orthopaedics: 'Final Year',
  Paediatrics: 'Final Year',
  Pediatrics: 'Final Year',
  OBG: 'Final Year',
  OBGY: 'Final Year',
  'Obstetrics & Gynaecology': 'Final Year',
  DVL: 'Final Year',
  Psychiatry: 'Final Year',
  Radiology: 'Final Year',
  Anaesthesiology: 'Final Year',
}

/** Departments that participate in compulsory rotating internship. */
export const CLINICAL_DEPARTMENTS = new Set<string>([
  'General Medicine',
  'Medicine',
  'General Surgery',
  'Surgery',
  'Orthopaedics',
  'Paediatrics',
  'Pediatrics',
  'OBG',
  'OBGY',
  'Obstetrics & Gynaecology',
  'Community Medicine',
  'ENT',
  'Ophthalmology',
  'Forensic Medicine',
  'FMT',
  'Anaesthesiology',
  'Radiology',
  'DVL',
  'Psychiatry',
])

export function isClinicalDepartment(dept?: string | null): boolean {
  return !!dept && CLINICAL_DEPARTMENTS.has(dept)
}

export function getYearForDepartment(dept?: string | null): YearLevel | null {
  if (!dept) return null
  return DEPARTMENT_TO_YEAR[dept] ?? null
}

/**
 * Subjects allowed to appear for a given year.
 * Used to scope Examinations / Assessments / Timetable etc.
 *
 * Clinical Phase III subjects are deliberately *not* allowed in earlier years –
 * matches the constraint:
 *   • Anatomy/Physiology/Biochemistry only show in 1st Year
 *   • Pathology/Microbiology/Pharmacology only show in 2nd Year
 */
export function getAllowedSubjectsForYear(year: YearLevel): string[] {
  return PHASE_BY_YEAR[year]?.subjects ?? []
}

/** Case-insensitive subject match that handles common aliases. */
export function isSubjectAllowedForYear(subject: string, year: YearLevel): boolean {
  if (!subject) return false
  const subj = subject.trim().toLowerCase()
  const allowed = getAllowedSubjectsForYear(year).map((s) => s.toLowerCase())

  // alias normalisation
  const aliases: Record<string, string> = {
    'obstetrics & gynaecology': 'obg',
    obgy: 'obg',
    pediatrics: 'paediatrics',
    medicine: 'general medicine',
    surgery: 'general surgery',
    fmt: 'forensic medicine',
  }
  const norm = aliases[subj] ?? subj
  return allowed.some((a) => (aliases[a] ?? a) === norm || a === subj)
}

/**
 * Returns the year(s) a user is allowed to view / manage.
 *
 *  • admin/principal → every year
 *  • HOD/faculty     → only the year that matches their department.
 *                      Clinical departments additionally include Internship.
 *  • student/parent  → carried from their student record (handled by callers).
 */
export function getAllowedYearsForUser(
  role: Role | undefined,
  department?: string | null
): YearLevel[] {
  if (role === 'admin' || role === 'principal') {
    return ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Internship']
  }
  if (role === 'hod' || role === 'faculty') {
    const y = getYearForDepartment(department)
    if (!y) return []
    return isClinicalDepartment(department) ? [y, 'Internship'] : [y]
  }
  return []
}

/**
 * True if the role/department combination should see Internship pages at all.
 *
 * Rules:
 *   • admin / principal / student / parent → always
 *   • HOD       → only clinical departments
 *   • faculty   → never (internship oversight is reserved for HODs)
 */
export function canAccessInternship(role: Role | undefined, department?: string | null): boolean {
  if (role === 'admin' || role === 'principal' || role === 'student' || role === 'parent') {
    return true
  }
  if (role === 'hod') return isClinicalDepartment(department)
  return false
}

/** Convenience: human-readable phase line, used in subtitles / UI tooltips. */
export function describePhase(year: YearLevel): string {
  const p = PHASE_BY_YEAR[year]
  if (!p) return year
  return `${p.phase}: ${p.description} — Subjects: ${p.subjects.join(', ')}`
}
