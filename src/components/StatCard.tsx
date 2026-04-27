import type { LucideIcon } from 'lucide-react'

export default function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  sub,
  tone = 'brand',
}: {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: string
  sub?: string
  tone?: 'brand' | 'indigo' | 'rose' | 'amber' | 'emerald' | 'sky' | 'slate'
}) {
  const tones: Record<string, string> = {
    brand: 'from-brand-50 to-brand-100 text-brand-700 border-brand-100',
    indigo: 'from-indigo-50 to-indigo-100 text-indigo-700 border-indigo-100',
    rose: 'from-rose-50 to-rose-100 text-rose-700 border-rose-100',
    amber: 'from-amber-50 to-amber-100 text-amber-700 border-amber-100',
    emerald: 'from-emerald-50 to-emerald-100 text-emerald-700 border-emerald-100',
    sky: 'from-sky-50 to-sky-100 text-sky-700 border-sky-100',
    slate: 'from-slate-50 to-slate-100 text-slate-700 border-slate-200',
  }
  return (
    <div className="stat-card">
      <div>
        <div className="text-xs text-slate-500 font-medium">{label}</div>
        <div className="text-2xl font-bold text-slate-800 mt-1">{value}</div>
        {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
        {trend && <div className="text-xs text-emerald-600 font-semibold mt-1">{trend}</div>}
      </div>
      <div
        className={`w-11 h-11 rounded-xl bg-gradient-to-br border flex items-center justify-center ${tones[tone]}`}
      >
        <Icon className="w-5 h-5" />
      </div>
    </div>
  )
}
