import { useAuth } from '@/auth/AuthContext'
import PageHeader from '@/components/PageHeader'
import { useData } from '@/data/store'
import { FileText, GraduationCap, ClipboardList } from 'lucide-react'
import DataTable, { type Column } from '@/components/DataTable'
import type { ExamResult, ExamType } from '@/types'
import { useMemo, useState } from 'react'
import StatCard from '@/components/StatCard'

type Tab = 'ia' | 'final'

// Internal Assessment grouping covers all formative work: IA, Practical, Viva.
// Final grouping covers summative results: Final & University.
const TAB_TYPES: Record<Tab, ExamType[]> = {
  ia: ['Internal Assessment', 'Practical', 'Viva'],
  final: ['Final', 'University'],
}

const TABS: { id: Tab; label: string; sub: string; icon: typeof FileText }[] = [
  { id: 'ia', label: 'Internal Assessment', sub: 'IA · Practical · Viva', icon: ClipboardList },
  { id: 'final', label: 'Final Exam', sub: 'Final · University', icon: GraduationCap },
]

export default function MyExamsPage() {
  const { user } = useAuth()
  const allResults = useData((d) =>
    d.results.filter((r) => r.studentId === user?.linkedId)
  )

  const [tab, setTab] = useState<Tab>('ia')

  const tabResults = useMemo(
    () => allResults.filter((r) => TAB_TYPES[tab].includes(r.examType)),
    [allResults, tab]
  )

  const tabStats = useMemo(() => {
    if (!tabResults.length) return { count: 0, avg: 0, pass: 0 }
    const avg = Math.round(
      tabResults.reduce((a, r) => a + (r.marksObtained / r.maxMarks) * 100, 0) /
        tabResults.length
    )
    const pass = Math.round(
      (tabResults.filter((r) => r.grade !== 'F').length / tabResults.length) * 100
    )
    return { count: tabResults.length, avg, pass }
  }, [tabResults])

  const tabCounts = useMemo(() => {
    const m: Record<Tab, number> = { ia: 0, final: 0 }
    for (const r of allResults) {
      if (TAB_TYPES.ia.includes(r.examType)) m.ia += 1
      else if (TAB_TYPES.final.includes(r.examType)) m.final += 1
    }
    return m
  }, [allResults])

  const columns: Column<ExamResult>[] = [
    { key: 'subject', header: 'Subject', sortable: true },
    { key: 'examType', header: 'Type', sortable: true },
    {
      key: 'marks',
      header: 'Marks',
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="w-20 h-1.5 bg-slate-200 rounded-full">
            <div
              className={`h-full rounded-full ${
                r.marksObtained / r.maxMarks >= 0.5 ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
              style={{ width: `${(r.marksObtained / r.maxMarks) * 100}%` }}
            />
          </div>
          <span className="font-medium">
            {r.marksObtained}/{r.maxMarks}
          </span>
        </div>
      ),
    },
    {
      key: 'grade',
      header: 'Grade',
      render: (r) => <span className="badge-blue">{r.grade}</span>,
    },
    { key: 'examDate', header: 'Date' },
  ]

  return (
    <div>
      <PageHeader
        title="My Exam Results"
        subtitle="Internal Assessments and Final/University results — split into separate views"
        icon={FileText}
      />

      <div className="card p-1 mb-4 inline-flex gap-1 flex-wrap">
        {TABS.map((t) => {
          const Icon = t.icon
          const on = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition ${
                on ? 'bg-brand-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>
                {t.label}
                <span className="ml-1.5 inline-flex items-center justify-center text-[10px] px-1.5 py-0.5 rounded-full bg-white/20">
                  {tabCounts[t.id]}
                </span>
              </span>
              <span
                className={`text-[10px] hidden sm:inline ${
                  on ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                · {t.sub}
              </span>
            </button>
          )
        })}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        <StatCard
          label={tab === 'ia' ? 'IA Records' : 'Final Records'}
          value={tabStats.count}
          icon={FileText}
          tone="brand"
        />
        <StatCard label="Average" value={tabStats.avg + '%'} icon={FileText} tone="indigo" />
        <StatCard label="Pass Rate" value={tabStats.pass + '%'} icon={FileText} tone="emerald" />
      </div>

      <DataTable columns={columns} rows={tabResults} pageSize={12} />
    </div>
  )
}
