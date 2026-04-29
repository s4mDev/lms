import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuthStore } from '../store/authStore'
import type { Course, Lesson, Material } from '../types'
import { LESSON_TYPE_LABELS, LESSON_TYPE_COLORS } from '../types'
import { ArrowLeft, BookOpen, Plus, X, FileText, Link as LinkIcon } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import toast from 'react-hot-toast'

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { isAdmin, isTeacher } = useAuthStore()
  const canEdit = isAdmin() || isTeacher()

  const [course, setCourse] = useState<Course | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [tab, setTab] = useState<'lessons' | 'materials'>('lessons')
  const [showMatForm, setShowMatForm] = useState(false)
  const [matForm, setMatForm] = useState({ title: '', content: '', file_url: '', material_type: 'text' })

  useEffect(() => {
    api.get(`/api/courses/${id}`).then((r) => setCourse(r.data))
    api.get(`/api/lessons?course_id=${id}`).then((r) => setLessons(r.data))
    api.get(`/api/courses/${id}/materials`).catch(() => setMaterials([]))
  }, [id])

  const handleAddMaterial = async () => {
    if (!matForm.title) return toast.error('Введите название')
    await api.post('/api/materials', { ...matForm, course_id: Number(id) })
    toast.success('Материал добавлен')
    setShowMatForm(false)
    api.get(`/api/courses/${id}/materials`).then((r) => setMaterials(r.data)).catch(() => {})
  }

  if (!course) return <div className="p-8 text-center text-slate-400">Загрузка...</div>

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/courses" className="btn-ghost p-2"><ArrowLeft size={18} /></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{course.title}</h1>
          <p className="text-slate-500 text-sm">
            {course.teacher?.last_name} {course.teacher?.first_name} · {course.groups.map((g) => g.name).join(', ')}
          </p>
        </div>
      </div>

      {course.description && (
        <div className="card p-4 text-sm text-slate-600">{course.description}</div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        {(['lessons', 'materials'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition
              ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            {t === 'lessons' ? `Занятия (${lessons.length})` : `Материалы (${materials.length})`}
          </button>
        ))}
      </div>

      {/* Lessons tab */}
      {tab === 'lessons' && (
        <div className="space-y-2">
          {lessons.length === 0 ? (
            <div className="card p-10 text-center text-slate-400">Занятий нет</div>
          ) : (
            lessons.map((l) => {
              const c = LESSON_TYPE_COLORS[l.lesson_type]
              return (
                <div key={l.id} className="card px-4 py-3 flex items-start gap-3">
                  <span className={`badge mt-0.5 ${c.bg} ${c.text} flex-shrink-0`}>{LESSON_TYPE_LABELS[l.lesson_type]}</span>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 text-sm">{l.title}</p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(l.date), 'd MMMM', { locale: ru })} · {l.start_time}–{l.end_time}
                      {l.room && ` · ${l.room}`}
                    </p>
                    {l.notes && <p className="text-xs text-slate-400 mt-1">{l.notes}</p>}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Materials tab */}
      {tab === 'materials' && (
        <div className="space-y-3">
          {canEdit && (
            <button onClick={() => setShowMatForm(!showMatForm)} className="btn-primary">
              <Plus size={15} /> Добавить материал
            </button>
          )}
          {showMatForm && (
            <div className="card p-4 border-blue-200 border-2 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="label">Название</label>
                  <input className="input" value={matForm.title} onChange={(e) => setMatForm((f) => ({ ...f, title: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <label className="label">Тип</label>
                  <select className="input" value={matForm.material_type} onChange={(e) => setMatForm((f) => ({ ...f, material_type: e.target.value }))}>
                    <option value="text">Текст</option>
                    <option value="link">Ссылка</option>
                    <option value="file">Файл</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="label">{matForm.material_type === 'link' ? 'URL' : 'Содержимое'}</label>
                  {matForm.material_type === 'text' ? (
                    <textarea className="input resize-none" rows={3} value={matForm.content} onChange={(e) => setMatForm((f) => ({ ...f, content: e.target.value }))} />
                  ) : (
                    <input className="input" value={matForm.file_url} onChange={(e) => setMatForm((f) => ({ ...f, file_url: e.target.value }))} placeholder="https://..." />
                  )}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button onClick={() => setShowMatForm(false)} className="btn-secondary">Отмена</button>
                <button onClick={handleAddMaterial} className="btn-primary">Добавить</button>
              </div>
            </div>
          )}
          {materials.length === 0 ? (
            <div className="card p-10 text-center text-slate-400">Материалов нет</div>
          ) : (
            materials.map((m: Material) => (
              <div key={m.id} className="card px-4 py-3 flex items-center gap-3">
                {m.material_type === 'link' ? (
                  <LinkIcon size={18} className="text-blue-500 flex-shrink-0" />
                ) : (
                  <FileText size={18} className="text-slate-400 flex-shrink-0" />
                )}
                <div>
                  <p className="text-sm font-medium text-slate-800">{m.title}</p>
                  {m.content && <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{m.content}</p>}
                  {m.file_url && (
                    <a href={m.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">
                      {m.file_url}
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
