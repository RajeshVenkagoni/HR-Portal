import { useState, useEffect } from 'react'
import { CheckCircle, Circle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { formatDate } from '../utils/format'

const STATUS_ICON = { Pending: <Circle size={16} className="text-gray-400" />, 'In Progress': <Clock size={16} className="text-amber-500" />, Completed: <CheckCircle size={16} className="text-green-500" /> }
const CATEGORY_COLOR = { 'IT Setup': 'bg-blue-100 text-blue-700', 'HR Paperwork': 'bg-indigo-100 text-indigo-700', Training: 'bg-emerald-100 text-emerald-700', Access: 'bg-purple-100 text-purple-700', Equipment: 'bg-amber-100 text-amber-700' }

export default function Onboarding() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { api.get('/onboarding/').then(r => setTasks(r.data.results || [])).finally(() => setLoading(false)) }, [])

  const updateStatus = async (id, status) => {
    await api.patch(`/onboarding/${id}/`, { status })
    setTasks(p => p.map(t => t.id === id ? { ...t, status } : t))
    toast.success(`Task marked as ${status}`)
  }

  const grouped = tasks.reduce((acc, t) => { (acc[t.category] = acc[t.category] || []).push(t); return acc }, {})
  const completed = tasks.filter(t => t.status === 'Completed').length

  if (loading) return <div className="animate-pulse h-64 bg-white rounded-xl" />

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Onboarding Tasks</h2>
        <p className="text-sm text-gray-500">{completed}/{tasks.length} tasks completed</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${tasks.length ? (completed / tasks.length) * 100 : 0}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-1">{tasks.length ? Math.round((completed / tasks.length) * 100) : 0}% complete</p>
      </div>

      <div className="space-y-4">
        {Object.entries(grouped).map(([category, categoryTasks]) => (
          <div key={category} className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLOR[category] || 'bg-gray-100 text-gray-600'}`}>{category}</span>
              <span className="text-xs text-gray-400">{categoryTasks.filter(t => t.status === 'Completed').length}/{categoryTasks.length} done</span>
            </div>
            <div className="divide-y divide-gray-50">
              {categoryTasks.map(task => (
                <div key={task.id} className="px-5 py-3 flex items-start gap-3">
                  <button onClick={() => updateStatus(task.id, task.status === 'Completed' ? 'Pending' : 'Completed')} className="mt-0.5 flex-shrink-0">
                    {STATUS_ICON[task.status]}
                  </button>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${task.status === 'Completed' ? 'line-through text-gray-400' : 'text-gray-800'}`}>{task.title}</p>
                    {task.description && <p className="text-xs text-gray-400 mt-0.5">{task.description}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">Due: {formatDate(task.due_date)}</p>
                  </div>
                  <select value={task.status} onChange={e => updateStatus(task.id, e.target.value)}
                    className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-300">
                    {['Pending', 'In Progress', 'Completed'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
