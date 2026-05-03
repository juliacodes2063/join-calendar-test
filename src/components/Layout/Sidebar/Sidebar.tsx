import {
  FiBarChart2,
  FiCalendar,
  FiHome,
  FiInbox,
  FiMessageSquare,
  FiPackage,
  FiFileText,
  FiSettings,
  FiUser,
  FiHelpCircle,
} from 'react-icons/fi'

import './Sidebar.scss'

const menuItems = [
  { label: 'Home', icon: FiHome },
  { label: 'Dashboard', icon: FiBarChart2 },
  { label: 'Inbox', icon: FiInbox },
  { label: 'Products', icon: FiPackage },
  { label: 'Invoices', icon: FiFileText },
  { label: 'Customers', icon: FiUser },
  { label: 'Chat Room', icon: FiMessageSquare },
  { label: 'Calendar', icon: FiCalendar, isActive: true },
  { label: 'Help Center', icon: FiHelpCircle },
  { label: 'Settings', icon: FiSettings },
]

export const Sidebar = () => {
  return (
    <aside className="sidebar">
     
      <nav className="sidebar__nav" >
        {menuItems.map(({ label, icon: Icon, isActive }) => (
          <button
            className={`sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
            key={label}
            type="button"
          >
            <Icon className="sidebar__icon" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
