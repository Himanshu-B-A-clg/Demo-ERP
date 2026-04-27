import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, ClipboardCheck, FileText, Wallet, Briefcase, Stethoscope } from 'lucide-react'
import StatCard from '@/components/StatCard'
import { useData } from '@/data/store'
import { useAuth } from '@/auth/AuthContext'
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Bar,
  BarChart,
} from 'recharts'

export default function StudentDashboard() {
  const { user } = useAuth()
  const data = useData((d) => d)
  const me = data.students.find((s) => s.id === user?.linkedId)!

  const myFees = useMemo(() => data.fees.filter((f) => f.studentId === me.id), [data.fees, me.id])
  const due = myFees.filter((f) => f.status !== 'Paid').reduce((a, f) => a + f.amount, 0)

  const myAttendance = useMemo(() => data.attendance.filter((a) => a.studentId === me.id), [data.attendance, me.id])
  const attPct = myAttendance.length
    ? Math.round((myAttendance.filter((a) => a.status === 'Present').length / myAttendance.length) * 100)
    : 90

  const myResults = useMemo(() => data.results.filter((r) => r.studentId === me.id), [data.results, me.id])
  const subjectPerf = useMemo(() => {
    const bySubject: Record<string, { total: number; max: number }> = {}
    for (const r of myResults) {
      bySubject[r.subject] = bySubject[r.subject] || { total: 0, max: 0 }
      bySubject[r.subject].total += r.marksObtained
      bySubject[r.subject].max += r.maxMarks
    }
    return Object.entries(bySubject).map(([name, v]) => ({
      name,
      pct: Math.round((v.total / v.max) * 100),
    }))
  }, [myResults])

  const today = useMemo(() => {
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]
    return data.timetable.filter((t) => t.day === (day === 'Sun' ? 'Mon' : (day as any)) && t.year === me.year).slice(0, 6)
  }, [data.timetable, me.year])

  return (
    <div className="space-y-6">
      <div className="card p-6 bg-gradient-to-br from-brand-700 to-emerald-600 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center text-2xl font-bold">
            {me.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
          </div>
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold">Hello, {me.name.split(' ')[0]} </h1>
            <div className="text-sm text-white/90 mt-1">
              {me.rollNo} · {me.year} · {me.department}
            </div>
            <div className="text-xs text-white/70 mt-1">Mentor: {me.mentor} · CGPA: {me.cgpa}</div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{attPct}%</div>
              <div className="text-[11px] text-white/70">Attendance</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{me.cgpa}</div>
              <div className="text-[11px] text-white/70">CGPA</div>
            </div>
            <div>
              <div className="text-2xl font-bold">₹{(due / 1000).toFixed(0)}K</div>
              <div className="text-[11px] text-white/70">Due</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/me/timetable">
          <StatCard label="Today's Classes" value={today.length} icon={CalendarDays} tone="brand" />
        </Link>
        <Link to="/me/attendance">
          <StatCard label="Attendance" value={attPct + '%'} icon={ClipboardCheck} tone={attPct >= 75 ? 'emerald' : 'rose'} sub="Required: 75%" />
        </Link>
        <Link to="/me/fees">
          <StatCard label="Fees Due" value={'₹' + due.toLocaleString('en-IN')} icon={Wallet} tone={due > 0 ? 'amber' : 'emerald'} />
        </Link>
        <Link to="/me/assessments">
          <StatCard label="Pending Assignments" value={3} icon={BookOpen} tone="indigo" />
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Today's Timetable</h3>
          <ul className="divide-y divide-slate-100">
            {today.map((t) => (
              <li key={t.id} className="py-3 flex items-center gap-3">
                <div className="w-16 text-xs text-slate-500 font-medium">
                  {t.startTime}<br />{t.endTime}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{t.subject}</div>
                  <div className="text-xs text-slate-500">{t.faculty} · {t.room}</div>
                </div>
                <span className="badge-blue">{t.type}</span>
              </li>
            ))}
            {today.length === 0 && <li className="py-8 text-center text-sm text-slate-400">No classes today</li>}
          </ul>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Subject Performance</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={subjectPerf} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip formatter={(v: any) => `${v}%`} />
              <Bar dataKey="pct" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Link to="/me/exams" className="card p-5 hover:shadow-card transition">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="font-semibold">Exam Results</h3>
          </div>
          <p className="text-xs text-slate-500">View your Internal & Final exam results</p>
        </Link>
        <Link to="/me/internship" className="card p-5 hover:shadow-card transition">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
            <h3 className="font-semibold">Internship</h3>
          </div>
          <p className="text-xs text-slate-500">Track your internship progress</p>
        </Link>
        <Link to="/me/clinical" className="card p-5 hover:shadow-card transition">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </div>
            <h3 className="font-semibold">Clinical Posting</h3>
          </div>
          <p className="text-xs text-slate-500">Monitor clinical hours & department rotations</p>
        </Link>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Performance Over Time</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={[
            { m: 'IA1', pct: 62 },
            { m: 'IA2', pct: 68 },
            { m: 'IA3', pct: 72 },
            { m: 'Final', pct: 78 },
          ]}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="m" tick={{ fontSize: 12 }} axisLine={false} />
            <YAxis tick={{ fontSize: 12 }} domain={[50, 100]} tickFormatter={(v) => `${v}%`} />
            <Tooltip formatter={(v: any) => `${v}%`} />
            <Line dataKey="pct" stroke="#0d9488" strokeWidth={3} dot={{ r: 4 }} name="Marks" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
