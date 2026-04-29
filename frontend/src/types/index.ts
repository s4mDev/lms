export type UserRole = 'admin' | 'teacher' | 'student'

export type LessonType =
  | 'lecture'
  | 'practice'
  | 'lab'
  | 'credit'
  | 'exam'
  | 'retake'
  | 'commission'

export interface Group {
  id: number
  name: string
  description?: string
  year?: number
  created_at: string
}

export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  middle_name?: string
  role: UserRole
  group_id?: number
  group?: Group
  is_active: boolean
  created_at: string
}

export interface Course {
  id: number
  title: string
  description?: string
  teacher_id: number
  teacher?: User
  groups: Group[]
  created_at: string
}

export interface Lesson {
  id: number
  title: string
  lesson_type: LessonType
  course_id?: number
  course?: Course
  teacher_id?: number
  teacher?: User
  date: string
  start_time: string
  end_time: string
  room?: string
  notes?: string
  groups: Group[]
  created_at: string
}

export interface Grade {
  id: number
  student_id: number
  student?: User
  course_id: number
  lesson_id?: number
  value: number
  grade_type: string
  comment?: string
  teacher_id: number
  date: string
  created_at: string
}

export interface Material {
  id: number
  title: string
  content?: string
  file_url?: string
  material_type: string
  course_id: number
  created_at: string
}

export interface Announcement {
  id: number
  title: string
  content: string
  author_id: number
  author?: User
  group_id?: number
  group?: Group
  created_at: string
}

export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  lecture: 'Лекция',
  practice: 'Практическое занятие',
  lab: 'Лабораторное занятие',
  credit: 'Зачёт',
  exam: 'Экзамен',
  retake: 'Пересдача',
  commission: 'Комиссия',
}

export const LESSON_TYPE_COLORS: Record<LessonType, { bg: string; text: string; border: string }> = {
  lecture: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  practice: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' },
  lab: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300' },
  credit: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
  exam: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  retake: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300' },
  commission: { bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-300' },
}

export const LESSON_TYPE_DOT: Record<LessonType, string> = {
  lecture: 'bg-blue-500',
  practice: 'bg-green-500',
  lab: 'bg-purple-500',
  credit: 'bg-orange-500',
  exam: 'bg-red-500',
  retake: 'bg-yellow-500',
  commission: 'bg-pink-500',
}
