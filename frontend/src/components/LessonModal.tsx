import { useState, useEffect } from 'react'
import { api } from '../api/client'
import type { Lesson, Group, LessonType, Course } from '../types'
import { LESSON_TYPE_LABELS, LESSON_TYPE_COLORS } from '../types'
import { X, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface Props {
  lesson: Lesson | null
  groups: Group[]
  canEdit: boolean
  defaultDate?: Date | null
  onClose: () => void
  onSaved: () => void
  onDeleted: () => void
}

const ALL_TYPES: LessonType[] = ['lecture', 'practice', 'lab', 'credit', 'exam', 'retake', 'commission']

export default function LessonModal({ lesson, groups, canEdit, defaultDate, onClose, onSaved, onDeleted }: Props) {
  const isNew = !lesson
  const [courses, setCourses] = useState<Course[]>([])
  const [form, setForm] = useState({
    title: lesson?.title ?? '',
    lesson_type: (lesson?.lesson_type ?? 'lecture') as LessonType,
    course_id: lesson?.course_id ?? '',
    date: lesson?.date ?? (defaultDate ? format(defaultDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')),
    start_time: lesson?.start_time ?? '09:00',
    end_time: lesson?.end_time ?? '10:30',
    room: lesson?.room ?? '',
    notes: lesson?.notes ?? '',
    group_ids: lesson?.groups.map((g) => g.id) ?? [],
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/api/courses').then((r) => setCourses(r.data))
  }, [])

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }))

  const toggleGroup = (id: number) => {
    setForm((f) => ({
      ...f,
      group_ids: f.group_ids.includes(id) ? f.group_ids.filter((x) => x !== id) : [...f.group_ids, id],
    }))
  }

  const handleSave = async () => {
    if (!form.title || !form.date || !form.start_time || !form.end_time) {
      toast.error('Заполните обязательные поля')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form, course_id: form.course_id || null }
      if (isNew) {
        await api.post('/api/lessons', payload)
        toast.success('Занятие создано')
      } else {
        await api.patch(`/api/lessons/${lesson!.id}`, payload)
        toast.success('Занятие обновлено')
      }
      onSaved()
    } catch {
      toast.error('Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Удалить это занятие?')) return
    await api.delete(`/api/lessons/${lesson!.id}`)
    toast.success('Удалено')
    onDeleted()
  }

  const c = LESSON_TYPE_COLORS[form.lesson_type]

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b ${c.bg} ${c.border} rounded-t-2xl`}>
          <div>
            <span className={`badge ${c.bg} ${c.text} font-semibold`}>
              {LESSON_TYPE_LABELS[form.lesson_type]}
            </span>
            <h3 className={`font-bold mt-1 ${c.text}`}>
              {isNew ? 'Новое занятие' : form.title}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-black/10 transition">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* View mode (non-edit) */}
          {!canEdit && lesson && (
            <div className="space-y-3 text-sm">
              <div><span className="text-slate-500">Дата:</span> <span className="font-medium">
                {format(new Date(lesson.date), 'd MMMM yyyy', { locale: ru })}
              </span></div>
              <div><span className="text-slate-500">Время:</span> <span className="font-medium">{lesson.start_time} – {lesson.end_time}</span></div>
              {lesson.room && <div><span className="text-slate-500">Аудитория:</span> <span className="font-medium">{lesson.room}</span></div>}
              {lesson.teacher && <div><span className="text-slate-500">Преподаватель:</span> <span className="font-medium">{lesson.teacher.last_name} {lesson.teacher.first_name} {lesson.teacher.middle_name}</span></div>}
              {lesson.course && <div><span className="text-slate-500">Дисциплина:</span> <span className="font-medium">{lesson.course.title}</span></div>}
              <div className="flex gap-1 flex-wrap"><span className="text-slate-500">Группы:</span> {lesson.groups.map((g) => <span key={g.id} className="badge bg-slate-100 text-slate-700">{g.name}</span>)}</div>
              {lesson.notes && <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm">{lesson.notes}</div>}
            </div>
          )}

          {/* Edit mode */}
          {canEdit && (
            <>
              <div>
                <label className="label">Название *</label>
                <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Тема занятия" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Тип *</label>
                  <select className="input" value={form.lesson_type} onChange={(e) => set('lesson_type', e.target.value)}>
                    {ALL_TYPES.map((t) => <option key={t} value={t}>{LESSON_TYPE_LABELS[t]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Дисциплина</label>
                  <select className="input" value={form.course_id} onChange={(e) => set('course_id', e.target.value)}>
                    <option value="">— не указана —</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">Дата *</label>
                  <input type="date" className="input" value={form.date} onChange={(e) => set('date', e.target.value)} />
                </div>
                <div>
                  <label className="label">Начало</label>
                  <input type="time" className="input" value={form.start_time} onChange={(e) => set('start_time', e.target.value)} />
                </div>
                <div>
                  <label className="label">Конец</label>
                  <input type="time" className="input" value={form.end_time} onChange={(e) => set('end_time', e.target.value)} />
                </div>
              </div>

              <div>
                <label className="label">Аудитория</label>
                <input className="input" value={form.room} onChange={(e) => set('room', e.target.value)} placeholder="А-101" />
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
                          ${form.group_ids.includes(g.id) ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-white text-slate-500 border-slate-200 hover:border-blue-200'}`}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="label">Примечания</label>
                <textarea className="input resize-none" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Дополнительная информация..." />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {canEdit && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
            <div>
              {!isNew && (
                <button onClick={handleDelete} className="btn-danger">
                  <Trash2 size={15} /> Удалить
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={onClose} className="btn-secondary">Отмена</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'Сохраняем...' : isNew ? 'Создать' : 'Сохранить'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
