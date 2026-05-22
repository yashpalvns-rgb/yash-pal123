import React from 'react';
import { Link } from 'react-router-dom';
import { EyeOff, ChevronRight } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-obsidian-950 p-6 relative overflow-hidden">
      {/* Background neon glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-brand-500/10 blur-[90px] pointer-events-none" />

      {/* 404 Panel */}
      <div 
        className="w-full max-w-md p-8 rounded-2xl border border-white/5 glass-panel flex flex-col items-center text-center shadow-2xl space-y-6 z-10"
        style={{ animation: 'cardFade 0.4s ease-out forwards' }}
      >
        <div className="w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/25 flex items-center justify-center">
          <EyeOff className="w-7 h-7 text-brand-400" />
        </div>

        <div className="space-y-2">
          <h2 className="text-4xl font-black text-white tracking-widest leading-none">
            404
          </h2>
          <h3 className="text-sm font-bold text-slate-200">
            Lost in Space
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            The page you are looking for has either been moved, deleted, or does not exist.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="btn-primary text-xs px-5 py-2.5 w-full flex items-center justify-center gap-1"
        >
          Return to Dashboard
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <style>{`
        @keyframes cardFade {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default NotFound;
