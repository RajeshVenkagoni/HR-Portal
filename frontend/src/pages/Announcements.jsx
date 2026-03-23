import { useState, useEffect } from 'react'
import { Megaphone, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { formatDate } from '../utils/format'

const PRIORITY_BADGE = { Normal: 'bg-gray-100 text-gray-600', Important: 'bg-amber-100 text-amber-700', Urgent: 'bg-red-100 text-red-700' }

export default function Announcements() {
  const [items, setItems] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [employees, setEmployees] = useState([])
  const [form, setForm] = useState({ title: '', content: '', priority: 'Normal', author: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/announcements/').then(r => setItems(r.data.results || [])).finally(() => setLoading(false))
    api.get('/employees/').then(r => setEmployees(r.data.results || []))
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const res = await api.post('/announcements/', form)
      setItems(p => [res.data, ...p])
      toast.success('Announcement posted')
      setShowForm(false)
      setForm({ title: '', content: '', priority: 'Normal', author: '' })
    } catch { toast.error('Failed to post') }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Announcements</h2>
        <button onClick={() => setShowForm(p => !p)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
          <Plus size={15} /> Post Announcement
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                  {['Normal', 'Important', 'Urgent'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
                <select required value={form.author} onChange={e => setForm(p => ({ ...p, author: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                  <option value="">Select author...</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
              <textarea rows={3} required value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">Post</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="animate-pulse space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-white rounded-xl" />)}</div> : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Megaphone size={18} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{item.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_BADGE[item.priority]}`}>{item.priority}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{item.content}</p>
                    <p className="text-xs text-gray-400 mt-2">By {item.author_name} · {formatDate(item.published_at)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
