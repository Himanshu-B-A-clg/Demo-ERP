import PageHeader from '@/components/PageHeader'
import { resetData } from '@/data/store'
import { Database, Settings as SettingsIcon, RotateCcw, Flame, Moon } from 'lucide-react'
import { useState } from 'react'

export default function SettingsPage() {
  const [dark, setDark] = useState(false)

  function toggleDark() {
    setDark(!dark)
    document.documentElement.classList.toggle('dark', !dark)
  }

  function handleReset() {
    if (confirm('Reset all demo data? This action cannot be undone.')) {
      resetData()
      window.location.reload()
    }
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your account & system preferences" icon={SettingsIcon} />

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Database className="w-4 h-4" /> Backend / Data Source
          </h3>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="text-sm font-semibold text-amber-800">Currently running: Demo Mode</div>
            <p className="text-xs text-amber-700 mt-1">
              All data is stored in browser localStorage and is regenerated on reset. To connect to
              Firebase, update the data layer to use Firebase Firestore & Authentication.
            </p>
            <ol className="list-decimal list-inside text-xs text-amber-700 mt-3 space-y-1">
              <li>Add Firebase project credentials via environment variables.</li>
              <li>Replace <code>src/data/store.ts</code> with Firestore adapters.</li>
              <li>Update <code>AuthContext</code> to use Firebase Auth JWT.</li>
            </ol>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <button className="btn-secondary" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" /> Reset Demo Data
            </button>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold mb-3">Preferences</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
              <div>
                <div className="font-medium text-sm flex items-center gap-2">
                  <Moon className="w-4 h-4" /> Dark Mode
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Experimental. Best in summer evenings.</div>
              </div>
              <button
                onClick={toggleDark}
                className={`w-11 h-6 rounded-full relative transition ${dark ? 'bg-brand-700' : 'bg-slate-300'}`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                    dark ? 'left-5' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
              <div>
                <div className="font-medium text-sm flex items-center gap-2">
                  <Flame className="w-4 h-4" /> Compact Tables
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Show more rows per page.</div>
              </div>
              <span className="text-xs text-slate-400">Coming soon</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
