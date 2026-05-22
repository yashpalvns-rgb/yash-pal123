import React from 'react';
import { Menu, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ toggleSidebar, title = 'Dashboard' }) => {
  const { user } = useAuth();
  
  // Format current date: "Friday, May 22, 2026"
  const getFormattedDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <header className="h-16 border-b border-white/5 bg-obsidian-950/20 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-30">
      <div className="flex items-center gap-4">
        {/* Hamburger Menu Toggle (Mobile only) */}
        <button
          onClick={toggleSidebar}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg md:hidden transition-colors hover:bg-white/5"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Dynamic Title */}
        <h1 className="text-lg font-bold text-white tracking-wide">
          {title}
        </h1>
      </div>

      {/* Right Side Widgets */}
      <div className="flex items-center gap-6">
        {/* Current Date Display (Hidden on smaller screens) */}
        <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-400 tracking-wider">
          <Calendar className="w-4 h-4 text-brand-400" />
          <span>{getFormattedDate()}</span>
        </div>

        {/* Small greeting */}
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs font-semibold text-slate-400">
            Welcome, <span className="text-slate-200 font-bold">{user?.name?.split(' ')[0]}</span>!
          </span>
          {/* Circular avatar Initials Badge */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-lg border border-white/5"
            style={{ backgroundColor: user?.avatarColor || '#8b5cf6' }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
