import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Users, 
  User, 
  LogOut, 
  Plus, 
  X,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar, openProjectModal }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', path: '/projects', icon: FolderKanban },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Team Roster', path: '/team', icon: Users },
    { name: 'My Profile', path: '/profile', icon: User },
  ];

  return (
    <>
      {/* Backdrop for mobile drawers */}
      {isOpen && (
        <div 
          onClick={toggleSidebar}
          className="fixed inset-0 z-40 bg-black/60 md:hidden backdrop-blur-sm transition-opacity duration-300"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col w-64 border-r border-white/5 bg-obsidian-950/90 backdrop-blur-xl transition-transform duration-300 md:translate-x-0 md:static md:h-full ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header Logotype */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/5">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Layers className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-bold text-base bg-gradient-to-r from-white to-slate-350 bg-clip-text text-transparent tracking-wide">
              TeamTask
            </span>
          </Link>
          
          {/* Mobile Close Button */}
          <button 
            onClick={toggleSidebar}
            className="p-1 text-slate-400 hover:text-white rounded-lg md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Add Project for Admins */}
        {user?.role === 'admin' && (
          <div className="px-4 mt-5">
            <button
              onClick={() => {
                openProjectModal();
                if (isOpen) toggleSidebar(); // Close drawer on mobile
              }}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-brand-300 bg-brand-500/10 border border-brand-500/20 hover:bg-brand-500/25 rounded-lg transition-all duration-200"
            >
              <Plus className="w-3.5 h-3.5" />
              New Project
            </button>
          </div>
        )}

        {/* Menu Navigation Streams */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => isOpen && toggleSidebar()} // Close drawer on mobile
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative ${
                    isActive
                      ? 'text-white bg-white/[0.04] border border-white/5 shadow-inner shadow-white/5'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Glowing active notch indicator */}
                    {isActive && (
                      <span className="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r bg-brand-500 shadow-[0_0_10px_#8b5cf6]" />
                    )}
                    <Icon className={`w-4.5 h-4.5 shrink-0 transition-colors ${
                      isActive ? 'text-brand-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`} />
                    {item.name}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Profile Badge & Logout */}
        <div className="p-4 border-t border-white/5 bg-obsidian-950/40">
          <div className="flex items-center gap-3 px-2 py-1">
            {/* Round Avatar Initials Badge */}
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0 shadow-lg shadow-black/40"
              style={{ backgroundColor: user?.avatarColor || '#8b5cf6' }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate leading-none">
                {user?.name}
              </p>
              <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/5 text-slate-400 border border-white/5">
                {user?.role}
              </span>
            </div>

            {/* Logout Trigger */}
            <button
              onClick={logout}
              title="Logout session"
              className="p-1.5 text-slate-400 hover:text-accent-danger rounded-lg transition-colors hover:bg-white/5"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
