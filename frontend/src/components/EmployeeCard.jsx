import { Link } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import { initials } from '../utils/format'

const STATUS_COLOR = { Active: 'bg-green-100 text-green-700', 'On Leave': 'bg-amber-100 text-amber-700', Terminated: 'bg-red-100 text-red-700' }

export default function EmployeeCard({ employee }) {
  return (
    <Link to={`/employees/${employee.id}`}
      className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-indigo-200 transition-all">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg flex-shrink-0">
          {initials(employee.first_name, employee.last_name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900 truncate">{employee.first_name} {employee.last_name}</h3>
            <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLOR[employee.status] || 'bg-gray-100 text-gray-600'}`}>
              {employee.status}
            </span>
          </div>
          <p className="text-sm text-gray-500 truncate">{employee.job_title}</p>
          <p className="text-xs text-indigo-600 mt-0.5">{employee.department_name}</p>
          <div className="mt-2 space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs text-gray-400"><Mail size={11} /><span className="truncate">{employee.email}</span></div>
            {employee.phone && <div className="flex items-center gap-1.5 text-xs text-gray-400"><Phone size={11} />{employee.phone}</div>}
          </div>
          {employee.skills?.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {employee.skills.slice(0, 3).map(s => <span key={s} className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{s}</span>)}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
