import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuthStore } from '../store/authStore'
import type { Course, Group } from '../types'
import { BookOpen, Plus, X, Search } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CoursesPage() {
  const { isAdmin, isTeacher } = useAuthStore()
  const canEdit = isAdmin() || isTeacher()
  const [courses, setCourses] = useState<Course[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', group_ids: [] as number[] })

  const fetchCourses = () => api.get('/api/courses').then((r) => setCourses(r.data))

  useEffect(() => {
    fetchCourses()
    if (canEdit) api.get('/api/groups').then((r) => setGroups(r.data))
  }, [canEdit])

  const filtered = courses.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()))

  const handleCreate = async () => {
    if (!form.title) return toast.error('Введите название')
    await api.post('/api/courses', form)
    toast.success('Курс создан')
    setShowForm(false)
    setForm({ title: '', description: '', group_ids: [] })
    fetchCourses()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить курс?')) return
    await api.delete(`/api/courses/${id}`)
    toast.success('Курс удалён')
    fetchCourses()
  }

  const toggleGroup = (id: number) =>
    setForm((f) => ({
      ...f,
      group_ids: f.group_ids.includes(id) ? f.group_ids.filter((x) => x !== id) : [...f.group_ids, id],
    }))

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Курсы</h1>
        {canEdit && (
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={15} /> Новый курс
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input pl-9"
          placeholder="Поиск по названию..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card p-5 border-blue-200 border-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Новый курс</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div>
            <label className="label">Название *</label>
            <input className="input" placeholder="Название курса" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label className="label">Описание</label>
            <textarea className="input resize-none" rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          {groups.length > 0 && (
            <div>
              <label className="label">Группы</label>
              <div className="flex flex-wrap gap-2">
                {groups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGroup(g.id)}
                    className={`badge cursor-pointer border transition
                      ${form.group_ids.includes(g.id) ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-white text-slate-500 border-slate-200'}`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="btn-secondary">Отмена</button>
            <button onClick={handleCreate} className="btn-primary">Создать</button>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div key={c.id} className="card p-5 hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between gap-2">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                <BookOpen size={18} className="text-blue-600" />
              </div>
              {canEdit && (
                <button onClick={() => handleDelete(c.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition">
                  <X size={16} />
                </button>
              )}
            </div>
            <Link to={`/courses/${c.id}`} className="block mt-3">
              <h3 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-2">
                {c.title}
              </h3>
            </Link>
            {c.description && (
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{c.description}</p>
            )}
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="text-xs text-slate-500">
                {c.teacher?.last_name} {c.teacher?.first_name?.[0]}.
              </div>
              <div className="flex gap-1 flex-wrap">
                {c.groups.map((g) => (
                  <span key={g.id} className="badge bg-blue-50 text-blue-600">{g.name}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full card p-12 text-center">
            <BookOpen size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-400">Курсов нет</p>
          </div>
        )}
      </div>
    </div>
  )
}
