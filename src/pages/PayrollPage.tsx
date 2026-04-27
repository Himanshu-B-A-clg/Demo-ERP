import { useMemo, useState } from 'react'
import PageHeader from '@/components/PageHeader'
import { useData } from '@/data/store'
import { Banknote, Download, FileSpreadsheet } from 'lucide-react'
import StatCard from '@/components/StatCard'
import DataTable, { type Column } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import type { PayrollEntry } from '@/types'

export default function PayrollPage() {
  const payroll = useData((d) => d.payroll)
  const [month, setMonth] = useState<string>('Apr 2026')

  const months = useMemo(() => Array.from(new Set(payroll.map((p) => p.month))), [payroll])
  const filtered = useMemo(() => payroll.filter((p) => p.month === month), [payroll, month])

  const totals = useMemo(() => {
    const grossBill = filtered.reduce((a, p) => a + p.basic + p.hra + p.da + p.allowances, 0)
    const deductions = filtered.reduce((a, p) => a + p.deductions + p.pf + p.tax, 0)
    const net = filtered.reduce((a, p) => a + p.netPay, 0)
    return { grossBill, deductions, net }
  }, [filtered])

  const columns: Column<PayrollEntry>[] = [
    { key: 'facultyName', header: 'Faculty', sortable: true },
    {
      key: 'basic',
      header: 'Basic',
      render: (p) => '₹' + p.basic.toLocaleString('en-IN'),
    },
    { key: 'hra', header: 'HRA', render: (p) => '₹' + p.hra.toLocaleString('en-IN') },
    { key: 'da', header: 'DA', render: (p) => '₹' + p.da.toLocaleString('en-IN') },
    { key: 'allowances', header: 'Allow.', render: (p) => '₹' + p.allowances.toLocaleString('en-IN') },
    {
      key: 'deductions',
      header: 'Deductions',
      render: (p) => '₹' + (p.deductions + p.pf + p.tax).toLocaleString('en-IN'),
    },
    {
      key: 'netPay',
      header: 'Net Pay',
      sortable: true,
      accessor: (p) => p.netPay,
      render: (p) => <span className="font-semibold">₹{p.netPay.toLocaleString('en-IN')}</span>,
    },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
  ]

  return (
    <div>
      <PageHeader
        title="Payroll"
        subtitle="Automated salary processing · statutory compliance · slips & reports"
        icon={Banknote}
        actions={
          <>
            <button className="btn-secondary">
              <Download className="w-4 h-4" /> Download Slips
            </button>
            <button className="btn-primary">
              <FileSpreadsheet className="w-4 h-4" /> Process Payroll
            </button>
          </>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Gross Bill" value={'₹' + (totals.grossBill / 100000).toFixed(1) + ' L'} icon={Banknote} tone="brand" />
        <StatCard label="Deductions" value={'₹' + (totals.deductions / 100000).toFixed(1) + ' L'} icon={Banknote} tone="amber" />
        <StatCard label="Net Payout" value={'₹' + (totals.net / 100000).toFixed(1) + ' L'} icon={Banknote} tone="emerald" />
        <StatCard label="Employees" value={filtered.length} icon={Banknote} tone="indigo" />
      </div>

      <div className="card p-4 mb-4 flex items-center gap-3 flex-wrap">
        <label className="text-xs font-semibold text-slate-500">Month:</label>
        <select className="input !w-auto" value={month} onChange={(e) => setMonth(e.target.value)}>
          {months.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} rows={filtered} pageSize={10} />
    </div>
  )
}
