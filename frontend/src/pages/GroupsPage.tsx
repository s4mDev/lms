import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { useAuthStore } from '../store/authStore'
import type { Group, User } from '../types'
import { Users, Plus, X, ChevronDown, ChevronUp } from 'lucide-react'
import toast from 'react-hot-toast'

export default function GroupsPage() {
  const { isAdmin } = useAuthStore()
  const [groups, setGroups] = useState<Group[]>([])
  const [students, setStudents] = useState<Record<number, User[]>>({})
  const [expanded, setExpanded] = useState<Set<number>>(new Set())
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', year: '' })

  const fetchGroups = () => api.get('/api/groups').then((r) => setGroups(r.data))

  useEffect(() => { fetchGroups() }, [])

  const toggleExpand = async (groupId: number) => {
    const next = new Set(expanded)
    if (next.has(groupId)) {
      next.delete(groupId)
    } else {
      next.add(groupId)
      if (!students[groupId]) {
        const r = await api.get(`/api/users?role=student&group_id=${groupId}`)
        setStudents((prev) => ({ ...prev, [groupId]: r.data }))
      }
    }
    setExpanded(next)
  }

  const handleCreate = async () => {
    if (!form.name) return toast.error('Введите название')
    await api.post('/api/groups', { ...form, year: form.year ? Number(form.year) : null })
    toast.success('Группа создана')
    setShowForm(false)
    setForm({ name: '', description: '', year: '' })
    fetchGroups()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить группу?')) return
    await api.delete(`/api/groups/${id}`)
    toast.success('Группа удалена')
    fetchGroups()
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Группы</h1>
        {isAdmin() && (
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={15} /> Новая группа
          </button>
        )}
      </div>

      {showForm && (
        <div className="card p-5 border-2 border-blue-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Новая группа</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Название *</label>
              <input className="input" placeholder="ИКБ-11" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label className="label">Курс (год обучения)</label>
              <input type="number" className="input" placeholder="1" min="1" max="6" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <label className="label">Описание</label>
              <input className="input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="btn-secondary">Отмена</button>
            <button onClick={handleCreate} className="btn-primary">Создать</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.id} className="card overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Users size={18} className="text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-800">{g.name}</h3>
                  {g.year && <span className="badge bg-slate-100 text-slate-600">{g.year} курс</span>}
                </div>
                {g.description && <p className="text-xs text-slate-500">{g.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleExpand(g.id)}
                  className="btn-ghost p-2 text-slate-500"
                  title="Показать студентов"
                >
                  {expanded.has(g.id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {isAdmin() && (
                  <button onClick={() => handleDelete(g.id)} className="btn-ghost p-2 text-slate-300 hover:text-red-500">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            {expanded.has(g.id) && (
              <div className="border-t border-slate-100 bg-slate-50">
                {(students[g.id] ?? []).length === 0 ? (
                  <p className="px-5 py-4 text-sm text-slate-400">Студентов нет</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {(students[g.id] ?? []).map((s) => (
                      <div key={s.id} className="px-5 py-2.5 flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-blue-200 flex items-center justify-center text-xs font-semibold text-blue-700 flex-shrink-0">
                          {s.first_name[0]}{s.last_name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {s.last_name} {s.first_name} {s.middle_name}
                          </p>
                          <p className="text-xs text-slate-500">{s.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {groups.length === 0 && (
          <div className="card p-12 text-center">
            <Users size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-400">Групп нет</p>
          </div>
        )}
      </div>
    </div>
  )
}
