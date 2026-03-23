import { useState, useEffect } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import api from '../api/axios'
import { initials } from '../utils/format'

function OrgNode({ employee, level = 0 }) {
  const [expanded, setExpanded] = useState(level < 2)
  const [reports, setReports] = useState(null)
  const [loading, setLoading] = useState(false)

  const loadReports = async () => {
    if (reports !== null) { setExpanded(e => !e); return }
    setLoading(true)
    const res = await api.get(`/employees/${employee.id}/`)
    setReports(res.data.direct_reports || [])
    setExpanded(true)
    setLoading(false)
  }

  const hasReports = employee.direct_reports_count > 0 || (reports && reports.length > 0)

  return (
    <div className="relative">
      <div className={`flex items-start gap-2 ${level > 0 ? 'ml-8 mt-2' : ''}`}>
        {level > 0 && <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" style={{ height: 'calc(100% - 20px)', top: 20 }} />}
        <div className="relative z-10 bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-3 hover:border-indigo-300 hover:shadow-md transition-all min-w-64">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm flex-shrink-0">
            {initials(employee.first_name, employee.last_name)}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 text-sm">{employee.first_name} {employee.last_name}</p>
            <p className="text-xs text-gray-500">{employee.job_title}</p>
            <p className="text-xs text-indigo-500">{employee.department_name}</p>
          </div>
          {hasReports && (
            <button onClick={loadReports} className="text-gray-400 hover:text-indigo-600 ml-2">
              {loading ? '...' : expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
          )}
        </div>
      </div>
      {expanded && reports && reports.length > 0 && (
        <div className="relative ml-8 mt-1 border-l-2 border-gray-200 pl-4 space-y-1">
          {reports.map(r => (
            <div key={r.id} className="bg-white rounded-lg border border-gray-100 p-3 flex items-center gap-3 hover:border-indigo-200">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-bold">
                {r.full_name?.[0]}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800">{r.full_name}</p>
                <p className="text-xs text-gray-400">{r.job_title}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function OrgChart() {
  const [topLevel, setTopLevel] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/employees/?ordering=employee_id').then(r => {
      const all = r.data.results || []
      const top = all.filter(e => !e.manager)
      setTopLevel(top.length ? top : all.slice(0, 1))
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="animate-pulse h-64 bg-white rounded-xl" />

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Org Chart</h2>
        <p className="text-sm text-gray-500">Click on employees to expand their team</p>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-x-auto">
        <div className="space-y-3">
          {topLevel.map(emp => <OrgNode key={emp.id} employee={emp} level={0} />)}
        </div>
      </div>
    </div>
  )
}
