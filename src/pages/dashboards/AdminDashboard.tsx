import { useMemo } from 'react'
import {
  Users,
  GraduationCap,
  Wallet,
  ClipboardCheck,
  TrendingUp,
  UserCog,
  Store,
  Award,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
  Area,
  AreaChart,
} from 'recharts'
import StatCard from '@/components/StatCard'
import { useData } from '@/data/store'
import { useAuth } from '@/auth/AuthContext'
import { Link } from 'react-router-dom'

const COLORS = ['#0d9488', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#0ea5e9']

export default function AdminDashboard() {
  const { user } = useAuth()
  const data = useData((d) => d)

  const stats = useMemo(() => {
    const totalStudents = data.students.filter((s) => s.status === 'Active').length
    const totalFaculty = data.faculty.filter((f) => f.status === 'Active').length
    const feesCollected = data.fees.filter((f) => f.status === 'Paid').reduce((a, f) => a + f.amount, 0)
    const feesPending = data.fees.filter((f) => f.status !== 'Paid').reduce((a, f) => a + f.amount, 0)
    const admissionsPending = data.admissions.filter((a) => a.status !== 'Enrolled' && a.status !== 'Rejected').length
    return { totalStudents, totalFaculty, feesCollected, feesPending, admissionsPending }
  }, [data])

  const yearDist = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const s of data.students) counts[s.year] = (counts[s.year] || 0) + 1
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [data.students])

  const feeTrend = useMemo(() => {
    const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr']
    return months.map((m, i) => ({
      month: m,
      collected: 1800000 + i * 220000 + Math.floor(Math.random() * 150000),
      pending: 680000 - i * 40000 + Math.floor(Math.random() * 80000),
    }))
  }, [])

  const deptDist = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const f of data.faculty) counts[f.department] = (counts[f.department] || 0) + 1
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([name, value]) => ({ name, value }))
  }, [data.faculty])

  const admissionFunnel = useMemo(() => {
    const labels = ['Pending', 'Under Review', 'Approved', 'Enrolled', 'Rejected']
    return labels.map((l) => ({
      stage: l,
      count: data.admissions.filter((a) => a.status === l).length,
    }))
  }, [data.admissions])

  const storeValue = useMemo(() => {
    const items = data.storeItems || data.store
    const value = items.reduce((a, i) => a + (i.mainStock + i.subStock) * i.unitPrice, 0)
    return value
  }, [data.storeItems, data.store])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Welcome back, {user?.name.split(' ')[0]} 
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Here's the institutional snapshot for today.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Students"
          value={stats.totalStudents}
          icon={GraduationCap}
          trend="+4.2% vs last month"
          tone="brand"
        />
        <StatCard
          label="Faculty Members"
          value={stats.totalFaculty}
          icon={UserCog}
          sub={`${data.departments.length} departments`}
          tone="indigo"
        />
        <StatCard
          label="Fees Collected"
          value={'₹' + (stats.feesCollected / 10000000).toFixed(2) + ' Cr'}
          icon={Wallet}
          trend="+12% YoY"
          tone="emerald"
        />
        <StatCard
          label="Admissions Pending"
          value={stats.admissionsPending}
          icon={Users}
          sub="Awaiting action"
          tone="amber"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-slate-800">Fee Collection Trend</h3>
              <p className="text-xs text-slate-500">Last 6 months</p>
            </div>
            <div className="badge-green">
              <TrendingUp className="w-3 h-3" /> Up 18%
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={feeTrend}>
              <defs>
                <linearGradient id="a1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="a2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
              <Tooltip formatter={(v: any) => `₹${(v / 100000).toFixed(1)}L`} />
              <Legend iconType="circle" />
              <Area type="monotone" dataKey="collected" stroke="#0d9488" fill="url(#a1)" name="Collected" />
              <Area type="monotone" dataKey="pending" stroke="#f59e0b" fill="url(#a2)" name="Pending" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Students by Year</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={yearDist} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {yearDist.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <ul className="space-y-1.5 mt-3">
            {yearDist.map((y, i) => (
              <li key={y.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  {y.name}
                </span>
                <span className="font-semibold">{y.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Admission Funnel</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={admissionFunnel} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} />
              <YAxis dataKey="stage" type="category" tick={{ fontSize: 11 }} axisLine={false} width={90} />
              <Tooltip />
              <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Faculty by Department</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} interval={0} angle={-20} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 flex flex-col">
          <h3 className="font-semibold text-slate-800 mb-3">Quick Insights</h3>
          <div className="space-y-3 text-sm flex-1">
            <Link to="/store" className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100">
              <span className="flex items-center gap-2 text-slate-700">
                <Store className="w-4 h-4 text-brand-600" /> Store Stock Value
              </span>
              <span className="font-semibold">₹{(storeValue / 100000).toFixed(1)}L</span>
            </Link>
            <Link to="/attendance" className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100">
              <span className="flex items-center gap-2 text-slate-700">
                <ClipboardCheck className="w-4 h-4 text-emerald-600" /> Avg. Attendance
              </span>
              <span className="font-semibold">88.4%</span>
            </Link>
            <Link to="/certificates" className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100">
              <span className="flex items-center gap-2 text-slate-700">
                <Award className="w-4 h-4 text-amber-600" /> Certificate Requests
              </span>
              <span className="font-semibold">{data.certificates.filter((c) => c.status === 'Requested').length}</span>
            </Link>
            <Link to="/fees" className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100">
              <span className="flex items-center gap-2 text-slate-700">
                <Wallet className="w-4 h-4 text-rose-600" /> Overdue Fees
              </span>
              <span className="font-semibold text-rose-600">
                ₹{(data.fees.filter((f) => f.status === 'Overdue').reduce((a, f) => a + f.amount, 0) / 100000).toFixed(1)}L
              </span>
            </Link>
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Academic Performance Trend</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={[
            { m: 'Oct', avg: 68 },
            { m: 'Nov', avg: 71 },
            { m: 'Dec', avg: 69 },
            { m: 'Jan', avg: 74 },
            { m: 'Feb', avg: 76 },
            { m: 'Mar', avg: 78 },
            { m: 'Apr', avg: 81 },
          ]}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="m" tick={{ fontSize: 12 }} axisLine={false} />
            <YAxis tick={{ fontSize: 12 }} axisLine={false} domain={[60, 90]} tickFormatter={(v) => `${v}%`} />
            <Tooltip formatter={(v: any) => `${v}%`} />
            <Line type="monotone" dataKey="avg" stroke="#0d9488" strokeWidth={3} dot={{ r: 4 }} name="Avg. Marks" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
