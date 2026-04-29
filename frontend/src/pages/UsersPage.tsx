import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { User, Group, UserRole } from '../types'
import { Search, Plus, X, Shield, GraduationCap, BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'

const ROLE_ICON: Record<UserRole, React.ReactNode> = {
  admin: <Shield size={14} className="text-red-500" />,
  teacher: <BookOpen size={14} className="text-blue-500" />,
  student: <GraduationCap size={14} className="text-green-500" />,
}

const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Администратор',
  teacher: 'Преподаватель',
  student: 'Студент',
}

const ROLE_BADGE: Record<UserRole, string> = {
  admin: 'bg-red-100 text-red-700',
  teacher: 'bg-blue-100 text-blue-700',
  student: 'bg-green-100 text-green-700',
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    email: '', first_name: '', last_name: '', middle_name: '',
    role: 'student' as UserRole, group_id: '', password: ''
  })

  const fetchUsers = () => api.get(`/api/users${roleFilter ? `?role=${roleFilter}` : ''}`).then((r) => setUsers(r.data))

  useEffect(() => {
    fetchUsers()
    api.get('/api/groups').then((r) => setGroups(r.data))
  }, [roleFilter])

  const filtered = users.filter((u) =>
    [u.email, u.first_name, u.last_name].some((s) => s.toLowerCase().includes(search.toLowerCase()))
  )

  const handleCreate = async () => {
    if (!form.email || !form.first_name || !form.last_name || !form.password) return toast.error('Заполните обязательные поля')
    await api.post('/api/users', { ...form, group_id: form.group_id ? Number(form.group_id) : null })
    toast.success('Пользователь создан')
    setShowForm(false)
    setForm({ email: '', first_name: '', last_name: '', middle_name: '', role: 'student', group_id: '', password: '' })
    fetchUsers()
  }

  const handleToggleActive = async (u: User) => {
    await api.patch(`/api/users/${u.id}`, { is_active: !u.is_active })
    toast.success(u.is_active ? 'Пользователь деактивирован' : 'Пользователь активирован')
    fetchUsers()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить пользователя?')) return
    await api.delete(`/api/users/${id}`)
    toast.success('Пользователь удалён')
    fetchUsers()
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Пользователи</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={15} /> Новый пользователь
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Поиск..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1">
          {(['', 'admin', 'teacher', 'student'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`btn text-xs py-1.5 px-3 ${roleFilter === r ? 'btn-primary' : 'btn-secondary'}`}
            >
              {r === '' ? 'Все' : ROLE_LABEL[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card p-5 border-2 border-blue-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Новый пользователь</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Фамилия *</label><input className="input" value={form.last_name} onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))} /></div>
            <div><label className="label">Имя *</label><input className="input" value={form.first_name} onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))} /></div>
            <div className="col-span-2"><label className="label">Отчество</label><input className="input" value={form.middle_name} onChange={(e) => setForm((f) => ({ ...f, middle_name: e.target.value }))} /></div>
            <div><label className="label">Email *</label><input type="email" className="input" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
            <div><label className="label">Пароль *</label><input type="password" className="input" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} /></div>
            <div>
              <label className="label">Роль</label>
              <select className="input" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as UserRole }))}>
                <option value="student">Студент</option>
                <option value="teacher">Преподаватель</option>
                <option value="admin">Администратор</option>
              </select>
            </div>
            {form.role === 'student' && (
              <div>
                <label className="label">Группа</label>
                <select className="input" value={form.group_id} onChange={(e) => setForm((f) => ({ ...f, group_id: e.target.value }))}>
                  <option value="">— не указана —</option>
                  {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="btn-secondary">Отмена</button>
            <button onClick={handleCreate} className="btn-primary">Создать</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left">
                <th className="px-4 py-3 font-semibold text-slate-700">Пользователь</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Email</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Роль</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Группа</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Статус</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.id} className={`hover:bg-slate-50 transition ${!u.is_active ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 flex-shrink-0">
                        {u.first_name[0]}{u.last_name[0]}
                      </div>
                      <span className="font-medium text-slate-800">{u.last_name} {u.first_name} {u.middle_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`badge gap-1 ${ROLE_BADGE[u.role]}`}>
                      {ROLE_ICON[u.role]} {ROLE_LABEL[u.role]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{u.group?.name ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {u.is_active ? 'Активен' : 'Заблокирован'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => handleToggleActive(u)} className="text-xs text-blue-600 hover:underline">
                        {u.is_active ? 'Отключить' : 'Включить'}
                      </button>
                      <button onClick={() => handleDelete(u.id)} className="text-slate-300 hover:text-red-500 transition p-1">
                        <X size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <p className="py-8 text-center text-slate-400">Пользователей не найдено</p>
        )}
      </div>

      <p className="text-xs text-slate-400">Всего: {filtered.length} из {users.length}</p>
    </div>
  )
}
