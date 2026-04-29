import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { api } from '../api/client'
import type { Course, Lesson, Announcement, Grade } from '../types'
import { LESSON_TYPE_LABELS, LESSON_TYPE_COLORS } from '../types'
import { BookOpen, Calendar, ClipboardList, Bell, ChevronRight, Users } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

export default function DashboardPage() {
  const { user, isAdmin, isTeacher } = useAuthStore()
  const [courses, setCourses] = useState<Course[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [grades, setGrades] = useState<Grade[]>([])

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const nextWeek = format(new Date(Date.now() + 7 * 86400000), 'yyyy-MM-dd')

    Promise.all([
      api.get('/api/courses'),
      api.get(`/api/lessons?date_from=${today}&date_to=${nextWeek}`),
      api.get('/api/announcements'),
      user?.role === 'student' ? api.get('/api/grades') : Promise.resolve({ data: [] }),
    ]).then(([c, l, a, g]) => {
      setCourses(c.data.slice(0, 4))
      setLessons(l.data.slice(0, 5))
      setAnnouncements(a.data.slice(0, 3))
      setGrades(g.data.slice(0, 5))
    })
  }, [user])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Доброе утро'
    if (h < 17) return 'Добрый день'
    return 'Добрый вечер'
  }

  const statCards = [
    { label: 'Курсы', value: courses.length, icon: <BookOpen size={20} />, to: '/courses', color: 'bg-blue-500' },
    { label: 'Занятий на неделе', value: lessons.length, icon: <Calendar size={20} />, to: '/schedule', color: 'bg-green-500' },
    ...(isAdmin() || isTeacher()
      ? [{ label: 'Объявления', value: announcements.length, icon: <Bell size={20} />, to: '/dashboard', color: 'bg-orange-500' }]
      : [{ label: 'Оценок', value: grades.length, icon: <ClipboardList size={20} />, to: '/gradebook', color: 'bg-purple-500' }]
    ),
  ]

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {greeting()}, {user?.first_name}! 👋
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {format(new Date(), "EEEE, d MMMM yyyy", { locale: ru })}
          {user?.group && <span className="ml-2 text-blue-600 font-medium">· Группа {user.group.name}</span>}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((s) => (
          <Link key={s.label} to={s.to} className="card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center text-white`}>
              {s.icon}
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{s.value}</div>
              <div className="text-sm text-slate-500">{s.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming lessons */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Calendar size={18} className="text-blue-500" />
              Ближайшие занятия
            </h2>
            <Link to="/schedule" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              Все <ChevronRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {lessons.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-400 text-center">Занятий не запланировано</p>
            ) : (
              lessons.map((l) => {
                const c = LESSON_TYPE_COLORS[l.lesson_type]
                return (
                  <div key={l.id} className="px-5 py-3 flex items-start gap-3">
                    <div className={`mt-0.5 px-2 py-0.5 rounded text-xs font-medium ${c.bg} ${c.text} whitespace-nowrap`}>
                      {LESSON_TYPE_LABELS[l.lesson_type]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{l.title}</p>
                      <p className="text-xs text-slate-500">
                        {format(new Date(l.date), 'd MMM', { locale: ru })} · {l.start_time}–{l.end_time}
                        {l.room && <span className="ml-1">· {l.room}</span>}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Announcements */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Bell size={18} className="text-orange-500" />
              Объявления
            </h2>
          </div>
          <div className="divide-y divide-slate-50">
            {announcements.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-400 text-center">Объявлений нет</p>
            ) : (
              announcements.map((a) => (
                <div key={a.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-800">{a.title}</p>
                    {a.group && (
                      <span className="badge bg-blue-100 text-blue-700 whitespace-nowrap">{a.group.name}</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{a.content}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {a.author?.last_name} · {format(new Date(a.created_at), 'd MMM', { locale: ru })}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Courses */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <BookOpen size={18} className="text-blue-500" />
              Мои курсы
            </h2>
            <Link to="/courses" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              Все курсы <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            {courses.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-400">Курсов нет</p>
            ) : (
              courses.map((c) => (
                <Link key={c.id} to={`/courses/${c.id}`} className="px-5 py-4 hover:bg-slate-50 transition-colors group">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <BookOpen size={18} className="text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">
                        {c.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {c.teacher?.last_name} {c.teacher?.first_name?.[0]}.
                      </p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {c.groups.map((g) => (
                          <span key={g.id} className="badge bg-slate-100 text-slate-600">{g.name}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
