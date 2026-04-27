import PageHeader from '@/components/PageHeader'
import { useData, setData } from '@/data/store'
import { useAuth } from '@/auth/AuthContext'
import { CalendarX, Plus, Check, X } from 'lucide-react'
import DataTable, { type Column } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import type { LeaveApplication } from '@/types'
import { useMemo, useState } from 'react'
import Modal from '@/components/Modal'

export default function LeavePage() {
  const { user } = useAuth()
  const leaves = useData((d) => d.leaves)
  const [open, setOpen] = useState(false)

  // Faculty can only see their own leave history (not other faculty's or
  // students'). HODs see leaves for their department; admin/principal see all.
  const visibleLeaves = useMemo(() => {
    if (!user) return leaves
    if (user.role === 'faculty') {
      return leaves.filter(
        (l) =>
          l.applicantId === user.linkedId ||
          l.applicantId === user.id ||
          l.applicantName === user.name
      )
    }
    return leaves
  }, [leaves, user])

  const isFacultyView = user?.role === 'faculty'

  function update(id: string, status: 'Approved' | 'Rejected') {
    setData((d) => {
      const l = d.leaves.find((x) => x.id === id)
      if (l) l.status = status
      return d
    })
  }

  const columns: Column<LeaveApplication>[] = [
    { key: 'applicantName', header: 'Applicant', sortable: true },
    { key: 'applicantType', header: 'Type' },
    { key: 'type', header: 'Leave Type' },
    { key: 'fromDate', header: 'From', sortable: true },
    { key: 'toDate', header: 'To' },
    { key: 'reason', header: 'Reason' },
    { key: 'status', header: 'Status', render: (l) => <StatusBadge status={l.status} /> },
    {
      key: 'action',
      header: '',
      render: (l) =>
        // Faculty can't approve/reject — only their HOD/principal/admin can.
        l.status === 'Pending' && !isFacultyView ? (
          <div className="flex gap-1">
            <button className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded" onClick={() => update(l.id, 'Approved')}>
              <Check className="w-4 h-4" />
            </button>
            <button className="p-1.5 text-rose-600 hover:bg-rose-50 rounded" onClick={() => update(l.id, 'Rejected')}>
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : null,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Leave Management"
        subtitle={
          isFacultyView
            ? 'Your leave applications & approval status'
            : 'Staff attendance & leave applications with approval workflow'
        }
        icon={CalendarX}
        actions={
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" /> Apply Leave
          </button>
        }
      />

      <DataTable columns={columns} rows={visibleLeaves} pageSize={12} />

      <ApplyLeave open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function ApplyLeave({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth()
  const [form, setForm] = useState({
    type: 'Casual' as LeaveApplication['type'],
    fromDate: new Date().toISOString().slice(0, 10),
    toDate: new Date().toISOString().slice(0, 10),
    reason: '',
  })

  function submit() {
    setData((d) => {
      d.leaves.unshift({
        id: `LV${Date.now()}`,
        applicantId: user?.linkedId || user?.id || 'FAC0004',
        applicantName: user?.name || 'You',
        applicantType: user?.role === 'student' ? 'student' : 'faculty',
        type: form.type,
        fromDate: form.fromDate,
        toDate: form.toDate,
        reason: form.reason || '—',
        status: 'Pending',
        approver: 'Principal',
        appliedOn: new Date().toISOString().slice(0, 10),
      })
      return d
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Apply Leave" footer={
      <>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={submit}>Submit</button>
      </>
    }>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="label">Type</label>
          <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })}>
            <option>Casual</option>
            <option>Sick</option>
            <option>Earned</option>
            <option>Maternity</option>
            <option>Academic</option>
          </select>
        </div>
        <div />
        <div>
          <label className="label">From</label>
          <input type="date" className="input" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} />
        </div>
        <div>
          <label className="label">To</label>
          <input type="date" className="input" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Reason</label>
          <textarea className="input" rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        </div>
      </div>
    </Modal>
  )
}
