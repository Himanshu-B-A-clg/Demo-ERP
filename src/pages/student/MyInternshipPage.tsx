import { useAuth } from '@/auth/AuthContext'
import PageHeader from '@/components/PageHeader'
import { useData } from '@/data/store'
import { Briefcase } from 'lucide-react'
import EmptyState from '@/components/EmptyState'
import { StatusBadge } from '@/components/StatusBadge'

export default function MyInternshipPage() {
  const { user } = useAuth()
  const internships = useData((d) => d.internships.filter((i) => i.studentId === user?.linkedId))

  return (
    <div>
      <PageHeader title="My Internship" subtitle="Compulsory Rotating Medical Internship progress" icon={Briefcase} />

      {internships.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Briefcase}
            title="Internship not yet scheduled"
            description="Internship rotations are assigned to Final Year students. Contact your academic coordinator if you believe this is an error."
          />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {internships.map((i) => (
            <div key={i.id} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{i.department}</h3>
                  <div className="text-xs text-slate-500">{i.hospital} · Batch {i.batch}</div>
                </div>
                <StatusBadge status={i.status} />
              </div>
              <dl className="grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-slate-500">Start</dt><dd>{i.startDate}</dd>
                <dt className="text-slate-500">End</dt><dd>{i.endDate}</dd>
                <dt className="text-slate-500">Mentor</dt><dd>{i.mentor}</dd>
                {i.rating && (<><dt className="text-slate-500">Rating</dt><dd>{i.rating} / 5</dd></>)}
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
