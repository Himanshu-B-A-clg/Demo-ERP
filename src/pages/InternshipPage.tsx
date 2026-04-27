import PageHeader from '@/components/PageHeader'
import { useData } from '@/data/store'
import { useAuth } from '@/auth/AuthContext'
import { Briefcase, Plus, Lock } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import DataTable, { type Column } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import type { Internship } from '@/types'
import StatCard from '@/components/StatCard'
import { useMemo } from 'react'
import { canAccessInternship, isClinicalDepartment } from '@/data/academic'

export default function InternshipPage() {
  const { user } = useAuth()
  const internships = useData((d) => d.internships)

  // Clinical HODs can only see interns rotating through *their* department.
  const isHODScoped = user?.role === 'hod' && isClinicalDepartment(user.department)
  const visible = useMemo(() => {
    if (!user) return internships
    if (isHODScoped) return internships.filter((i) => i.department === user.department)
    return internships
  }, [internships, user, isHODScoped])

  const stats = useMemo(() => {
    return {
      total: visible.length,
      inProgress: visible.filter((i) => i.status === 'In Progress').length,
      completed: visible.filter((i) => i.status === 'Completed').length,
      upcoming: visible.filter((i) => i.status === 'Upcoming').length,
    }
  }, [visible])

  // Hard-block direct URL access for users who shouldn't see Internship at all:
  //   • Faculty (any department) — never
  //   • Non-clinical HOD          — never
  if (user && !canAccessInternship(user.role, user.department)) {
    return <Navigate to="/dashboard" replace />
  }

  const columns: Column<Internship>[] = [
    { key: 'studentName', header: 'Student', sortable: true },
    { key: 'department', header: 'Department', sortable: true },
    { key: 'hospital', header: 'Hospital' },
    { key: 'batch', header: 'Batch' },
    { key: 'startDate', header: 'Start', sortable: true },
    { key: 'endDate', header: 'End', sortable: true },
    { key: 'mentor', header: 'Mentor' },
    { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
  ]

  // Only admin/principal can create new internship batches.
  const canCreate = user?.role === 'admin' || user?.role === 'principal'

  return (
    <div>
      <PageHeader
        title="Internship"
        subtitle={
          isHODScoped
            ? `${user!.department} department interns (CRMI rotations)`
            : 'Compulsory Rotating Medical Internship (CRMI) monitoring'
        }
        icon={Briefcase}
        actions={
          canCreate ? (
            <button className="btn-primary">
              <Plus className="w-4 h-4" /> Create Batch
            </button>
          ) : null
        }
      />

      {isHODScoped && (
        <div className="mb-3 inline-flex items-center gap-1.5 text-[11px] text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
          <Lock className="w-3 h-3" /> Scoped to {user!.department}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Total Interns" value={stats.total} icon={Briefcase} tone="brand" />
        <StatCard label="In Progress" value={stats.inProgress} icon={Briefcase} tone="indigo" />
        <StatCard label="Completed" value={stats.completed} icon={Briefcase} tone="emerald" />
        <StatCard label="Upcoming" value={stats.upcoming} icon={Briefcase} tone="amber" />
      </div>

      <DataTable columns={columns} rows={visible} pageSize={12} />
    </div>
  )
}
