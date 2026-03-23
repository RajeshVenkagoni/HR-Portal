import { useState, useEffect } from 'react'
import { Users, UserPlus, Coffee, Clock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import api from '../api/axios'

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#06b6d4', '#84cc16']

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [pendingLeaves, setPendingLeaves] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/'),
      api.get('/announcements/?ordering=-published_at'),
      api.get('/leave-requests/?status=Pending'),
    ]).then(([d, ann, leaves]) => {
      setData(d.data)
      setAnnouncements(ann.data.results || [])
      setPendingLeaves(leaves.data.results || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="animate-pulse space-y-4">{[...Array(2)].map((_, i) => <div key={i} className="h-40 bg-white rounded-xl" />)}</div>

  const deptData = (data?.department_distribution || []).map(d => ({ name: d.department__name || 'Unknown', value: d.count }))
  const typeData = (data?.employment_type_distribution || []).map(d => ({ name: d.employment_type, value: d.count }))
  const PRIORITY_BADGE = { Normal: 'bg-gray-100 text-gray-600', Important: 'bg-amber-100 text-amber-700', Urgent: 'bg-red-100 text-red-700' }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">Dashboard</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Employees', value: data?.total_employees, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'New This Month', value: data?.new_this_month, icon: UserPlus, color: 'text-green-600 bg-green-50' },
          { label: 'On Leave Today', value: data?.on_leave_today, icon: Coffee, color: 'text-amber-600 bg-amber-50' },
          { label: 'Pending Leaves', value: data?.pending_leaves, icon: Clock, color: 'text-red-500 bg-red-50' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">{label}</span>
              <span className={`p-1.5 rounded-lg ${color}`}><Icon size={15} /></span>
            </div>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Headcount by Department</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptData} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Employment Type</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-100"><h3 className="font-semibold text-gray-700">Recent Announcements</h3></div>
          <div className="divide-y divide-gray-50">
            {announcements.slice(0, 5).map(a => (
              <div key={a.id} className="px-6 py-3 flex items-start gap-3">
                <span className={`mt-0.5 px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${PRIORITY_BADGE[a.priority]}`}>{a.priority}</span>
                <div><p className="text-sm font-medium text-gray-800">{a.title}</p><p className="text-xs text-gray-400">{a.author_name}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-100"><h3 className="font-semibold text-gray-700">Pending Leave Requests</h3></div>
          <div className="divide-y divide-gray-50">
            {pendingLeaves.length === 0 ? <p className="text-center text-gray-400 py-6 text-sm">No pending requests</p> :
              pendingLeaves.slice(0, 5).map(l => (
                <div key={l.id} className="px-6 py-3 flex items-center justify-between">
                  <div><p className="text-sm font-medium text-gray-800">{l.employee_name}</p>
                    <p className="text-xs text-gray-400">{l.leave_type} · {l.days_count} day(s)</p></div>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">Pending</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
