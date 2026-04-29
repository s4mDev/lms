import { useEffect, useState, useMemo } from 'react'
import { api } from '../api/client'
import { useAuthStore } from '../store/authStore'
import type { Lesson, Group, LessonType } from '../types'
import { LESSON_TYPE_LABELS, LESSON_TYPE_COLORS, LESSON_TYPE_DOT } from '../types'
import {
  format, startOfWeek, endOfWeek, addWeeks, subWeeks, eachDayOfInterval,
  isSameDay, parseISO, startOfMonth, endOfMonth, addMonths, subMonths,
  eachWeekOfInterval, getDay, isToday
} from 'date-fns'
import { ru } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus, X, Filter, Calendar, List } from 'lucide-react'
import toast from 'react-hot-toast'
import LessonModal from '../components/LessonModal'

type ViewMode = 'week' | 'month' | 'list'

const ALL_TYPES: LessonType[] = ['lecture', 'practice', 'lab', 'credit', 'exam', 'retake', 'commission']

export default function SchedulePage() {
  const { isAdmin, isTeacher, user } = useAuthStore()
  const canEdit = isAdmin() || isTeacher()

  const [lessons, setLessons] = useState<Lesson[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [viewMode, setViewMode] = useState<ViewMode>('week')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedTypes, setSelectedTypes] = useState<Set<LessonType>>(new Set(ALL_TYPES))
  const [selectedGroupId, setSelectedGroupId] = useState<number | ''>('')
  const [showFilters, setShowFilters] = useState(false)
  const [modalLesson, setModalLesson] = useState<Lesson | null | 'new'>(null)
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  const fetchLessons = () => {
    let from: Date, to: Date
    if (viewMode === 'month') {
      from = startOfMonth(currentDate)
      to = endOfMonth(currentDate)
    } else {
      from = startOfWeek(currentDate, { weekStartsOn: 1 })
      to = endOfWeek(currentDate, { weekStartsOn: 1 })
      // fetch a bit more for list
      if (viewMode === 'list') to = endOfWeek(addWeeks(currentDate, 3), { weekStartsOn: 1 })
    }
    const params = new URLSearchParams({
      date_from: format(from, 'yyyy-MM-dd'),
      date_to: format(to, 'yyyy-MM-dd'),
    })
    if (selectedGroupId) params.set('group_id', String(selectedGroupId))
    api.get(`/api/lessons?${params}`).then((r) => setLessons(r.data))
  }

  useEffect(() => {
    if (canEdit) api.get('/api/groups').then((r) => setGroups(r.data))
  }, [canEdit])

  useEffect(() => { fetchLessons() }, [currentDate, viewMode, selectedGroupId])

  const filtered = useMemo(
    () => lessons.filter((l) => selectedTypes.has(l.lesson_type)),
    [lessons, selectedTypes]
  )

  const toggleType = (t: LessonType) => {
    setSelectedTypes((prev) => {
      const next = new Set(prev)
      next.has(t) ? next.delete(t) : next.add(t)
      return next
    })
  }

  const prev = () => {
    if (viewMode === 'month') setCurrentDate(subMonths(currentDate, 1))
    else setCurrentDate(subWeeks(currentDate, 1))
  }
  const next = () => {
    if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1))
    else setCurrentDate(addWeeks(currentDate, 1))
  }

  const weekDays = eachDayOfInterval({
    start: startOfWeek(currentDate, { weekStartsOn: 1 }),
    end: endOfWeek(currentDate, { weekStartsOn: 1 }),
  })

  const lessonsForDay = (d: Date) =>
    filtered.filter((l) => isSameDay(parseISO(l.date), d)).sort((a, b) => a.start_time.localeCompare(b.start_time))

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить занятие?')) return
    await api.delete(`/api/lessons/${id}`)
    toast.success('Занятие удалено')
    fetchLessons()
  }

  const headerTitle =
    viewMode === 'month'
      ? format(currentDate, 'LLLL yyyy', { locale: ru })
      : `${format(weekDays[0], 'd MMM', { locale: ru })} – ${format(weekDays[6], 'd MMM yyyy', { locale: ru })}`

  return (
    <div className="space-y-4 max-w-6xl mx-auto">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Расписание</h1>
        <div className="flex items-center gap-2 flex-wrap">
          {/* View mode switcher */}
          <div className="flex rounded-lg border border-slate-200 bg-white overflow-hidden text-sm">
            {(['week', 'month', 'list'] as ViewMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-3 py-1.5 font-medium transition-colors ${viewMode === m ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                {m === 'week' ? 'Неделя' : m === 'month' ? 'Месяц' : 'Список'}
              </button>
            ))}
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary gap-2">
            <Filter size={15} />
            Фильтры
            {selectedTypes.size < ALL_TYPES.length && (
              <span className="badge bg-blue-100 text-blue-700">{selectedTypes.size}</span>
            )}
          </button>
          {canEdit && (
            <button onClick={() => setModalLesson('new')} className="btn-primary">
              <Plus size={15} /> Добавить
            </button>
          )}
        </div>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Фильтры</span>
            <button onClick={() => setShowFilters(false)} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          </div>

          {/* Type filter */}
          <div>
            <p className="text-xs text-slate-500 mb-2 font-medium">Тип занятия</p>
            <div className="flex flex-wrap gap-2">
              {ALL_TYPES.map((t) => {
                const c = LESSON_TYPE_COLORS[t]
                const active = selectedTypes.has(t)
                return (
                  <button
                    key={t}
                    onClick={() => toggleType(t)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all
                      ${active ? `${c.bg} ${c.text} ${c.border}` : 'bg-white text-slate-400 border-slate-200'}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${active ? LESSON_TYPE_DOT[t] : 'bg-slate-300'}`} />
                    {LESSON_TYPE_LABELS[t]}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Group filter (admin/teacher) */}
          {canEdit && groups.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 mb-2 font-medium">Группа</p>
              <select
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value ? Number(e.target.value) : '')}
                className="input max-w-xs text-sm"
              >
                <option value="">Все группы</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>
          )}

          <button onClick={() => { setSelectedTypes(new Set(ALL_TYPES)); setSelectedGroupId('') }} className="btn-ghost text-xs">
            Сбросить всё
          </button>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {ALL_TYPES.map((t) => (
          <div key={t} className="flex items-center gap-1 text-xs text-slate-500">
            <span className={`w-2.5 h-2.5 rounded-full ${LESSON_TYPE_DOT[t]}`} />
            {LESSON_TYPE_LABELS[t]}
          </div>
        ))}
      </div>

      {/* Nav */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={prev} className="btn-secondary p-2"><ChevronLeft size={16} /></button>
          <button onClick={() => setCurrentDate(new Date())} className="btn-secondary text-sm px-3 py-1.5">Сегодня</button>
          <button onClick={next} className="btn-secondary p-2"><ChevronRight size={16} /></button>
        </div>
        <h2 className="font-semibold text-slate-700 capitalize">{headerTitle}</h2>
      </div>

      {/* ── WEEK VIEW ─────────────────────────────────────────────────── */}
      {viewMode === 'week' && (
        <div className="card overflow-hidden">
          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-slate-200">
            {weekDays.map((d) => (
              <div
                key={d.toISOString()}
                className={`px-2 py-3 text-center border-r last:border-r-0 border-slate-100
                  ${isToday(d) ? 'bg-blue-50' : ''}`}
              >
                <div className="text-xs text-slate-500 font-medium uppercase">
                  {format(d, 'EEE', { locale: ru })}
                </div>
                <div className={`text-lg font-semibold mt-0.5
                  ${isToday(d) ? 'text-blue-600' : 'text-slate-700'}`}>
                  {format(d, 'd')}
                </div>
              </div>
            ))}
          </div>

          {/* Events */}
          <div className="grid grid-cols-7 min-h-[400px]">
            {weekDays.map((d) => {
              const dayLessons = lessonsForDay(d)
              return (
                <div
                  key={d.toISOString()}
                  className={`p-1.5 border-r last:border-r-0 border-slate-100 min-h-[120px] space-y-1
                    ${isToday(d) ? 'bg-blue-50/40' : ''}`}
                >
                  {dayLessons.map((l) => {
                    const c = LESSON_TYPE_COLORS[l.lesson_type]
                    return (
                      <div
                        key={l.id}
                        onClick={() => setModalLesson(l)}
                        className={`rounded-md p-1.5 cursor-pointer border ${c.bg} ${c.border} hover:opacity-80 transition`}
                      >
                        <div className={`text-xs font-semibold ${c.text} leading-tight`}>
                          {l.start_time}
                        </div>
                        <div className={`text-xs ${c.text} leading-tight mt-0.5 line-clamp-2`}>
                          {l.title}
                        </div>
                        {l.room && (
                          <div className={`text-xs ${c.text} opacity-70 mt-0.5`}>{l.room}</div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── MONTH VIEW ────────────────────────────────────────────────── */}
      {viewMode === 'month' && (
        <div className="card overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-200">
            {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
              <div key={d} className="py-2 text-center text-xs font-semibold text-slate-500 border-r last:border-r-0 border-slate-100">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {(() => {
              const monthStart = startOfMonth(currentDate)
              const monthEnd = endOfMonth(currentDate)
              const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
              const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
              const days = eachDayOfInterval({ start: calStart, end: calEnd })
              return days.map((d) => {
                const dayLessons = lessonsForDay(d)
                const inMonth = d.getMonth() === currentDate.getMonth()
                return (
                  <div
                    key={d.toISOString()}
                    className={`min-h-[80px] p-1 border-r border-b last:border-r-0 border-slate-100
                      ${!inMonth ? 'bg-slate-50/50' : ''}
                      ${isToday(d) ? 'bg-blue-50' : ''}`}
                  >
                    <div className={`text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full
                      ${isToday(d) ? 'bg-blue-600 text-white' : inMonth ? 'text-slate-700' : 'text-slate-300'}`}>
                      {format(d, 'd')}
                    </div>
                    <div className="space-y-0.5">
                      {dayLessons.slice(0, 3).map((l) => (
                        <div
                          key={l.id}
                          onClick={() => setModalLesson(l)}
                          className={`flex items-center gap-1 cursor-pointer rounded px-1 py-0.5 text-xs hover:opacity-80
                            ${LESSON_TYPE_COLORS[l.lesson_type].bg} ${LESSON_TYPE_COLORS[l.lesson_type].text}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${LESSON_TYPE_DOT[l.lesson_type]}`} />
                          <span className="truncate">{l.start_time} {l.title}</span>
                        </div>
                      ))}
                      {dayLessons.length > 3 && (
                        <div className="text-xs text-slate-400 px-1">+{dayLessons.length - 3} ещё</div>
                      )}
                    </div>
                  </div>
                )
              })
            })()}
          </div>
        </div>
      )}

      {/* ── LIST VIEW ─────────────────────────────────────────────────── */}
      {viewMode === 'list' && (
        <div className="space-y-3">
          {weekDays.map((d) => {
            const dayLessons = lessonsForDay(d)
            if (dayLessons.length === 0) return null
            return (
              <div key={d.toISOString()} className="card overflow-hidden">
                <div className={`px-4 py-2 border-b border-slate-100 ${isToday(d) ? 'bg-blue-50' : 'bg-slate-50'}`}>
                  <span className="font-semibold text-sm text-slate-700 capitalize">
                    {format(d, 'EEEE, d MMMM', { locale: ru })}
                    {isToday(d) && <span className="ml-2 badge bg-blue-600 text-white">Сегодня</span>}
                  </span>
                </div>
                <div className="divide-y divide-slate-50">
                  {dayLessons.map((l) => {
                    const c = LESSON_TYPE_COLORS[l.lesson_type]
                    return (
                      <div
                        key={l.id}
                        onClick={() => setModalLesson(l)}
                        className="px-4 py-3 flex gap-4 items-start hover:bg-slate-50 cursor-pointer transition"
                      >
                        <div className="text-sm text-slate-500 font-mono w-20 flex-shrink-0 pt-0.5">
                          {l.start_time}–{l.end_time}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`badge ${c.bg} ${c.text}`}>{LESSON_TYPE_LABELS[l.lesson_type]}</span>
                            <span className="text-sm font-semibold text-slate-800">{l.title}</span>
                          </div>
                          <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-2">
                            {l.room && <span>📍 {l.room}</span>}
                            {l.teacher && <span>👤 {l.teacher.last_name} {l.teacher.first_name?.[0]}.</span>}
                            {l.groups.map((g) => (
                              <span key={g.id} className="badge bg-slate-100 text-slate-600">{g.name}</span>
                            ))}
                          </div>
                          {l.notes && <p className="text-xs text-slate-400 mt-1 italic">{l.notes}</p>}
                        </div>
                        {canEdit && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(l.id) }}
                            className="text-slate-300 hover:text-red-500 transition flex-shrink-0"
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
          {filtered.filter((l) => weekDays.some((d) => isSameDay(parseISO(l.date), d))).length === 0 && (
            <div className="card p-12 text-center">
              <Calendar size={40} className="mx-auto text-slate-300 mb-3" />
              <p className="text-slate-400">Занятий на этой неделе нет</p>
            </div>
          )}
        </div>
      )}

      {/* Lesson detail / create modal */}
      {modalLesson && (
        <LessonModal
          lesson={modalLesson === 'new' ? null : modalLesson}
          groups={groups}
          onClose={() => setModalLesson(null)}
          onSaved={() => { setModalLesson(null); fetchLessons() }}
          onDeleted={() => { setModalLesson(null); fetchLessons() }}
          canEdit={canEdit}
          defaultDate={selectedDay}
        />
      )}
    </div>
  )
}
