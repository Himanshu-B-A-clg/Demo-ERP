import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { useData, repairDemoAccounts } from '@/data/store'
import type { Role } from '@/types'
import {
  Building2,
  GraduationCap,
  Shield,
  UserCog,
  Users,
  UserSquare2,
  BookOpen,
  LogIn,
  Sparkles,
  Store,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  RefreshCcw,
} from 'lucide-react'

const ROLE_META: Record<Role, { label: string; icon: typeof Shield; color: string; note?: string }> = {
  admin: { label: 'Administrator', icon: Shield, color: 'bg-rose-100 text-rose-700 border-rose-200' },
  principal: { label: 'Principal', icon: Building2, color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  hod: { label: 'Head of Department', icon: UserCog, color: 'bg-violet-100 text-violet-700 border-violet-200' },
  faculty: { label: 'Faculty', icon: BookOpen, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  student: { label: 'Student', icon: GraduationCap, color: 'bg-sky-100 text-sky-700 border-sky-200' },
  parent: { label: 'Parent / Guardian', icon: UserSquare2, color: 'bg-amber-100 text-amber-700 border-amber-200' },
  storekeeper: { label: 'Store Keeper', icon: Store, color: 'bg-teal-100 text-teal-700 border-teal-200' },
}

export default function LoginPage() {
  const { loginByEmail, user } = useAuth()
  const navigate = useNavigate()
  const users = useData((d) => d.users)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showDemoList, setShowDemoList] = useState(false)

  if (user) {
    navigate('/', { replace: true })
  }

  // One representative demo account per role, surfaced for convenience only.
  const demoAccounts = useMemo(() => {
    const order: Role[] = ['admin', 'principal', 'hod', 'faculty', 'student', 'parent', 'storekeeper']
    return order
      .map((r) => {
        const u = users.find((x) => x.role === r)
        if (!u) return null
        return {
          role: r,
          name: u.name,
          email: u.email,
          password: u.password || 'any password',
        }
      })
      .filter(Boolean) as { role: Role; name: string; email: string; password: string }[]
  }, [users])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim()) {
      setError('Please enter your email.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }
    setLoading(true)
    const result = loginByEmail(email.trim(), password)
    setLoading(false)
    if (!result.ok) {
      setError(result.message || 'Unable to sign in.')
      return
    }
    navigate('/', { replace: true })
  }

  function fillDemo(acc: { email: string; password: string }) {
    setEmail(acc.email)
    setPassword(acc.password === 'any password' ? 'demo' : acc.password)
    setError('')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <main className="w-full flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-brand-700 flex items-center justify-center text-white">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold">JJMMC ERP</div>
              <div className="text-xs text-slate-500">Medical College Management</div>
            </div>
          </div>

          <div className="card p-7">
            <h2 className="text-2xl font-bold text-slate-800">Welcome back</h2>
            <p className="text-sm text-slate-500 mt-1">
              Sign in with your JJMMC ERP account. Your role and dashboard are
              detected automatically.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    className="input pl-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@jjmmc.edu.in"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Password</label>
                  <button
                    type="button"
                    className="text-xs text-brand-700 hover:underline"
                    onClick={() => alert('Please contact the administrator to reset your password.')}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="input pl-9 pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full">
                <LogIn className="w-4 h-4" />
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowDemoList((v) => !v)}
              className="mt-6 w-full flex items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-800 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                Demo accounts — click to auto-fill credentials
              </span>
              {showDemoList ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showDemoList && (
              <div className="mt-3 space-y-1.5">
                {demoAccounts.map((acc) => {
                  const meta = ROLE_META[acc.role]
                  const Icon = meta.icon
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => fillDemo(acc)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/40 text-left transition"
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center border ${meta.color}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-700">{meta.label}</div>
                        <div className="text-[11px] text-slate-500 truncate">{acc.email}</div>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded">
                        {acc.password}
                      </div>
                    </button>
                  )
                })}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-slate-400 leading-snug flex-1">
                    Click any account to auto-fill credentials. All seven demo accounts
                    use fixed passwords. Data is stored locally and synced to Firestore.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      repairDemoAccounts()
                      setError('')
                    }}
                    title="Restore the seven demo accounts to their default emails and passwords"
                    className="text-[11px] inline-flex items-center gap-1 text-brand-700 hover:text-brand-800 font-semibold whitespace-nowrap"
                  >
                    <RefreshCcw className="w-3 h-3" /> Reset demo accounts
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-slate-400 mt-4 text-center">
            Need an account? Contact your administrator.
          </p>
        </div>
      </main>
    </div>
  )
}
