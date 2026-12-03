import { NavLink, Outlet } from 'react-router-dom';
import { Bell, ClipboardList, LayoutDashboard, ListTodo, LogOut, Moon, ShieldCheck, Sun, Users, Waypoints } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';

export function Layout() {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('planova-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggleTheme = () => setTheme((current) => {
    const next = current === 'light' ? 'dark' : 'light';
    localStorage.setItem('planova-theme', next);
    return next;
  });
  return (
    <div className="app-shell" data-theme={theme}>
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand">
          <span className="brand-mark" aria-hidden="true"><Waypoints size={21} /></span>
          <span>planova<span className="brand-period">.</span><small>TEAM WORKSPACE</small></span>
        </NavLink>
        <nav aria-label="Main">
          <span className="nav-caption">WORKSPACE</span>
          <NavLink to="/dashboard" end><LayoutDashboard size={17} />Dashboard</NavLink>
          <NavLink to="/plans"><ClipboardList size={17} />Plans</NavLink>
          <NavLink to="/incidents"><span className="nav-icon-dot">!</span>Incidents</NavLink>
          <NavLink to="/tasks"><ListTodo size={17} />My tasks</NavLink>
          <NavLink to="/teams"><Users size={17} />Teams</NavLink>
          {user?.role === 'ADMIN' && <>
            <span className="nav-caption nav-caption-admin">ADMINISTRATION</span>
            <NavLink to="/admin/users"><Users size={17} />Users</NavLink>
            <NavLink to="/admin/audit"><ShieldCheck size={17} />Audit log</NavLink>
            <NavLink to="/admin/workflow"><Waypoints size={17} />Workflow</NavLink>
          </>}
        </nav>
        <div className="sidebar-foot"><span className="online-dot" />All systems operational</div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-context"><span className="context-label">WORKSPACE</span><span className="context-divider">/</span><span>Operations</span></div>
          <div className="topbar-actions">
            <button type="button" className="icon-button theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <NavLink to="/notifications" className="icon-button notification-link" aria-label="Notifications" title="Notifications"><Bell size={18} /><span className="notification-dot" /></NavLink>
            <span className="user-divider" />
            <div className="topbar-user"><span className="user-avatar">{user?.name?.slice(0, 1).toUpperCase() ?? 'U'}</span><span className="user-meta"><strong>{user?.name}</strong><small>{user?.role}</small></span></div>
            <button type="button" className="logout-button" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
