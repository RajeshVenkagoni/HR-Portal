import { useState, useEffect } from 'react'
import { Plus, CheckCircle, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { formatDate } from '../utils/format'

const LEAVE_TYPES = ['Annual', 'Sick', 'Personal', 'Maternity/Paternity', 'Unpaid']
const STATUS_BADGE = { Pending: 'bg-amber-100 text-amber-700', Approved: 'bg-green-100 text-green-700', Rejected: 'bg-red-100 text-red-700', Cancelled: 'bg-gray-100 text-gray-500' }

export default function LeaveManagement() {
  const [leaves, setLeaves] = useState([])
  const [employees, setEmployees] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ employee: '', leave_type: 'Annual', start_date: '', end_date: '', reason: '' })
  const [loading, setLoading] = useState(true)

  const fetchLeaves = () => {
    api.get('/leave-requests/?ordering=-created_at').then(r => setLeaves(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchLeaves()
    api.get('/employees/').then(r => setEmployees(r.data.results || []))
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    const start = new Date(form.start_date)
    const end = new Date(form.end_date)
    const days = Math.round((end - start) / 86400000) + 1
    try {
      await api.post('/leave-requests/', { ...form, days_count: days })
      toast.success('Leave request submitted')
      setShowForm(false)
      setForm({ employee: '', leave_type: 'Annual', start_date: '', end_date: '', reason: '' })
      fetchLeaves()
    } catch { toast.error('Failed to submit request') }
  }

  const handleApprove = async (id) => {
    await api.post(`/leave-requests/${id}/approve/`)
    toast.success('Leave approved')
    fetchLeaves()
  }

  const handleReject = async (id) => {
    await api.post(`/leave-requests/${id}/reject/`)
    toast.success('Leave rejected')
    fetchLeaves()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Leave Management</h2>
        <button onClick={() => setShowForm(p => !p)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
          <Plus size={15} /> New Request
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Submit Leave Request</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
              <select value={form.employee} onChange={e => setForm(p => ({ ...p, employee: e.target.value }))} required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                <option value="">Select employee...</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
              <select value={form.leave_type} onChange={e => setForm(p => ({ ...p, leave_type: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" required value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" required value={form.end_date} onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
              <textarea rows={2} required value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none" />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">Submit Request</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="animate-pulse h-64 bg-white rounded-xl" /> : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Employee', 'Type', 'Period', 'Days', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leaves.map(l => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{l.employee_name}</td>
                  <td className="px-4 py-3 text-gray-600">{l.leave_type}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(l.start_date)} → {formatDate(l.end_date)}</td>
                  <td className="px-4 py-3">{l.days_count}d</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[l.status]}`}>{l.status}</span></td>
                  <td className="px-4 py-3">
                    {l.status === 'Pending' && (
                      <div className="flex gap-1">
                        <button onClick={() => handleApprove(l.id)} className="p-1.5 hover:bg-green-50 rounded text-green-600"><CheckCircle size={14} /></button>
                        <button onClick={() => handleReject(l.id)} className="p-1.5 hover:bg-red-50 rounded text-red-500"><XCircle size={14} /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
