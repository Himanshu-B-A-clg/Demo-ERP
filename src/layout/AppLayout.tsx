import { useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { NAV_ITEMS, BRAND } from './nav'
import { canAccessInternship } from '@/data/academic'
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
  Database,
  RotateCcw,
} from 'lucide-react'
import { resetData } from '@/data/store'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const items = useMemo(() => {
    if (!user) return []
    const internshipPaths = new Set(['/internship'])
    const internshipOk = canAccessInternship(user.role, user.department)
    return NAV_ITEMS.filter((n) => {
      if (!n.roles.includes(user.role)) return false
      // Internship link only visible to clinical HOD/faculty (or admin/principal/student/parent).
      if (internshipPaths.has(n.to) && !internshipOk) return false
      return true
    })
  }, [user])

  const grouped = useMemo(() => {
    const g: Record<string, typeof items> = {}
    for (const it of items) {
      const key = it.group || 'Main'
      g[key] = g[key] || []
      g[key].push(it)
    }
    return g
  }, [items])

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  function handleReset() {
    if (confirm('Reset demo data? This will regenerate all students, faculty, and records.')) {
      resetData()
      window.location.reload()
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 shrink-0 border-r border-slate-200 bg-white flex flex-col transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-600 to-brand-800 text-white flex items-center justify-center shadow-soft">
              <BRAND.icon className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800">{BRAND.name}</div>
              <div className="text-[11px] text-slate-500 -mt-0.5">{BRAND.sub}</div>
            </div>
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {Object.entries(grouped).map(([group, list]) => (
            <div key={group} className="mb-5">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 px-3 mb-2 font-semibold">
                {group}
              </div>
              <ul className="space-y-0.5">
                {list.map((it) => {
                  const Icon = it.icon
                  return (
                    <li key={it.to}>
                      <NavLink
                        to={it.to}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                            isActive
                              ? 'bg-brand-50 text-brand-800 font-semibold border border-brand-100'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4" />
                        <span>{it.label}</span>
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5">
            <div className="flex items-center gap-2 text-amber-800 text-xs font-semibold">
              <Database className="w-3.5 h-3.5" /> Demo Mode
            </div>
            <div className="text-[11px] text-amber-700/80 mt-1">
              All data is stored locally. Firebase integration pending.
            </div>
            <button onClick={handleReset} className="mt-2 text-[11px] text-amber-800 hover:underline inline-flex items-center gap-1">
              <RotateCcw className="w-3 h-3" /> Reset demo data
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur border-b border-slate-200">
          <div className="h-full px-4 lg:px-6 flex items-center gap-3">
            <button className="lg:hidden p-2 text-slate-600" onClick={() => setOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex-1 flex items-center gap-2 max-w-md">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:border-brand-500 outline-none"
                  placeholder="Search students, faculty, fees…"
                />
              </div>
            </div>
            <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            </Link>
            <div className="relative">
              <button
                onClick={() => setUserMenu((o) => !o)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white text-sm font-semibold flex items-center justify-center">
                  {user.name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold text-slate-800">{user.name}</div>
                  <div className="text-[11px] text-slate-500 capitalize">{user.role}</div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>
              {userMenu && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-card py-1 z-50"
                  onMouseLeave={() => setUserMenu(false)}
                >
                  <div className="px-3 py-2 border-b border-slate-100">
                    <div className="text-sm font-semibold">{user.name}</div>
                    <div className="text-xs text-slate-500">{user.email}</div>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setUserMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <User className="w-4 h-4" /> My Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setUserMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 lg:px-6 py-6">
          <div key={location.pathname}>
            <Outlet />
          </div>
        </main>

        <footer className="px-6 py-4 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
          © {new Date().getFullYear()} JJMMC ERP · Demo build · v1.0.0
        </footer>
      </div>

      {open && <div className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden" onClick={() => setOpen(false)} />}
    </div>
  )
}
