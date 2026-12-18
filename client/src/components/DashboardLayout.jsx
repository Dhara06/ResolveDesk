import {
  BarChart3,
  ChevronDown,
  CircleHelp,
  FilePlus2,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

const roleNavigation = {
  customer: [{ to: '/dashboard', label: 'My requests', Icon: LayoutDashboard }],
  agent: [{ to: '/dashboard', label: 'Ticket queue', Icon: LayoutDashboard }],
  admin: [{ to: '/dashboard', label: 'Overview', Icon: BarChart3 }],
};

function getPageTitle(pathname, role) {
  if (pathname.includes('/tickets/')) return 'Ticket details';
  return {
    customer: 'My requests',
    agent: 'Ticket queue',
    admin: 'Overview',
  }[role] || 'Workspace';
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navItems = roleNavigation[user?.role] || [];

  function closeSidebar() {
    setIsSidebarOpen(false);
  }

  return (
    <div className="workspace-shell">
      {isSidebarOpen && (
        <button className="sidebar-backdrop" onClick={closeSidebar} aria-label="Close navigation" />
      )}
      <aside className={`workspace-sidebar${isSidebarOpen ? ' sidebar-open' : ''}`}>
        <div className="sidebar-brand-row">
          <Link className="workspace-brand" to="/dashboard">
            <span className="workspace-brand-mark"><LifeBuoy size={20} aria-hidden="true" /></span>
            <span>ResolveDesk</span>
          </Link>
          <button className="icon-button sidebar-close" onClick={closeSidebar} aria-label="Close navigation">
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="workspace-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={closeSidebar}
              className={({ isActive }) => `workspace-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
          <span className="workspace-nav-link nav-disabled" aria-disabled="true">
            <CircleHelp size={18} aria-hidden="true" />
            <span>Help center</span>
            <span className="coming-soon">Soon</span>
          </span>
        </nav>

        {user?.role === 'customer' && (
          <div className="sidebar-tip">
            <span className="tip-icon"><FilePlus2 size={17} aria-hidden="true" /></span>
            <strong>Need a hand?</strong>
            <p>Create a support request and our team will be in touch.</p>
            <Link to="/dashboard" state={{ openCreateTicket: true }} onClick={closeSidebar}>
              Create a ticket <ChevronDown size={14} aria-hidden="true" />
            </Link>
          </div>
        )}

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="user-avatar">{user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</span>
            <span className="sidebar-user-copy">
              <strong>{user?.name || 'ResolveDesk user'}</strong>
              <span>{user?.role || 'member'}</span>
            </span>
            <button className="icon-button sidebar-logout" onClick={logout} aria-label="Sign out">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="workspace-topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>
          <div className="topbar-title">{getPageTitle(location.pathname, user?.role)}</div>
          <div className="topbar-user">
            <span className="topbar-user-name">{user?.name}</span>
            <span className="topbar-avatar">{user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</span>
          </div>
        </header>
        <main className="workspace-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
