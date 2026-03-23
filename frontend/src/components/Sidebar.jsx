import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, GitBranch, Calendar, Megaphone, ClipboardList, LogOut, Building2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/employees', icon: Users, label: 'Directory' },
  { to: '/org-chart', icon: GitBranch, label: 'Org Chart' },
  { to: '/leave', icon: Calendar, label: 'Leave' },
  { to: '/announcements', icon: Megaphone, label: 'Announcements' },
  { to: '/onboarding', icon: ClipboardList, label: 'Onboarding' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  return (
    <aside className="w-60 bg-indigo-900 text-white flex flex-col">
      <div className="p-5 flex items-center gap-2 border-b border-indigo-800">
        <Building2 className="text-indigo-300" size={22} />
        <span className="font-bold text-lg">HR Portal</span>
      </div>
      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-indigo-700 text-white' : 'text-indigo-200 hover:bg-indigo-800'}`}>
            <Icon size={17} />{label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-indigo-800">
        <div className="px-3 py-2 text-sm text-indigo-300">{user?.username}</div>
        <button onClick={logout} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-indigo-300 hover:text-white hover:bg-indigo-800 rounded-lg transition-colors">
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </aside>
  )
}
