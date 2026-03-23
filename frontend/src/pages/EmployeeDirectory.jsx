import { useState, useEffect } from 'react'
import { Search, Download, List, Grid, Filter } from 'lucide-react'
import api from '../api/axios'
import EmployeeCard from '../components/EmployeeCard'
import { formatDate } from '../utils/format'
import { Link } from 'react-router-dom'

export default function EmployeeDirectory() {
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [view, setView] = useState('grid')
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/departments/').then(r => setDepartments(r.data.results || r.data))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (deptFilter) params.set('department', deptFilter)
    api.get(`/employees/?${params}`).then(r => setEmployees(r.data.results || [])).finally(() => setLoading(false))
  }, [search, deptFilter])

  const exportCSV = async () => {
    const res = await api.get('/employees/export_csv/', { responseType: 'blob' })
    const url = URL.createObjectURL(res.data)
    const a = document.createElement('a'); a.href = url; a.download = 'employees.csv'; a.click()
  }

  const STATUS_BADGE = { Active: 'bg-green-100 text-green-700', 'On Leave': 'bg-amber-100 text-amber-700', Terminated: 'bg-red-100 text-red-700' }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Employee Directory</h2>
          <p className="text-sm text-gray-500">{employees.length} employees</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 text-gray-600 rounded-lg text-sm hover:bg-gray-100"><Download size={14} /> Export</button>
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            <button onClick={() => setView('grid')} className={`p-2 ${view === 'grid' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}><Grid size={16} /></button>
            <button onClick={() => setView('list')} className={`p-2 ${view === 'list' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}><List size={16} /></button>
          </div>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input placeholder="Search name, title, skills..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
        </div>
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      {loading ? <div className="animate-pulse grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-white rounded-xl" />)}</div> : (
        view === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees.map(emp => <EmployeeCard key={emp.id} employee={emp} />)}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>{['Employee', 'Job Title', 'Department', 'Type', 'Status', 'Hire Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link to={`/employees/${emp.id}`} className="font-medium text-indigo-600 hover:underline">
                        {emp.first_name} {emp.last_name}
                      </Link>
                      <p className="text-xs text-gray-400">{emp.employee_id}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{emp.job_title}</td>
                    <td className="px-4 py-3 text-gray-600">{emp.department_name}</td>
                    <td className="px-4 py-3 text-gray-500">{emp.employment_type}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[emp.status] || ''}`}>{emp.status}</span></td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(emp.hire_date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  )
}
