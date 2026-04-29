import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { useAuthStore } from '../store/authStore'
import type { Grade, Course, User, Group } from '../types'
import { ClipboardList, Plus, X, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const GRADE_COLOR = (v: number) => {
  if (v >= 5) return 'bg-green-100 text-green-700'
  if (v >= 4) return 'bg-blue-100 text-blue-700'
  if (v >= 3) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}

export default function GradebookPage() {
  const { user, isAdmin, isTeacher, isStudent } = useAuthStore()
  const canEdit = isAdmin() || isTeacher()

  const [grades, setGrades] = useState<Grade[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [students, setStudents] = useState<User[]>([])

  const [selectedCourse, setSelectedCourse] = useState<number | ''>('')
  const [selectedGroup, setSelectedGroup] = useState<number | ''>('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    student_id: '',
    course_id: '',
    value: '5',
    grade_type: 'work',
    comment: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  })

  const fetchGrades = () => {
    const params = new URLSearchParams()
    if (selectedCourse) params.set('course_id', String(selectedCourse))
    api.get(`/api/grades?${params}`).then((r) => setGrades(r.data))
  }

  useEffect(() => {
    api.get('/api/courses').then((r) => setCourses(r.data))
    if (canEdit) {
      api.get('/api/groups').then((r) => setGroups(r.data))
    }
  }, [canEdit])

  useEffect(() => { fetchGrades() }, [selectedCourse])

  useEffect(() => {
    if (selectedGroup) {
      api.get(`/api/users?role=student&group_id=${selectedGroup}`).then((r) => setStudents(r.data))
    }
  }, [selectedGroup])

  const handleCreate = async () => {
    if (!form.student_id || !form.course_id || !form.value) return toast.error('Заполните поля')
    await api.post('/api/grades', {
      student_id: Number(form.student_id),
      course_id: Number(form.course_id),
      value: Number(form.value),
      grade_type: form.grade_type,
      comment: form.comment || null,
      date: form.date,
    })
    toast.success('Оценка выставлена')
    setShowForm(false)
    fetchGrades()
  }

  const handleDelete = async (id: number) => {
    await api.delete(`/api/grades/${id}`)
    toast.success('Оценка удалена')
    fetchGrades()
  }

  const exportCSV = () => {
    const rows = [
      ['Студент', 'Email', 'Курс', 'Оценка', 'Тип', 'Дата', 'Комментарий'],
      ...grades.map((g) => [
        `${g.student?.last_name} ${g.student?.first_name}`,
        g.student?.email ?? '',
        courses.find((c) => c.id === g.course_id)?.title ?? '',
        g.value,
        g.grade_type,
        g.date,
        g.comment ?? '',
      ])
    ]
    const csv = rows.map((r) => r.join(';')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gradebook.csv'; a.click()
  }

  // Build pivot table for teacher/admin: students × courses
  const uniqueStudents = [...new Map(grades.map((g) => [g.student_id, g.student])).entries()]
    .map(([, s]) => s).filter(Boolean) as User[]

  const uniqueCourses = [...new Map(grades.map((g) => [g.course_id, courses.find((c) => c.id === g.course_id)])).entries()]
    .map(([, c]) => c).filter(Boolean) as Course[]

  const gradeVal = (studentId: number, courseId: number) => {
    const matching = grades.filter((g) => g.student_id === studentId && g.course_id === courseId)
    if (!matching.length) return null
    const avg = matching.reduce((a, b) => a + b.value, 0) / matching.length
    return Math.round(avg * 10) / 10
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Журнал оценок</h1>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCSV} className="btn-secondary">
            <Download size={15} /> Экспорт CSV
          </button>
          {canEdit && (
            <button onClick={() => setShowForm(true)} className="btn-primary">
              <Plus size={15} /> Выставить оценку
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <select className="input max-w-xs" value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value ? Number(e.target.value) : '')}>
          <option value="">Все курсы</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        {canEdit && (
          <select className="input max-w-xs" value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Все группы</option>
            {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        )}
      </div>

      {/* Add grade form */}
      {showForm && canEdit && (
        <div className="card p-5 border-2 border-blue-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Выставить оценку</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Группа</label>
              <select className="input" value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value ? Number(e.target.value) : '')}>
                <option value="">Выберите...</option>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Студент</label>
              <select className="input" value={form.student_id} onChange={(e) => setForm((f) => ({ ...f, student_id: e.target.value }))}>
                <option value="">Выберите...</option>
                {students.map((s) => <option key={s.id} value={s.id}>{s.last_name} {s.first_name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Курс</label>
              <select className="input" value={form.course_id} onChange={(e) => setForm((f) => ({ ...f, course_id: e.target.value }))}>
                <option value="">Выберите...</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Оценка</label>
              <select className="input" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}>
                <option value="5">5 — Отлично</option>
                <option value="4">4 — Хорошо</option>
                <option value="3">3 — Удовлетворительно</option>
                <option value="2">2 — Неудовлетворительно</option>
              </select>
            </div>
            <div>
              <label className="label">Тип</label>
              <select className="input" value={form.grade_type} onChange={(e) => setForm((f) => ({ ...f, grade_type: e.target.value }))}>
                <option value="work">Текущая работа</option>
                <option value="attendance">Посещаемость</option>
                <option value="exam">Экзамен/Зачёт</option>
              </select>
            </div>
            <div>
              <label className="label">Дата</label>
              <input type="date" className="input" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <label className="label">Комментарий</label>
              <input className="input" value={form.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} placeholder="Необязательно" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="btn-secondary">Отмена</button>
            <button onClick={handleCreate} className="btn-primary">Выставить</button>
          </div>
        </div>
      )}

      {/* Student view: simple list */}
      {isStudent() && (
        <div className="card overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 bg-slate-50">
            <h3 className="font-semibold text-slate-700 text-sm">Мои оценки</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {grades.length === 0 ? (
              <p className="px-5 py-8 text-center text-slate-400">Оценок пока нет</p>
            ) : (
              grades.map((g) => (
                <div key={g.id} className="px-5 py-3 flex items-center gap-3">
                  <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0 ${GRADE_COLOR(g.value)}`}>
                    {g.value}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">{courses.find((c) => c.id === g.course_id)?.title ?? `Курс #${g.course_id}`}</p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(g.date), 'd MMM yyyy', { locale: ru })}
                      {g.grade_type === 'exam' && <span className="ml-2 badge bg-orange-100 text-orange-700">Экзамен</span>}
                    </p>
                    {g.comment && <p className="text-xs text-slate-400 mt-0.5 italic">{g.comment}</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Teacher/Admin view: pivot table */}
      {canEdit && uniqueStudents.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-4 py-3 font-semibold text-slate-700 min-w-[160px]">Студент</th>
                <th className="text-left px-3 py-3 font-semibold text-slate-700 min-w-[80px]">Группа</th>
                {uniqueCourses.map((c) => (
                  <th key={c.id} className="text-center px-3 py-3 font-semibold text-slate-700 min-w-[100px] max-w-[140px]">
                    <span className="line-clamp-2">{c.title}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {uniqueStudents.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{s.last_name} {s.first_name}</p>
                    <p className="text-xs text-slate-400">{s.email}</p>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="badge bg-blue-50 text-blue-600">{s.group?.name ?? '—'}</span>
                  </td>
                  {uniqueCourses.map((c) => {
                    const val = gradeVal(s.id, c.id)
                    return (
                      <td key={c.id} className="px-3 py-3 text-center">
                        {val !== null ? (
                          <span className={`w-9 h-9 rounded-full inline-flex items-center justify-center font-bold text-sm ${GRADE_COLOR(val)}`}>
                            {val}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {canEdit && uniqueStudents.length === 0 && grades.length === 0 && (
        <div className="card p-12 text-center">
          <ClipboardList size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-400">Оценок ещё нет. Выберите группу для просмотра.</p>
        </div>
      )}
    </div>
  )
}
