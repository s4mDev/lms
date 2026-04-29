import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Calendar, BookOpen, Users, GraduationCap,
  ClipboardList, LogOut, User, X, Shield
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'

interface SidebarProps {
  onClose?: () => void
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { user, logout, isAdmin, isTeacher } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navItem = (to: string, icon: React.ReactNode, label: string) => (
    <NavLink
      to={to}
      onClick={onClose}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
         ${isActive
           ? 'bg-white/20 text-white'
           : 'text-blue-100 hover:bg-white/10 hover:text-white'
         }`
      }
    >
      <span className="w-5 h-5 flex-shrink-0">{icon}</span>
      {label}
    </NavLink>
  )

  const roleLabel: Record<string, string> = {
    admin: 'Администратор',
    teacher: 'Преподаватель',
    student: 'Студент',
  }

  return (
    <div className="flex flex-col h-full bg-[#1e3a5f] text-white">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg">
            <GraduationCap size={20} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-white text-sm leading-tight">MTUCI V2</div>
            <div className="text-blue-300 text-xs">Образовательная платформа</div>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden text-blue-300 hover:text-white p-1">
          <X size={18} />
        </button>
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-500/30 flex items-center justify-center text-sm font-semibold text-blue-200">
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-white truncate">
              {user?.last_name} {user?.first_name}
            </div>
            <div className="text-xs text-blue-300 flex items-center gap-1">
              {user?.role === 'admin' && <Shield size={10} />}
              {roleLabel[user?.role ?? '']}
              {user?.group && <span className="ml-1 text-blue-400">· {user.group.name}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {navItem('/', <LayoutDashboard size={18} />, 'Дашборд')}
        {navItem('/schedule', <Calendar size={18} />, 'Расписание')}
        {navItem('/courses', <BookOpen size={18} />, 'Курсы')}
        {navItem('/gradebook', <ClipboardList size={18} />, 'Журнал оценок')}
        {(isAdmin() || isTeacher()) && navItem('/groups', <Users size={18} />, 'Группы')}
        {isAdmin() && navItem('/users', <User size={18} />, 'Пользователи')}
        {navItem('/profile', <User size={18} />, 'Профиль')}
      </nav>

      {/* Logout */}
      <div className="px-3 py-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-blue-200 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Выйти
        </button>
      </div>
    </div>
  )
}
