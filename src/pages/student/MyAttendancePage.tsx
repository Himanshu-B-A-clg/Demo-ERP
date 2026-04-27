import { useAuth } from '@/auth/AuthContext'
import PageHeader from '@/components/PageHeader'
import { useData } from '@/data/store'
import { getAllowedSubjectsForYear } from '@/data/academic'
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { ClipboardCheck, CalendarDays, ArrowRight, TrendingUp, AlertTriangle } from 'lucide-react'
import DataTable, { type Column } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import type { AttendanceRecord } from '@/types'
import StatCard from '@/components/StatCard'
import { Link } from 'react-router-dom'
import { useMemo } from 'react'

const MIN_REQUIRED = 75

export default function MyAttendancePage() {
  const { user } = useAuth()
  const me = useData((d) => d.students.find((s) => s.id === user?.linkedId))
  // Restrict to the student's current year's subjects only — older years are
  // archived and not shown on the live attendance dashboard.
  const allRecords = useData((d) => d.attendance.filter((a) => a.studentId === user?.linkedId))
  const currentYearSubjects = me ? getAllowedSubjectsForYear(me.year) : []
  const subjectAllowed = useMemo(() => {
    const s = new Set(currentYearSubjects.map((x) => x.toLowerCase()))
    return (subj: string) => s.has(subj.toLowerCase())
  }, [currentYearSubjects])
  const records = useMemo(
    () => (me ? allRecords.filter((a) => subjectAllowed(a.subject)) : allRecords),
    [allRecords, me, subjectAllowed]
  )

  const stats = useMemo(() => {
    const total = records.length
    const present = records.filter((a) => a.status === 'Present').length
    const absent = records.filter((a) => a.status === 'Absent').length
    const late = records.filter((a) => a.status === 'Late').length
    const leave = records.filter((a) => a.status === 'Leave').length
    return {
      total, present, absent, late, leave,
      pct: total ? Math.round((present / total) * 100) : 0,
    }
  }, [records])

  // Subject-wise attendance percentage for bar chart
  const subjectData = useMemo(() => {
    const bySubject: Record<string, { total: number; present: number }> = {}
    for (const r of records) {
      if (!bySubject[r.subject]) bySubject[r.subject] = { total: 0, present: 0 }
      bySubject[r.subject].total++
      if (r.status === 'Present') bySubject[r.subject].present++
    }
    return Object.entries(bySubject)
      .map(([subject, { total, present }]) => ({
        subject,
        pct: total ? Math.round((present / total) * 100) : 0,
        total,
        present,
      }))
      .sort((a, b) => b.pct - a.pct)
  }, [records])

  // Monthly trend of attendance % over time for line chart
  const trendData = useMemo(() => {
    const byMonth: Record<string, { total: number; present: number }> = {}
    for (const r of records) {
      const key = r.date.slice(0, 7) // YYYY-MM
      if (!byMonth[key]) byMonth[key] = { total: 0, present: 0 }
      byMonth[key].total++
      if (r.status === 'Present') byMonth[key].present++
    }
    const entries = Object.entries(byMonth).sort(([a], [b]) => a.localeCompare(b))
    return entries.map(([month, { total, present }]) => ({
      month: formatMonth(month),
      attendance: total ? Math.round((present / total) * 100) : 0,
      present,
      total,
    }))
  }, [records])

  // Recent 14 days — present/absent bar chart
  const dailyData = useMemo(() => {
    const byDate: Record<string, { total: number; present: number; absent: number; late: number; leave: number }> = {}
    for (const r of records) {
      if (!byDate[r.date]) byDate[r.date] = { total: 0, present: 0, absent: 0, late: 0, leave: 0 }
      byDate[r.date].total++
      const key = r.status.toLowerCase() as 'present' | 'absent' | 'late' | 'leave'
      byDate[r.date][key]++
    }
    return Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, d]) => ({ date: date.slice(5), ...d }))
  }, [records])

  const columns: Column<AttendanceRecord>[] = [
    { key: 'date', header: 'Date', sortable: true },
    { key: 'subject', header: 'Subject', sortable: true },
    { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    { key: 'markedVia', header: 'Method' },
  ]

  const belowRequired = stats.pct < MIN_REQUIRED
  const pieData = [
    { label: 'Present', value: stats.present, fill: '#059669' },
    { label: 'Absent',  value: stats.absent,  fill: '#E11D48' },
    { label: 'Late',    value: stats.late,    fill: '#D97706' },
    { label: 'Leave',   value: stats.leave,   fill: '#475569' },
  ].filter((d) => d.value > 0)

  return (
    <div>
      <PageHeader
        title="My Attendance"
        subtitle={
          me
            ? `${me.year} attendance — updates in real time as faculty mark the register`
            : 'Your class attendance updates in real time as faculty mark the register'
        }
        icon={ClipboardCheck}
        actions={
          <Link to="/me/timetable" className="btn-secondary">
            <CalendarDays className="w-4 h-4" /> My Timetable
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      {belowRequired && stats.total > 0 && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-semibold text-rose-800">
              Attendance below minimum ({stats.pct}% vs {MIN_REQUIRED}% required)
            </div>
            <div className="text-xs text-rose-700/90 mt-0.5">
              You need to attend your next {estimateClassesNeeded(stats.present, stats.total, MIN_REQUIRED)} classes
              consecutively to reach {MIN_REQUIRED}%. Contact your mentor if you need support.
            </div>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard
          label="Overall Attendance"
          value={stats.pct + '%'}
          icon={ClipboardCheck}
          tone={stats.pct >= MIN_REQUIRED ? 'emerald' : 'rose'}
          sub={`Min ${MIN_REQUIRED}% required`}
        />
        <StatCard label="Present" value={stats.present} icon={ClipboardCheck} tone="emerald" />
        <StatCard label="Absent" value={stats.absent} icon={ClipboardCheck} tone="rose" />
        <StatCard label="Total Classes" value={stats.total} icon={ClipboardCheck} tone="brand" />
      </div>

      <div className="grid lg:grid-cols-5 gap-4 mb-4">
        <div className="card p-4 lg:col-span-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-brand-700" /> Monthly Trend
              </div>
              <div className="text-xs text-slate-500">
                Your attendance percentage over time vs {MIN_REQUIRED}% requirement
              </div>
            </div>
          </div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  formatter={(value: number, name) =>
                    name === 'attendance' ? [`${value}%`, 'Attendance'] : [value, name]
                  }
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0' }}
                />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  stroke="#0F766E"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey={() => MIN_REQUIRED}
                  stroke="#E11D48"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                  dot={false}
                  name="Required"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </div>

        <div className="card p-4 lg:col-span-2">
          <div className="text-sm font-semibold text-slate-800 mb-2">Overall Breakdown</div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={pieData} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  dataKey="label"
                  type="category"
                  tick={{ fontSize: 12, fill: '#334155' }}
                  width={70}
                />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {pieData.map((d) => <Cell key={d.label} fill={d.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <div className="card p-4">
          <div className="text-sm font-semibold text-slate-800 mb-2">
            Subject-wise Attendance
          </div>
          {subjectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={subjectData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="subject"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={70}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  formatter={(_: any, _n: any, p: any) => [
                    `${p.payload.pct}% (${p.payload.present}/${p.payload.total})`,
                    'Attendance',
                  ]}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0' }}
                />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]}>
                  {subjectData.map((d) => (
                    <Cell
                      key={d.subject}
                      fill={d.pct >= MIN_REQUIRED ? '#059669' : d.pct >= 60 ? '#D97706' : '#E11D48'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </div>

        <div className="card p-4">
          <div className="text-sm font-semibold text-slate-800 mb-2">
            Last 14 Sessions
          </div>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="present" stackId="a" fill="#059669" name="Present" radius={[0, 0, 0, 0]} />
                <Bar dataKey="absent"  stackId="a" fill="#E11D48" name="Absent" />
                <Bar dataKey="late"    stackId="a" fill="#D97706" name="Late" />
                <Bar dataKey="leave"   stackId="a" fill="#475569" name="Leave" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </div>
      </div>

      <div className="card">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-800">Attendance Log</div>
          <div className="text-xs text-slate-500">{records.length} record{records.length !== 1 ? 's' : ''}</div>
        </div>
        <DataTable columns={columns} rows={records} pageSize={12} />
      </div>
    </div>
  )
}

function EmptyChart() {
  return (
    <div className="h-[230px] flex items-center justify-center text-xs text-slate-400">
      Not enough data yet
    </div>
  )
}

function formatMonth(yyyyMM: string): string {
  const [y, m] = yyyyMM.split('-')
  const date = new Date(parseInt(y), parseInt(m) - 1, 1)
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
}

function estimateClassesNeeded(present: number, total: number, target: number): number {
  // Need: (present + x) / (total + x) >= target/100
  // present*100 + 100x >= target*(total + x)
  // x*(100 - target) >= target*total - 100*present
  // x >= (target*total - 100*present) / (100 - target)
  const deficit = target * total - 100 * present
  if (deficit <= 0) return 0
  const needed = Math.ceil(deficit / (100 - target))
  return Math.max(needed, 1)
}
