import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, MapPin, Calendar } from 'lucide-react'
import api from '../api/axios'
import { formatDate, initials } from '../utils/format'

export default function EmployeeProfile() {
  const { id } = useParams()
  const [emp, setEmp] = useState(null)

  useEffect(() => { api.get(`/employees/${id}/`).then(r => setEmp(r.data)) }, [id])

  if (!emp) return <div className="animate-pulse h-64 bg-white rounded-xl" />

  const balance = emp.leave_balance || {}

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/employees" className="flex items-center gap-2 text-gray-500 text-sm hover:text-gray-700"><ArrowLeft size={15} /> Back to Directory</Link>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-2xl flex-shrink-0">
            {initials(emp.first_name, emp.last_name)}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{emp.first_name} {emp.last_name}</h2>
                <p className="text-gray-500">{emp.job_title}</p>
                <p className="text-indigo-600 text-sm font-medium">{emp.department_name}</p>
              </div>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">{emp.status}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-500"><Mail size={14} className="flex-shrink-0" /><span className="truncate">{emp.email}</span></div>
              {emp.phone && <div className="flex items-center gap-2 text-sm text-gray-500"><Phone size={14} />{emp.phone}</div>}
              <div className="flex items-center gap-2 text-sm text-gray-500"><Calendar size={14} />Hired {formatDate(emp.hire_date)}</div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Employee ID', value: emp.employee_id },
            { label: 'Employment Type', value: emp.employment_type },
            { label: 'Manager', value: emp.manager_name || 'None (Top Level)' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className="text-sm font-medium text-gray-800">{value}</p>
            </div>
          ))}
        </div>

        {emp.skills?.length > 0 && (
          <div className="mt-4">
            <p className="text-xs text-gray-400 mb-2">Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {emp.skills.map(s => <span key={s} className="px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">{s}</span>)}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-700 mb-4">Leave Balance</h3>
          {[
            { label: 'Annual Leave', used: balance.annual_used, total: balance.annual_total, remaining: balance.annual_remaining },
            { label: 'Sick Leave', used: balance.sick_used, total: balance.sick_total, remaining: balance.sick_remaining },
          ].map(({ label, used, total, remaining }) => (
            <div key={label} className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">{label}</span>
                <span className="font-medium">{remaining}/{total} remaining</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${total ? (used / total) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>

        {emp.direct_reports?.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-700 mb-4">Direct Reports ({emp.direct_reports.length})</h3>
            <div className="space-y-2">
              {emp.direct_reports.map(r => (
                <Link key={r.id} to={`/employees/${r.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold">
                    {r.full_name?.[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{r.full_name}</p>
                    <p className="text-xs text-gray-400">{r.job_title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
