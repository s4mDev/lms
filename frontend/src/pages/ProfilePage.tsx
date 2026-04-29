import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { api } from '../api/client'
import { User, Shield, BookOpen, GraduationCap, Save } from 'lucide-react'
import toast from 'react-hot-toast'

const ROLE_LABEL: Record<string, string> = {
  admin: 'Администратор',
  teacher: 'Преподаватель',
  student: 'Студент',
}

const ROLE_ICON: Record<string, React.ReactNode> = {
  admin: <Shield size={18} className="text-red-500" />,
  teacher: <BookOpen size={18} className="text-blue-500" />,
  student: <GraduationCap size={18} className="text-green-500" />,
}

export default function ProfilePage() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({
    first_name: user?.first_name ?? '',
    last_name: user?.last_name ?? '',
    middle_name: user?.middle_name ?? '',
    password: '',
    password_confirm: '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (form.password && form.password !== form.password_confirm) {
      return toast.error('Пароли не совпадают')
    }
    setSaving(true)
    try {
      const payload: Record<string, string> = {
        first_name: form.first_name,
        last_name: form.last_name,
        middle_name: form.middle_name,
      }
      if (form.password) payload.password = form.password
      await api.patch(`/api/users/${user?.id}`, payload)
      toast.success('Профиль обновлён')
      setForm((f) => ({ ...f, password: '', password_confirm: '' }))
    } catch {
      toast.error('Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Профиль</h1>

      {/* Info card */}
      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
            {user.first_name[0]}{user.last_name[0]}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {user.last_name} {user.first_name} {user.middle_name}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              {ROLE_ICON[user.role]}
              <span className="text-sm text-slate-600">{ROLE_LABEL[user.role]}</span>
              {user.group && (
                <span className="badge bg-blue-100 text-blue-700 ml-1">Группа {user.group.name}</span>
              )}
            </div>
            <p className="text-sm text-slate-500 mt-1">{user.email}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Фамилия</label>
              <input className="input" value={form.last_name} onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))} />
            </div>
            <div>
              <label className="label">Имя</label>
              <input className="input" value={form.first_name} onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <label className="label">Отчество</label>
              <input className="input" value={form.middle_name} onChange={(e) => setForm((f) => ({ ...f, middle_name: e.target.value }))} />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <h3 className="font-medium text-slate-700 mb-3 text-sm">Сменить пароль</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Новый пароль</label>
                <input type="password" className="input" placeholder="Оставьте пустым для сохранения" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
              </div>
              <div>
                <label className="label">Подтверждение</label>
                <input type="password" className="input" placeholder="Повторите пароль" value={form.password_confirm} onChange={(e) => setForm((f) => ({ ...f, password_confirm: e.target.value }))} />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              <Save size={15} />
              {saving ? 'Сохраняем...' : 'Сохранить изменения'}
            </button>
          </div>
        </div>
      </div>

      {/* Role info */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-700 mb-3">Информация об аккаунте</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-1.5 border-b border-slate-50">
            <span className="text-slate-500">ID пользователя</span>
            <span className="font-mono text-slate-700">#{user.id}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-slate-50">
            <span className="text-slate-500">Email</span>
            <span className="text-slate-700">{user.email}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-slate-50">
            <span className="text-slate-500">Роль</span>
            <span className="text-slate-700">{ROLE_LABEL[user.role]}</span>
          </div>
          {user.group && (
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Учебная группа</span>
              <span className="text-slate-700">{user.group.name}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
